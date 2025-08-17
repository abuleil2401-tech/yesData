import React, { useState, useCallback } from 'react';
import { Upload, FileSpreadsheet, AlertCircle, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';

const FileUpload = ({ onFileUpload, isLoading }) => {
  const [dragActive, setDragActive] = useState(false);
  const [uploadStatus, setUploadStatus] = useState(null);
  const [error, setError] = useState(null);

  const handleDrag = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  }, []);

  const handleChange = useCallback((e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  }, []);

  const handleFile = async (file) => {
    setError(null);
    setUploadStatus('uploading');

    // בדיקת סוג הקובץ
    const allowedTypes = [
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-excel',
      'text/csv'
    ];

    if (!allowedTypes.includes(file.type)) {
      setError('סוג קובץ לא נתמך. אנא העלה קובץ Excel (.xlsx, .xls) או CSV');
      setUploadStatus(null);
      return;
    }

    // בדיקת גודל הקובץ (מקסימום 10MB)
    if (file.size > 10 * 1024 * 1024) {
      setError('הקובץ גדול מדי. גודל מקסימלי: 10MB');
      setUploadStatus(null);
      return;
    }

    try {
      await onFileUpload(file);
      setUploadStatus('success');
    } catch (err) {
      setError(err.message || 'שגיאה בהעלאת הקובץ');
      setUploadStatus('error');
    }
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader className="text-center">
        <CardTitle className="text-2xl font-bold hebrew-text">
          העלאת קובץ נתוני שיחות
        </CardTitle>
        <CardDescription className="hebrew-text">
          העלה קובץ Excel או CSV עם נתוני השיחות לניתוח
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div
          className={`
            relative border-2 border-dashed rounded-lg p-8 text-center transition-colors
            ${dragActive ? 'border-primary bg-primary/5' : 'border-gray-300'}
            ${isLoading ? 'opacity-50 pointer-events-none' : 'hover:border-primary hover:bg-primary/5'}
          `}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          <input
            type="file"
            accept=".xlsx,.xls,.csv"
            onChange={handleChange}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            disabled={isLoading}
          />
          
          <div className="flex flex-col items-center space-y-4">
            {uploadStatus === 'uploading' ? (
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            ) : uploadStatus === 'success' ? (
              <CheckCircle className="h-12 w-12 text-green-500" />
            ) : (
              <Upload className="h-12 w-12 text-gray-400" />
            )}
            
            <div className="hebrew-text">
              {uploadStatus === 'uploading' ? (
                <p className="text-lg font-medium">מעלה קובץ...</p>
              ) : uploadStatus === 'success' ? (
                <p className="text-lg font-medium text-green-600">הקובץ הועלה בהצלחה!</p>
              ) : (
                <>
                  <p className="text-lg font-medium">
                    גרור קובץ לכאן או לחץ לבחירה
                  </p>
                  <p className="text-sm text-gray-500 mt-2">
                    תומך בקבצי Excel (.xlsx, .xls) ו-CSV
                  </p>
                </>
              )}
            </div>
          </div>
        </div>

        {error && (
          <Alert className="mt-4 border-red-200 bg-red-50">
            <AlertCircle className="h-4 w-4 text-red-600" />
            <AlertDescription className="text-red-700 hebrew-text">
              {error}
            </AlertDescription>
          </Alert>
        )}

        <div className="mt-6 space-y-2 text-sm text-gray-600 hebrew-text">
          <h4 className="font-medium">דרישות הקובץ:</h4>
          <ul className="space-y-1 mr-4">
            <li>• תאריך תחילת שיחה (YYYY-MM-DD)</li>
            <li>• שעת תחילת שיחה (HH:MM)</li>
            <li>• זמן המתנה מפתיחת שיחה ועד מענה ראשוני (בדקות)</li>
            <li>• אורך שיחה (בדקות)</li>
            <li>• שם הנציג המטפל</li>
            <li>• סטטוס שיחה (נענתה / לא נענתה / בוט)</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
};

export default FileUpload;

