import React, { useState, useEffect } from 'react';
import { AlertCircle, CheckCircle, Loader2 } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import FileUpload from './components/FileUpload';
import Dashboard from './components/Dashboard';
import ApiService from './services/api';
import './App.css';

function App() {
  const [currentStep, setCurrentStep] = useState('upload'); // upload, analyzing, dashboard
  const [isLoading, setIsLoading] = useState(false);
  const [uploadResult, setUploadResult] = useState(null);
  const [analysisData, setAnalysisData] = useState(null);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  // בדיקת תקינות השירות בטעינה
  useEffect(() => {
    checkServiceHealth();
  }, []);

  const checkServiceHealth = async () => {
    try {
      await ApiService.healthCheck();
    } catch (err) {
      setError('שירות הניתוח אינו זמין כרגע. אנא נסה שוב מאוחר יותר.');
    }
  };

  const handleFileUpload = async (file) => {
    setIsLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const result = await ApiService.uploadFile(file);
      setUploadResult(result);
      setSuccess('הקובץ הועלה בהצלחה! מתחיל ניתוח...');
      
      // מעבר לשלב הניתוח
      setCurrentStep('analyzing');
      
      // ביצוע ניתוח אוטומטי
      setTimeout(() => {
        handleAnalyze(result.session_id);
      }, 1000);
      
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAnalyze = async (sessionId) => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await ApiService.analyzeData(sessionId);
      setAnalysisData(result.data);
      setCurrentStep('dashboard');
      setSuccess('הניתוח הושלם בהצלחה!');
    } catch (err) {
      setError(err.message);
      setCurrentStep('upload');
    } finally {
      setIsLoading(false);
    }
  };

  const handleExport = async (format) => {
    if (!analysisData) return;

    setIsLoading(true);
    setError(null);

    try {
      await ApiService.exportReport(analysisData, format);
      setSuccess(`הדוח יוצא בהצלחה בפורמט ${format === 'excel' ? 'Excel' : 'PDF'}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setCurrentStep('upload');
    setUploadResult(null);
    setAnalysisData(null);
    setError(null);
    setSuccess(null);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        {/* כותרת ראשית */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 hebrew-text mb-2">
            כלי AI לניתוח שיחות
          </h1>
          <p className="text-lg text-gray-600 hebrew-text">
            העלה קובץ Excel עם נתוני שיחות וקבל ניתוח מפורט ותובנות חכמות
          </p>
        </div>

        {/* הודעות מערכת */}
        {error && (
          <Alert className="mb-6 border-red-200 bg-red-50 max-w-2xl mx-auto">
            <AlertCircle className="h-4 w-4 text-red-600" />
            <AlertDescription className="text-red-700 hebrew-text">
              {error}
            </AlertDescription>
          </Alert>
        )}

        {success && (
          <Alert className="mb-6 border-green-200 bg-green-50 max-w-2xl mx-auto">
            <CheckCircle className="h-4 w-4 text-green-600" />
            <AlertDescription className="text-green-700 hebrew-text">
              {success}
            </AlertDescription>
          </Alert>
        )}

        {/* אינדיקטור התקדמות */}
        <div className="flex justify-center mb-8">
          <div className="flex items-center space-x-4 rtl:space-x-reverse">
            <div className={`flex items-center ${currentStep === 'upload' ? 'text-blue-600' : 'text-green-600'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                currentStep === 'upload' ? 'bg-blue-100 border-2 border-blue-600' : 'bg-green-100'
              }`}>
                {currentStep === 'upload' ? '1' : '✓'}
              </div>
              <span className="mr-2 hebrew-text">העלאת קובץ</span>
            </div>
            
            <div className="w-8 h-0.5 bg-gray-300"></div>
            
            <div className={`flex items-center ${
              currentStep === 'analyzing' ? 'text-blue-600' : 
              currentStep === 'dashboard' ? 'text-green-600' : 'text-gray-400'
            }`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                currentStep === 'analyzing' ? 'bg-blue-100 border-2 border-blue-600' :
                currentStep === 'dashboard' ? 'bg-green-100' : 'bg-gray-100'
              }`}>
                {currentStep === 'analyzing' && isLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : currentStep === 'dashboard' ? '✓' : '2'}
              </div>
              <span className="mr-2 hebrew-text">ניתוח נתונים</span>
            </div>
            
            <div className="w-8 h-0.5 bg-gray-300"></div>
            
            <div className={`flex items-center ${
              currentStep === 'dashboard' ? 'text-blue-600' : 'text-gray-400'
            }`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                currentStep === 'dashboard' ? 'bg-blue-100 border-2 border-blue-600' : 'bg-gray-100'
              }`}>
                3
              </div>
              <span className="mr-2 hebrew-text">דשבורד</span>
            </div>
          </div>
        </div>

        {/* תוכן ראשי */}
        <div className="flex justify-center">
          {currentStep === 'upload' && (
            <FileUpload 
              onFileUpload={handleFileUpload} 
              isLoading={isLoading}
            />
          )}

          {currentStep === 'analyzing' && (
            <div className="text-center py-12">
              <Loader2 className="h-12 w-12 animate-spin mx-auto mb-4 text-blue-600" />
              <h2 className="text-xl font-semibold hebrew-text mb-2">מנתח נתונים...</h2>
              <p className="text-gray-600 hebrew-text">
                אנא המתן בזמן שהמערכת מעבדת את הנתונים ומייצרת תובנות
              </p>
              {uploadResult && (
                <div className="mt-4 p-4 bg-blue-50 rounded-lg max-w-md mx-auto">
                  <p className="text-sm text-blue-700 hebrew-text">
                    נמצאו {uploadResult.summary?.total_calls} שיחות בקובץ
                  </p>
                </div>
              )}
            </div>
          )}

          {currentStep === 'dashboard' && analysisData && (
            <div className="w-full">
              <Dashboard 
                data={analysisData} 
                onExport={handleExport}
              />
              <div className="text-center mt-8">
                <button
                  onClick={handleReset}
                  className="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 hebrew-text"
                >
                  העלה קובץ חדש
                </button>
              </div>
            </div>
          )}
        </div>

        {/* פוטר */}
        <footer className="text-center mt-16 py-8 border-t border-gray-200">
          <p className="text-gray-500 hebrew-text">
            כלי AI לניתוח שיחות - פותח עם טכנולוגיות מתקדמות לניתוח נתונים
          </p>
        </footer>
      </div>
    </div>
  );
}

export default App;
