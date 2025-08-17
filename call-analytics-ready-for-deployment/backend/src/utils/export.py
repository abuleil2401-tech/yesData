import pandas as pd
import os
import tempfile
from datetime import datetime
from reportlab.lib.pagesizes import letter, A4
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.lib import colors
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont

def create_excel_report(data, filename=None):
    """יצירת דוח Excel"""
    try:
        if filename is None:
            timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
            filename = f"call_analytics_report_{timestamp}.xlsx"
        
        temp_dir = tempfile.mkdtemp()
        filepath = os.path.join(temp_dir, filename)
        
        with pd.ExcelWriter(filepath, engine='openpyxl') as writer:
            # גיליון סיכום
            if 'summary' in data:
                summary_df = pd.DataFrame([data['summary']])
                summary_df.to_excel(writer, sheet_name='סיכום כללי', index=False)
            
            # גיליון ניתוח לפי תאריך
            if 'by_date' in data:
                date_df = pd.DataFrame(data['by_date'])
                date_df.to_excel(writer, sheet_name='ניתוח לפי תאריך', index=False)
            
            # גיליון ניתוח לפי שעה
            if 'by_hour' in data:
                hour_df = pd.DataFrame(data['by_hour'])
                hour_df.to_excel(writer, sheet_name='ניתוח לפי שעה', index=False)
            
            # גיליון ניתוח לפי נציג
            if 'by_agent' in data:
                agent_df = pd.DataFrame(data['by_agent'])
                agent_df.to_excel(writer, sheet_name='ניתוח לפי נציג', index=False)
            
            # גיליון ניתוח לפי סטטוס
            if 'by_status' in data:
                status_df = pd.DataFrame(data['by_status'])
                status_df.to_excel(writer, sheet_name='ניתוח לפי סטטוס', index=False)
        
        return filepath
        
    except Exception as e:
        raise Exception(f"שגיאה ביצירת דוח Excel: {str(e)}")

def create_pdf_report(data, filename=None):
    """יצירת דוח PDF"""
    try:
        if filename is None:
            timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
            filename = f"call_analytics_report_{timestamp}.pdf"
        
        temp_dir = tempfile.mkdtemp()
        filepath = os.path.join(temp_dir, filename)
        
        # יצירת מסמך PDF
        doc = SimpleDocTemplate(filepath, pagesize=A4)
        story = []
        
        # סגנונות
        styles = getSampleStyleSheet()
        title_style = ParagraphStyle(
            'CustomTitle',
            parent=styles['Heading1'],
            fontSize=18,
            spaceAfter=30,
            alignment=1  # מרכז
        )
        
        heading_style = ParagraphStyle(
            'CustomHeading',
            parent=styles['Heading2'],
            fontSize=14,
            spaceAfter=12,
            alignment=2  # ימין
        )
        
        # כותרת ראשית
        title = Paragraph("דוח ניתוח שיחות", title_style)
        story.append(title)
        story.append(Spacer(1, 20))
        
        # סיכום כללי
        if 'summary' in data:
            story.append(Paragraph("סיכום כללי", heading_style))
            summary_data = [
                ['פרמטר', 'ערך'],
                ['סך השיחות', str(data['summary'].get('total_calls', 'N/A'))],
                ['זמן המתנה ממוצע', f"{data['summary'].get('avg_wait_time', 'N/A')} דקות"],
                ['זמן המתנה מקסימלי', f"{data['summary'].get('max_wait_time', 'N/A')} דקות"],
                ['אורך שיחה ממוצע', f"{data['summary'].get('avg_call_duration', 'N/A')} דקות"],
                ['מספר נציגים', str(data['summary'].get('unique_agents', 'N/A'))]
            ]
            
            summary_table = Table(summary_data)
            summary_table.setStyle(TableStyle([
                ('BACKGROUND', (0, 0), (-1, 0), colors.grey),
                ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
                ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
                ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
                ('FONTSIZE', (0, 0), (-1, 0), 12),
                ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
                ('BACKGROUND', (0, 1), (-1, -1), colors.beige),
                ('GRID', (0, 0), (-1, -1), 1, colors.black)
            ]))
            
            story.append(summary_table)
            story.append(Spacer(1, 20))
        
        # ניתוח לפי נציג
        if 'by_agent' in data and data['by_agent']:
            story.append(Paragraph("ניתוח לפי נציג", heading_style))
            
            agent_data = [['שם נציג', 'כמות שיחות', 'אורך ממוצע', 'סך זמן טיפול']]
            for agent in data['by_agent']:
                agent_data.append([
                    agent.get('שם הנציג המטפל', ''),
                    str(agent.get('כמות שיחות', '')),
                    f"{agent.get('אורך שיחה ממוצע', '')} דק'",
                    f"{agent.get('סך זמן טיפול', '')} דק'"
                ])
            
            agent_table = Table(agent_data)
            agent_table.setStyle(TableStyle([
                ('BACKGROUND', (0, 0), (-1, 0), colors.grey),
                ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
                ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
                ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
                ('FONTSIZE', (0, 0), (-1, 0), 10),
                ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
                ('BACKGROUND', (0, 1), (-1, -1), colors.beige),
                ('GRID', (0, 0), (-1, -1), 1, colors.black)
            ]))
            
            story.append(agent_table)
            story.append(Spacer(1, 20))
        
        # תובנות AI
        if 'insights' in data and data['insights']:
            story.append(Paragraph("תובנות ומומלצות", heading_style))
            insights_para = Paragraph(data['insights'], styles['Normal'])
            story.append(insights_para)
        
        # בניית המסמך
        doc.build(story)
        
        return filepath
        
    except Exception as e:
        raise Exception(f"שגיאה ביצירת דוח PDF: {str(e)}")

def cleanup_temp_file(filepath):
    """ניקוי קובץ זמני"""
    try:
        if os.path.exists(filepath):
            os.remove(filepath)
            # ניקוי התיקייה הזמנית אם היא ריקה
            temp_dir = os.path.dirname(filepath)
            if os.path.exists(temp_dir) and not os.listdir(temp_dir):
                os.rmdir(temp_dir)
    except Exception:
        pass  # התעלמות משגיאות ניקוי

