# Healthcare Symptom Analyzer MVP

A full-stack healthcare application that uses AI to convert natural language symptoms into structured medical data.

## Features

- **Natural Language Input**: Users can describe symptoms in plain English
- **AI-Powered Analysis**: OpenAI GPT-4o-mini converts symptoms to structured JSON
- **Structured Output**: Displays symptoms, severity, duration, possible conditions, and recommended actions
- **Data Persistence**: Saves all entries to JSON file storage
- **PDF Export**: Download analysis results as PDF

## Tech Stack

- **Frontend**: Next.js 14, React, TailwindCSS
- **Backend**: Node.js, Express
- **AI**: OpenAI API (GPT-4o-mini)
- **Storage**: JSON file-based storage
- **PDF Generation**: jsPDF

## Prerequisites

- Node.js 18+ and npm
- OpenAI API key ([Get one here](https://platform.openai.com/api-keys))

## Setup Instructions

### 1. Install Dependencies

```bash
# Install root dependencies
npm install

# Install all dependencies (frontend + backend)
npm run install:all
```

### 2. Configure Environment Variables

Create a `.env` file in the `backend` directory:

```bash
cd backend
cp .env.example .env
```

Edit `backend/.env` and add your OpenAI API key:

```
OPENAI_API_KEY=sk-your-actual-api-key-here
PORT=5001
```

### 3. Run the Application

From the root directory, run both frontend and backend:

```bash
npm run dev
```

Or run them separately:

**Terminal 1 (Backend):**
```bash
cd backend
npm run dev
```

**Terminal 2 (Frontend):**
```bash
cd frontend
npm run dev
```

### 4. Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5001

## Usage

1. Open the application in your browser (http://localhost:3000)
2. Enter your symptoms or medical concerns in the text box
3. Click "Process Symptoms"
4. View the structured analysis results
5. Optionally download the results as a PDF

## API Endpoints

### POST `/api/process-symptoms`
Process symptoms and return structured data.

**Request Body:**
```json
{
  "symptomText": "I've been experiencing headaches for 3 days..."
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "symptom": ["headaches", "nausea"],
    "severity": "moderate",
    "duration": "3 days",
    "possible_conditions": ["Migraine", "Tension headache"],
    "recommended_action": "Consult with a healthcare professional..."
  },
  "entryId": "1234567890"
}
```

### GET `/api/entries`
Retrieve all saved entries.

### GET `/api/health`
Health check endpoint.

## Project Structure

```
HCAppFleet/
├── frontend/
│   ├── app/
│   │   ├── page.tsx          # Main page component
│   │   ├── layout.tsx        # Root layout
│   │   └── globals.css       # Global styles
│   ├── package.json
│   ├── tailwind.config.js
│   └── next.config.js
├── backend/
│   ├── server.js             # Express server
│   ├── data/                 # JSON storage (created automatically)
│   ├── package.json
│   └── .env                  # Environment variables
├── package.json              # Root package.json
└── README.md
```

## Data Storage

Entries are stored in `backend/data/entries.json`. Each entry includes:
- Original symptom text
- Structured analysis data
- Timestamp
- Unique ID

## Notes

- This is an MVP for demonstration purposes
- The AI analysis is not a substitute for professional medical advice
- Always consult with healthcare professionals for actual medical concerns
- The fallback response is used if LLM output is invalid or API fails

## Troubleshooting

**Backend won't start:**
- Ensure `.env` file exists in `backend/` directory
- Verify OpenAI API key is correct
- Check if port 5001 is available (macOS uses port 5000 for AirPlay)

**Frontend can't connect to backend:**
- Ensure backend is running on port 5001
- Check CORS settings if accessing from different origin

**LLM errors:**
- Verify OpenAI API key is valid and has credits
- Check API rate limits

## License

MIT

