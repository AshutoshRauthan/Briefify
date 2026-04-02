import React, { useState, useEffect } from 'react';
import './App.css';
import UploadSection from './components/UploadSection';
import AudioPlayer from './components/AudioPlayer';
import ResultSection from './components/ResultSection';
import LoadingState from './components/LoadingState';

const StatusBadge = ({ status }) => {
  if (!status) return null;
  
  const isReady = status.ollama === true;
  
  return (
    <div className="status-badge" style={{ marginTop: '0.5rem' }}>
      <div className={`status-dot ${isReady ? 'green' : 'yellow'}`}></div>
      {isReady ? `AI Ready (${status.model || 'Llama 3.2'})` : 'Fallback Mode'}
    </div>
  );
};

function App() {
  const [audioFile, setAudioFile] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStage, setLoadingStage] = useState(0);
  
  const [transcript, setTranscript] = useState("");
  const [keyPoints, setKeyPoints] = useState([]);
  const [summary, setSummary] = useState("");
  const [model, setModel] = useState("");
  const [warning, setWarning] = useState("");
  const [error, setError] = useState("");
  
  const [showResults, setShowResults] = useState(false);
  const [ollamaStatus, setOllamaStatus] = useState(null);

  useEffect(() => {
    // Check health on mount
    fetch('/api/health')
      .then(res => res.json())
      .then(data => {
        setOllamaStatus(data);
        if (data.ollama === false) {
          setWarning("Using fallback summarizer — start Ollama for AI key points");
        }
      })
      .catch(err => console.error("Health check failed:", err));
  }, []);

  const handleSubmit = async (file, options = {}) => {
    const isDemo = options && options.demo === true;
    
    if (!file && !isDemo) {
      setError("Please select a file first.");
      return;
    }

    setAudioFile(file);
    setIsLoading(true);
    setLoadingStage(0);
    setError("");

    // Simulate staged loading progression for UX
    const stage1Timer = setTimeout(() => setLoadingStage(1), 1500);
    const stage2Timer = setTimeout(() => setLoadingStage(2), 3000);

    try {
      const formData = new FormData();
      if (isDemo) {
        formData.append('demo', 'true');
        // Setting a mock file for the audio player component to not crash
        setAudioFile({ name: 'demo-audio.mp3', size: 1048576, url: null });
      } else {
        formData.append('audio', file);
      }

      const response = await fetch('/api/transcribe', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to process audio");
      }

      setTranscript(data.transcript || "");
      setKeyPoints(data.keyPoints || []);
      setSummary(data.summary || "");
      setModel(data.model || "");
      
      // Don't overwrite the initial warning unless there's a specific new one
      if (data.warning) {
        setWarning(data.warning);
      }
      
      setShowResults(true);
      
    } catch (err) {
      setError(err.message);
    } finally {
      clearTimeout(stage1Timer);
      clearTimeout(stage2Timer);
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setAudioFile(null);
    setIsLoading(false);
    setLoadingStage(0);
    setTranscript("");
    setKeyPoints([]);
    setSummary("");
    setModel("");
    setError("");
    setShowResults(false);
    
    // Restore health-based warning
    if (ollamaStatus && ollamaStatus.ollama === false) {
      setWarning("Using fallback summarizer — start Ollama for AI key points");
    } else {
      setWarning("");
    }
  };

  return (
    <div className="app-wrapper">
      <header className="app-header">
        <h1>Briefify</h1>
        <p>Turn Audio into Key Points</p>
        <StatusBadge status={ollamaStatus} />
      </header>

      {error && (
        <div className="warning-banner" style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', borderLeft: '3px solid #ef4444', color: '#fca5a5' }}>
          <span style={{ flex: 1 }}>{error}</span>
          <button 
            onClick={() => setError('')} 
            style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', fontSize: '1.2rem', padding: '0 0.5rem' }}
          >
            ✕
          </button>
        </div>
      )}

      {!showResults && (
        <>
          <UploadSection onSubmit={handleSubmit} isLoading={isLoading} />
        </>
      )}

      {showResults && (
        <>
          <AudioPlayer file={audioFile} />
          <ResultSection
            transcript={transcript}
            keyPoints={keyPoints}
            summary={summary}
            model={model}
            warning={warning}
            fileName={audioFile?.name || "Demo"}
            onReset={handleReset}
          />
        </>
      )}

      {isLoading && <LoadingState stage={loadingStage} />}
    </div>
  );
}

export default App;
