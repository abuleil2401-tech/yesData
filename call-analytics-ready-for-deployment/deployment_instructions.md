# הוראות פריסה עבור מערכת ניתוח שיחות

מסמך זה מפרט את השלבים הנדרשים לפריסה עצמית של מערכת ניתוח השיחות, הכוללת Backend ב-Flask ו-Frontend ב-React.

## 1. דרישות קדם

לפני שתתחיל, ודא שהמערכת שלך עומדת בדרישות הבאות:

*   **Python 3.8+**: עבור ה-Backend של Flask.
*   **Node.js (LTS) ו-pnpm**: עבור ה-Frontend של React.
*   **Git**: לשכפול מאגר הקוד.
*   **חשבון בפלטפורמת ענן**: (לדוגמה: AWS, Google Cloud, Heroku, Vercel) אם ברצונך לפרוס את האפליקציה באופן ציבורי.

## 2. הגדרת סביבת הפיתוח המקומית

### א. שכפול המאגר

פתח את הטרמינל ושכפל את מאגר הקוד:

```bash
git clone <URL_TO_YOUR_REPO> # החלף בכתובת ה-URL של מאגר הקוד שלך
cd call-analytics-platform
```

### ב. הגדרת ה-Backend (Flask)

1.  **מעבר לתיקיית ה-Backend**:

    ```bash
    cd backend
    ```

2.  **יצירת סביבה וירטואלית והפעלתה**:

    ```bash
    python3 -m venv venv
    source venv/bin/activate # ב-Linux/macOS
    # venv\Scripts\activate # ב-Windows
    ```

3.  **התקנת תלויות Python**:

    ```bash
    pip install -r requirements.txt
    ```

4.  **הפעלת שרת ה-Flask (לצורך בדיקה מקומית)**:

    ```bash
    export FLASK_APP=src/main.py
    export FLASK_ENV=development # או production לפריסה
    flask run
    # השרת יפעל בדרך כלל ב-http://127.0.0.1:5000
    ```

### ג. הגדרת ה-Frontend (React)

1.  **מעבר לתיקיית ה-Frontend**:

    ```bash
    cd ../frontend
    ```

2.  **התקנת תלויות Node.js באמצעות pnpm**:

    ```bash
    pnpm install
    ```

3.  **בניית הפרויקט (Build)**:

    ```bash
    pnpm run build
    ```

    פעולה זו תיצור תיקיית `dist` בתוך תיקיית ה-`frontend`, המכילה את קבצי ה-HTML, CSS ו-JavaScript המקומפלים.

## 3. פריסה

לפריסה, נשלב את קבצי ה-Frontend הבנויים בתוך ה-Backend של Flask, ונפרוס את יישום ה-Flask.

### א. העתקת קבצי ה-Frontend ל-Backend

ודא שאתה נמצא בתיקיית השורש של הפרויקט (`call-analytics-platform`).

```bash
cp -r frontend/dist/* backend/src/static/
```

פעולה זו מעתיקה את כל קבצי ה-Frontend המקומפלים לתיקיית ה-`static` של יישום ה-Flask. ה-Flask יגיש כעת את קבצי ה-Frontend.

### ב. פריסת יישום ה-Flask

לפריסה בסביבת Production, מומלץ להשתמש בשרת WSGI (כמו Gunicorn) ובשרת פרוקסי הפוך (כמו Nginx).

1.  **התקנת Gunicorn** (בסביבה הווירטואלית של ה-Backend):

    ```bash
    pip install gunicorn
    ```

2.  **הפעלת Gunicorn**:

    ```bash
    cd backend
    gunicorn -w 4 -b 0.0.0.0:5000 src.main:app
    ```

    *   `-w 4`: מפעיל 4 תהליכי עבודה (Workers).
    *   `-b 0.0.0.0:5000`: מאזין לכל כתובות ה-IP בפורט 5000.
    *   `src.main:app`: מצביע על קובץ ה-`main.py` ועל אובייקט ה-`app` בתוכו.

3.  **הגדרת Nginx (אופציונלי, אך מומלץ ל-Production)**:

    הגדר את Nginx כפרוקסי הפוך שיפנה בקשות לשרת ה-Gunicorn שלך. דוגמה לקובץ קונפיגורציה של Nginx (בדרך כלל ב-`/etc/nginx/sites-available/your_app`):

    ```nginx
    server {
        listen 80;
        server_name your_domain.com www.your_domain.com;

        location / {
            proxy_pass http://127.0.0.1:5000;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
        }
    }
    ```

    לאחר מכן, הפעל מחדש את Nginx:

    ```bash
    sudo systemctl restart nginx
    ```

### ג. הגדרת משתני סביבה

ודא שמשתני הסביבה הנדרשים (כמו `OPENAI_API_KEY` אם אתה משתמש ב-OpenAI API) מוגדרים בסביבת ה-Production שלך. לדוגמה, אם אתה משתמש ב-Gunicorn, תוכל להגדיר אותם בקובץ שירות `systemd` או בסקריפט ההפעלה.

## 4. בדיקה

לאחר הפריסה, גש לכתובת ה-URL של האפליקציה שלך בדפדפן וודא שהיא פועלת כצפוי. העלה קובץ Excel ובדוק את הדשבורד ואת תובנות ה-AI.

בהצלחה!

