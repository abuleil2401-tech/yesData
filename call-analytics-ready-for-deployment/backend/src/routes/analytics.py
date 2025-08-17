from flask import Blueprint, request, jsonify, send_file
from flask_cors import cross_origin
import pandas as pd
import numpy as np
import os
import tempfile
from datetime import datetime, timedelta
import openai
from werkzeug.utils import secure_filename
from src.utils.export import create_excel_report, create_pdf_report, cleanup_temp_file

analytics_bp = Blueprint('analytics', __name__)

# הגדרת סוגי קבצים מותרים
ALLOWED_EXTENSIONS = {'xlsx', 'xls', 'csv'}

def allowed_file(filename):
    """בדיקה אם סוג הקובץ מותר"""
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

def validate_excel_columns(df):
    """ולידציה של עמודות הקובץ"""
    required_columns = [
        'תאריך תחילת שיחה',
        'שעת תחילת שיחה', 
        'זמן המתנה מפתיחת שיחה ועד מענה ראשוני',
        'אורך שיחה',
        'שם הנציג המטפל',
        'סטטוס שיחה'
    ]
    
    missing_columns = []
    for col in required_columns:
        if col not in df.columns:
            missing_columns.append(col)
    
    return missing_columns

def process_call_data(df):
    """עיבוד נתוני השיחות"""
    try:
        # המרת תאריכים
        df["תאריך תחילת שיחה"] = pd.to_datetime(df["תאריך תחילת שיחה"], errors='coerce')
        
        # טיפול בעמודת שעת תחילת שיחה
        if df["שעת תחילת שיחה"].dtype == 'timedelta64[ns]':
            # אם זה timedelta, נמיר לשעות
            df['שעה'] = df["שעת תחילת שיחה"].dt.total_seconds() / 3600
            df['שעה'] = df['שעה'].astype(int)
        else:
            # אם זה פורמט אחר, ננסה להמיר
            df["שעת תחילת שיחה"] = pd.to_datetime(df["שעת תחילת שיחה"], format='%H:%M', errors='coerce').dt.time
            df['שעה'] = df['שעת תחילת שיחה'].apply(lambda x: x.hour if x else None)
        
        # המרת זמן המתנה מפורמט HH:MM:SS לדקות
        def convert_time_to_minutes(time_str):
            if pd.isna(time_str) or time_str == '':
                return None
            try:
                # אם זה כבר מספר, נחזיר אותו
                if isinstance(time_str, (int, float)):
                    return float(time_str)
                
                # אם זה מחרוזת בפורמט HH:MM:SS או MM:SS
                time_str = str(time_str).strip()
                if ':' in time_str:
                    parts = time_str.split(':')
                    if len(parts) == 3:  # HH:MM:SS
                        hours, minutes, seconds = map(int, parts)
                        return hours * 60 + minutes + seconds / 60
                    elif len(parts) == 2:  # MM:SS
                        minutes, seconds = map(int, parts)
                        return minutes + seconds / 60
                
                # אם זה מספר כמחרוזת
                return float(time_str)
            except:
                return None
        
        # המרת זמן המתנה ואורך שיחה לדקות
        df['זמן המתנה מפתיחת שיחה ועד מענה ראשוני'] = df['זמן המתנה מפתיחת שיחה ועד מענה ראשוני'].apply(convert_time_to_minutes)
        df['אורך שיחה'] = df['אורך שיחה'].apply(convert_time_to_minutes)
        
        # הוספת עמודות נוספות לניתוח
        df['יום בשבוע'] = df['תאריך תחילת שיחה'].dt.day_name()
        
        return df
    except Exception as e:
        raise ValueError(f"שגיאה בעיבוד הנתונים: {str(e)}")

def analyze_by_date(df):
    """ניתוח לפי תאריך"""
    # סינון שורות עם תאריכים תקינים
    df_valid = df[df['תאריך תחילת שיחה'].notna()].copy()
    
    if df_valid.empty:
        return []
    
    date_analysis = df_valid.groupby('תאריך תחילת שיחה').agg({
        'שם הנציג המטפל': 'count',
        'זמן המתנה מפתיחת שיחה ועד מענה ראשוני': ['mean', 'max'],
        'אורך שיחה': 'mean'
    }).round(2)
    
    date_analysis.columns = ['מספר שיחות', 'זמן המתנה ממוצע', 'זמן המתנה מקסימלי', 'אורך שיחה ממוצע']
    
    # המרת התאריכים לפורמט מחרוזת
    result = []
    for index, row in date_analysis.iterrows():
        result.append({
            'תאריך תחילת שיחה': index.strftime('%Y-%m-%d'),
            'מספר שיחות': int(row['מספר שיחות']),
            'זמן המתנה ממוצע': float(row['זמן המתנה ממוצע']) if pd.notna(row['זמן המתנה ממוצע']) else None,
            'זמן המתנה מקסימלי': float(row['זמן המתנה מקסימלי']) if pd.notna(row['זמן המתנה מקסימלי']) else None,
            'אורך שיחה ממוצע': float(row['אורך שיחה ממוצע']) if pd.notna(row['אורך שיחה ממוצע']) else None
        })
    
    return result

def analyze_by_hour(df):
    """ניתוח לפי שעה"""
    # סינון שורות עם שעות תקינות
    df_valid = df[df['שעה'].notna()].copy()
    
    if df_valid.empty:
        return []
    
    hour_analysis = df_valid.groupby('שעה').agg({
        'שם הנציג המטפל': 'count',
        'זמן המתנה מפתיחת שיחה ועד מענה ראשוני': ['mean', 'max'],
        'אורך שיחה': 'mean'
    }).round(2)
    
    hour_analysis.columns = ['מספר שיחות', 'זמן המתנה ממוצע', 'זמן המתנה מקסימלי', 'אורך שיחה ממוצע']
    
    # המרת התוצאות לפורמט נכון
    result = []
    for index, row in hour_analysis.iterrows():
        result.append({
            'שעה': int(index),
            'מספר שיחות': int(row['מספר שיחות']),
            'זמן המתנה ממוצע': float(row['זמן המתנה ממוצע']) if pd.notna(row['זמן המתנה ממוצע']) else None,
            'זמן המתנה מקסימלי': float(row['זמן המתנה מקסימלי']) if pd.notna(row['זמן המתנה מקסימלי']) else None,
            'אורך שיחה ממוצע': float(row['אורך שיחה ממוצע']) if pd.notna(row['אורך שיחה ממוצע']) else None
        })
    
    return result

def analyze_by_agent(df):
    """ניתוח לפי נציג"""
    # סינון שורות עם נציגים תקינים
    df_valid = df[df['שם הנציג המטפל'].notna()].copy()
    
    if df_valid.empty:
        return []
    
    agent_analysis = df_valid.groupby('שם הנציג המטפל').agg({
        'שם הנציג המטפל': 'count',
        'אורך שיחה': ['mean', 'sum'],
        'זמן המתנה מפתיחת שיחה ועד מענה ראשוני': 'mean'
    }).round(2)
    
    agent_analysis.columns = ['כמות שיחות', 'אורך שיחה ממוצע', 'סך זמן טיפול', 'זמן המתנה ממוצע']
    
    # המרת התוצאות לפורמט נכון
    result = []
    for index, row in agent_analysis.iterrows():
        result.append({
            'שם הנציג המטפל': str(index),
            'כמות שיחות': int(row['כמות שיחות']),
            'אורך שיחה ממוצע': float(row['אורך שיחה ממוצע']) if pd.notna(row['אורך שיחה ממוצע']) else None,
            'סך זמן טיפול': float(row['סך זמן טיפול']) if pd.notna(row['סך זמן טיפול']) else None,
            'זמן המתנה ממוצע': float(row['זמן המתנה ממוצע']) if pd.notna(row['זמן המתנה ממוצע']) else None
        })
    
    return result

def analyze_by_status(df):
    """ניתוח לפי סטטוס שיחה"""
    # סינון שורות עם סטטוס תקין ולא מספרי טלפון
    df_valid = df[df['סטטוס שיחה'].notna()].copy()
    
    if df_valid.empty:
        return []
    
    # סינון מספרי טלפון (ערכים שמתחילים ב-972 או מכילים רק ספרות)
    def is_valid_status(status):
        if pd.isna(status):
            return False
        status_str = str(status).strip()
        # אם זה מספר טלפון (מתחיל ב-972 או מכיל רק ספרות ויותר מ-5 תווים)
        if status_str.startswith('972') or (status_str.isdigit() and len(status_str) > 5):
            return False
        return True
    
    df_valid = df_valid[df_valid['סטטוס שיחה'].apply(is_valid_status)]
    
    if df_valid.empty:
        return []
    
    status_analysis = df_valid.groupby('סטטוס שיחה').agg({
        'שם הנציג המטפל': 'count',
        'זמן המתנה מפתיחת שיחה ועד מענה ראשוני': 'mean',
        'אורך שיחה': 'mean'
    }).round(2)
    
    status_analysis.columns = ['מספר שיחות', 'זמן המתנה ממוצע', 'אורך שיחה ממוצע']
    
    # המרת התוצאות לפורמט נכון
    result = []
    for index, row in status_analysis.iterrows():
        result.append({
            'סטטוס שיחה': str(index),
            'מספר שיחות': int(row['מספר שיחות']),
            'זמן המתנה ממוצע': float(row['זמן המתנה ממוצע']) if pd.notna(row['זמן המתנה ממוצע']) else None,
            'אורך שיחה ממוצע': float(row['אורך שיחה ממוצע']) if pd.notna(row['אורך שיחה ממוצע']) else None
        })
    
    return result

def generate_ai_insights(df):
    """יצירת תובנות AI"""
    try:
        # הכנת סיכום נתונים לAI
        total_calls = len(df)
        avg_wait_time = df['זמן המתנה מפתיחת שיחה ועד מענה ראשוני'].mean()
        max_wait_time = df['זמן המתנה מפתיחת שיחה ועד מענה ראשוני'].max()
        avg_call_duration = df['אורך שיחה'].mean()
        
        # זיהוי שעות עומס
        hourly_calls = df.groupby('שעה')['שם הנציג המטפל'].count()
        peak_hours = hourly_calls.nlargest(3).index.tolist()
        
        # ביצועי נציגים
        agent_performance = df.groupby('שם הנציג המטפל').agg({
            'שם הנציג המטפל': 'count',
            'אורך שיחה': 'mean'
        })
        
        data_summary = f"""
        נתוני שיחות לניתוח:
        - סך השיחות: {total_calls}
        - זמן המתנה ממוצע: {avg_wait_time:.2f} דקות
        - זמן המתנה מקסימלי: {max_wait_time:.2f} דקות
        - אורך שיחה ממוצע: {avg_call_duration:.2f} דקות
        - שעות עומס: {peak_hours}
        - מספר נציגים: {len(agent_performance)}
        """
        
        client = openai.OpenAI()
        response = client.chat.completions.create(
            model="gemini-2.5-flash",
            messages=[
                {
                    "role": "system", 
                    "content": "אתה מומחה לניתוח נתוני שיחות במוקד שירות. ספק תובנות מעשיות והמלצות לשיפור בעברית."
                },
                {
                    "role": "user", 
                    "content": f"נתח את נתוני השיחות הבאים וספק תובנות והמלצות: {data_summary}"
                }
            ],
            max_tokens=500,
            temperature=0.7
        )
        
        return response.choices[0].message.content
        
    except Exception as e:
        return f"לא ניתן היה ליצור תובנות AI: {str(e)}"

@analytics_bp.route('/upload', methods=['POST'])
@cross_origin()
def upload_file():
    """העלאת קובץ Excel וניתוח ראשוני"""
    try:
        if 'file' not in request.files:
            return jsonify({'error': 'לא נבחר קובץ'}), 400
        
        file = request.files['file']
        if file.filename == '':
            return jsonify({'error': 'לא נבחר קובץ'}), 400
        
        if not allowed_file(file.filename):
            return jsonify({'error': 'סוג קובץ לא נתמך. אנא העלה קובץ Excel או CSV'}), 400
        
        # שמירת קובץ זמני
        filename = secure_filename(file.filename)
        temp_dir = tempfile.mkdtemp()
        filepath = os.path.join(temp_dir, filename)
        file.save(filepath)
        
        # קריאת הקובץ
        if filename.endswith('.csv'):
            df = pd.read_csv(filepath, encoding='utf-8')
        else:
            df = pd.read_excel(filepath)
        
        # ולידציה של עמודות
        missing_columns = validate_excel_columns(df)
        if missing_columns:
            return jsonify({
                'error': f'חסרות עמודות נדרשות: {", ".join(missing_columns)}'
            }), 400
        
        # עיבוד נתונים
        df = process_call_data(df)
        
        # ניתוח בסיסי
        summary = {
            'total_calls': len(df),
            'date_range': [
                df['תאריך תחילת שיחה'].min().strftime('%Y-%m-%d') if pd.notna(df['תאריך תחילת שיחה'].min()) else None,
                df['תאריך תחילת שיחה'].max().strftime('%Y-%m-%d') if pd.notna(df['תאריך תחילת שיחה'].max()) else None
            ],
            'avg_wait_time': round(df['זמן המתנה מפתיחת שיחה ועד מענה ראשוני'].mean(), 2) if pd.notna(df['זמן המתנה מפתיחת שיחה ועד מענה ראשוני'].mean()) else None,
            'max_wait_time': round(df['זמן המתנה מפתיחת שיחה ועד מענה ראשוני'].max(), 2) if pd.notna(df['זמן המתנה מפתיחת שיחה ועד מענה ראשוני'].max()) else None,
            'avg_call_duration': round(df['אורך שיחה'].mean(), 2) if pd.notna(df['אורך שיחה'].mean()) else None,
            'unique_agents': df['שם הנציג המטפל'].nunique()
        }
        
        # שמירת הנתונים לעיבוד נוסף (בפרויקט אמיתי נשמור במסד נתונים)
        session_id = str(hash(filepath))
        
        # שמירת DataFrame בזיכרון זמני (בפרויקט אמיתי נשמור במסד נתונים)
        global temp_data_storage
        if 'temp_data_storage' not in globals():
            temp_data_storage = {}
        temp_data_storage[session_id] = df.copy()
        
        # ניקוי קובץ זמני
        os.remove(filepath)
        os.rmdir(temp_dir)
        
        return jsonify({
            'success': True,
            'session_id': session_id,
            'summary': summary,
            'message': 'הקובץ הועלה בהצלחה'
        })
        
    except Exception as e:
        return jsonify({'error': f'שגיאה בעיבוד הקובץ: {str(e)}'}), 500

@analytics_bp.route('/analyze', methods=['POST'])
@cross_origin()
def analyze_data():
    """ניתוח מפורט של הנתונים"""
    try:
        data = request.get_json()
        session_id = data.get('session_id')
        
        # קבלת הנתונים מהזיכרון הזמני
        global temp_data_storage
        if 'temp_data_storage' not in globals() or session_id not in temp_data_storage:
            return jsonify({'error': 'לא נמצאו נתונים לניתוח. אנא העלה קובץ מחדש.'}), 400
        
        df = temp_data_storage[session_id]
        
        # ניתוח נתונים אמיתיים
        analysis_data = {
            'by_date': analyze_by_date(df),
            'by_hour': analyze_by_hour(df),
            'by_agent': analyze_by_agent(df),
            'by_status': analyze_by_status(df),
            'insights': generate_ai_insights(df)
        }
        
        # המרת ערכי NaN ל-None בכל הנתונים לפני שליחה ל-frontend
        def convert_nan_to_none(obj):
            if isinstance(obj, dict):
                return {k: convert_nan_to_none(v) for k, v in obj.items()}
            elif isinstance(obj, list):
                return [convert_nan_to_none(elem) for elem in obj]
            elif pd.isna(obj):
                return None
            return obj

        processed_data = convert_nan_to_none(analysis_data)
        
        return jsonify({
            'success': True,
            'data': processed_data
        })
        
    except Exception as e:
        return jsonify({'error': f'שגיאה בניתוח הנתונים: {str(e)}'}), 500

@analytics_bp.route('/export', methods=['POST'])
@cross_origin()
def export_report():
    """ייצוא דוח לExcel או PDF"""
    try:
        data = request.get_json()
        export_format = data.get('format', 'excel')
        report_data = data.get('data', {})
        
        if export_format == 'excel':
            filepath = create_excel_report(report_data)
            return send_file(
                filepath,
                as_attachment=True,
                download_name=f"call_analytics_report_{datetime.now().strftime('%Y%m%d_%H%M%S')}.xlsx",
                mimetype='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
            )
        elif export_format == 'pdf':
            filepath = create_pdf_report(report_data)
            return send_file(
                filepath,
                as_attachment=True,
                download_name=f"call_analytics_report_{datetime.now().strftime('%Y%m%d_%H%M%S')}.pdf",
                mimetype='application/pdf'
            )
        else:
            return jsonify({'error': 'פורמט ייצוא לא נתמך'}), 400
        
    except Exception as e:
        return jsonify({'error': f'שגיאה בייצוא הדוח: {str(e)}'}), 500

@analytics_bp.route('/health', methods=['GET'])
@cross_origin()
def health_check():
    """בדיקת תקינות השירות"""
    return jsonify({
        'status': 'healthy',
        'service': 'Call Analytics API',
        'version': '1.0.0'
    })

