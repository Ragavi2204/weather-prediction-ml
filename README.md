# WeatherAI – ML Weather Prediction Dashboard

A complete full-stack AI Weather Prediction Web Application with Machine Learning, a modern React dashboard UI, and an AI chatbot assistant.

## 1. FULL PROJECT FOLDER STRUCTURE
```
WeatherAI/
│
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   ├── config.py
│   │   ├── database.py
│   │   ├── models.py
│   │   ├── schemas.py
│   │   ├── routes/
│   │   │   ├── weather.py
│   │   │   ├── prediction.py
│   │   │   └── chatbot.py
│   │   └── services/
│   │       ├── weather_service.py
│   │       ├── prediction_service.py
│   │       └── chatbot_service.py
│   │
│   ├── requirements.txt
│   └── .env
│
├── ml/
│   ├── train.py
│   ├── model.py
│   ├── data_fetcher.py
│   ├── utils.py
│   └── weather_lstm_model.pt (Generated after training)
│
└── frontend/
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── index.css
        ├── components/
        │   ├── Navbar.jsx
        │   ├── CurrentWeather.jsx
        │   ├── WeatherDetails.jsx
        │   ├── WeeklyForecast.jsx
        │   ├── WeatherChart.jsx
        │   └── ChatBot.jsx
        └── services/
            └── api.js
```

## 2. ENVIRONMENT SETUP
### Backend Requirements
* **Python version**: Python 3.9+
* **Database**: MySQL 8.0+

Create the database in MySQL:
```sql
CREATE DATABASE weatherai;
```
*Note: The SQLAlchemy models (`models.py`) will automatically create the `weather_records` and `predictions` tables when the backend connects for the first time if `Base.metadata.create_all(bind=engine)` is called. Otherwise, use Alembic migrations.*

### Frontend Requirements
* **Node version**: Node.js 18+ (or v20 LTS recommended)

## 3. ENV FILES
Create a `.env` file inside the `backend/` directory:

```env
# backend/.env

# MySQL Database Configuration
MYSQL_HOST=localhost
MYSQL_PORT=3306
MYSQL_USER=root
MYSQL_PASSWORD=rootpassword  # Change to your MySQL password
MYSQL_DB=weatherai

# API Keys
OPENWEATHERMAP_API_KEY=your_openweathermap_api_key_here
OPENAI_API_KEY=your_openai_api_key_here  # Optional, for the ChatBot responses
```

## 4. BACKEND RUN COMMANDS
Navigate to the `backend` directory and install dependencies:
```bash
cd backend
python -m venv venv
# On Windows: venv\Scripts\activate.bat or venv\Scripts\Activate.ps1
# On Mac/Linux: source venv/bin/activate
pip install -r requirements.txt
```
*(Ensure your `requirements.txt` contains: `fastapi`, `uvicorn`, `sqlalchemy`, `pymysql`, `python-dotenv`, `httpx`, `pandas`, `scikit-learn`, `torch`, `openai`)*

Start the backend server on port 8000 (or whichever port you specified in frontend proxy):
```bash
uvicorn app.main:app --reload --port 8000
```
**Expected Output:**
You should see uvicorn start up lines, ending with `Application startup complete.` and `Uvicorn running on http://127.0.0.1:8000`. You can visit `http://127.0.0.1:8000/docs` to see the interactive API Swagger UI.

## 5. FRONTEND RUN COMMANDS
Open a new terminal, navigate to the `frontend` directory:
```bash
cd frontend
npm install
npm run dev
```
**Expected Output:**
Vite will start the development server quickly. It will usually say:
`➜  Local:   http://localhost:5173/`

Open your web browser and navigate to `http://localhost:5173`.

## 6. ML MODEL TRAINING
The PyTorch LSTM model needs to be trained and saved before the backend prediction endpoint can load it.

```bash
cd ml
pip install torch pandas scikit-learn
python train.py
```
**Expected behavior:**
The training loop will run across multiple epochs processing historical weather data.
Once finished, it will save the model weights to:
`ml/weather_lstm_model.pt`
*(The backend `prediction_service.py` is expected to load this `.pt` file for inference).*

## 7. CONNECT FRONTEND TO BACKEND
We have configured React (Vite) to proxy API requests in `frontend/vite.config.js`:
```js
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: { '/api': { target: 'http://localhost:8000', changeOrigin: true } },
  },
});
```
And in `frontend/src/services/api.js`:
```javascript
const API_BASE_URL = '/api'; // Vite will proxy this to http://localhost:8000/api
```
*(If your backend is running on port 8001 instead, update `vite.config.js` target to `http://localhost:8001` and restart the Vite dev server).*

## 8. TEST THE APP
1. **Search city weather:** Verify the Hero Card updates with current temp, condition, and details like Feels Like and Humidity. Wait for loading spinners to disappear.
2. **7 day forecast:** Ensure the horizontal carousel shows the upcoming 7 days with valid icons and hover animations works smoothly.
3. **Weather chart:** Ensure the Recharts area chart loads data points and hovering over the graph shows the custom tooltip with temperature values.
4. **Chatbot:** Click the floating bottom-right button. The glassmorphism window should pop up. Type "Will it rain tomorrow?" and verify the AI replies correctly.
5. **Prediction endpoint:** The next 7 days data and confidence score in the details grid should reflect the results from your ML model's inference route.

## 9. COMMON ERRORS AND FIXES
* **CORS Errors**: If the frontend console shows a CORS block, ensure the FastAPI backend `CORSMiddleware` in `main.py` is configured with `allow_origins=["*"]` (or the specific local url: `http://localhost:5173`). With Vite proxying, this usually isn't an issue if configured correctly as `/api/`.
* **MySQL connection error**: `OperationalError (2003, "Can't connect to MySQL server")`. Fix: Check if MySQL service is running. Verify `.env` credentials (`MYSQL_PASSWORD`, `MYSQL_USER`, `MYSQL_DB`). Ensure the `weatherai` database has actually been created utilizing the MySQL CLI or a client like DBeaver.
* **Model file not found**: `FileNotFoundError: [Errno 2] No such file or directory: 'ml/weather_lstm_model.pt'`. Fix: You must run `python train.py` inside the `ml/` folder at least once to generate the model weights file before the backend prediction endpoint is called.
* **API key errors**: `401 Unauthorized` responses from OpenWeatherMap or OpenAI. Fix: Verify your API keys in the backend `.env` file are correct and active.

## 10. FINAL RESULT
When loaded successfully, the dashboard displays:
- A dark blue/black sleek gradient backdrop over a full-width horizontally aligned header. 
- A hero weather widget on the left displaying the city and prominent `24°` temperature.
- A balanced 2x3 grid on the right presenting essential meteorological details over modern glassmorphic cards `(bg-white/5 backdrop-blur border-white/10)`.
- A slick, horizontally scrollable 7-day forecast array featuring Framer Motion scaling effects upon hover.
- An elegant Recharts area curve rendering the temperature progression, accented securely in `#3b82f6` blue. 
- A responsive, animated floating widget triggering a professional chat dialogue overlaid atop the bottom-right UI section, designed for interactive weather-related inquiries.
