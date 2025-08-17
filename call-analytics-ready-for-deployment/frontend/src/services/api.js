// שירות API לתקשורת עם ה-backend

const API_BASE_URL = 'https://5002-i89q3wr2ujvvxr0ph3lk4-a6305216.manusvm.computer/api/analytics';

class ApiService {
  async uploadFile(file) {
    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch(`${API_BASE_URL}/upload`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'שגיאה בהעלאת הקובץ');
    }

    return response.json();
  }

  async analyzeData(sessionId) {
    const response = await fetch(`${API_BASE_URL}/analyze`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ session_id: sessionId }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'שגיאה בניתוח הנתונים');
    }

    return response.json();
  }

  async exportReport(data, format = 'excel') {
    const response = await fetch(`${API_BASE_URL}/export`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ data, format }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'שגיאה בייצוא הדוח');
    }

    // הורדת הקובץ
    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.style.display = 'none';
    a.href = url;
    
    const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
    a.download = `call_analytics_report_${timestamp}.${format === 'excel' ? 'xlsx' : 'pdf'}`;
    
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  }

  async healthCheck() {
    const response = await fetch(`${API_BASE_URL}/health`);
    
    if (!response.ok) {
      throw new Error('שירות לא זמין');
    }

    return response.json();
  }
}

export default new ApiService();

