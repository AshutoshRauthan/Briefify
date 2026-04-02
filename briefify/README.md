# Briefify 🎙️
> Turn Audio into Key Points — AI-powered transcription and summarization

## Tech Stack
- Frontend: React 18 + Vite
- Backend: Python Flask
- Transcription: OpenAI Whisper (local, free)
- Summarization: TinyLlama via Ollama (local, free)

## Prerequisites
- Python 3.9+
- Node.js 18+
- Ollama (https://ollama.com/download)

## Setup & Run

### 1. Install Ollama and TinyLlama
```bash
ollama pull tinyllama
ollama serve
```

### 2. Backend
```bash
cd backend
python -m venv venv
venv\Scripts\activate        # Windows
source venv/bin/activate     # Mac/Linux
pip install -r requirements.txt
python app.py
```

### 3. Frontend
```bash
cd frontend
npm install
npm run dev
```

### 4. Open browser
http://localhost:5173

## Features
- Upload audio (MP3, WAV, M4A)
- Whisper transcribes speech to text
- TinyLlama extracts 6 key points
- Demo mode works without any audio file
- Fallback summarizer if Ollama is offline

## Project Structure
```text
briefify/
├── backend/
│   ├── app.py
│   ├── requirements.txt
│   └── .env
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── UploadSection.jsx
│   │   │   ├── AudioPlayer.jsx
│   │   │   ├── ResultSection.jsx
│   │   │   └── LoadingState.jsx
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
└── README.md
```
