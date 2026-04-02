import React, { useState } from 'react';

const ResultSection = ({ transcript, keyPoints, summary, model, warning, fileName, onReset }) => {
  const [copiedTranscript, setCopiedTranscript] = useState(false);
  const [copiedPoints, setCopiedPoints] = useState(false);
  const [isTranscriptOpen, setIsTranscriptOpen] = useState(false);

  const wordCount = transcript ? transcript.split(/\s+/).filter(w => w.length > 0).length : 0;

  const handleCopyTranscript = () => {
    navigator.clipboard.writeText(transcript);
    setCopiedTranscript(true);
    setTimeout(() => setCopiedTranscript(false), 2000);
  };

  const handleCopyPoints = () => {
    const pointsText = keyPoints.map((p, i) => `${i + 1}. ${p}`).join('\n');
    navigator.clipboard.writeText(pointsText);
    setCopiedPoints(true);
    setTimeout(() => setCopiedPoints(false), 2000);
  };

  return (
    <div className="results-container">
      {/* 1. Results Meta */}
      <div className="results-meta">
        <div className="meta-pill">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"></path><polyline points="13 2 13 9 20 9"></polyline></svg>
          {fileName}
        </div>
        <div className="meta-pill">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 7V4h16v3"></path><path d="M9 20h6"></path><path d="M12 4v16"></path></svg>
          {wordCount} words
        </div>
        <div className="meta-pill">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="8" y1="6" x2="21" y2="6"></line><line x1="8" y1="12" x2="21" y2="12"></line><line x1="8" y1="18" x2="21" y2="18"></line><line x1="3" y1="6" x2="3.01" y2="6"></line><line x1="3" y1="12" x2="3.01" y2="12"></line><line x1="3" y1="18" x2="3.01" y2="18"></line></svg>
          {keyPoints ? keyPoints.length : 0} key points
        </div>
        <div className="meta-pill">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2a10 10 0 1 0 10 10 4 4 0 0 1-5-5 4 4 0 0 1-5-5"></path></svg>
          Model: {model}
        </div>
      </div>

      {/* 2. Warning Banner (Fallback) */}
      {warning && (
        <div className="warning-banner">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
          {warning}
        </div>
      )}
      
      {/* 3. Results Stack */}
      <div className="results-grid">
        {/* Full Transcript (Collapsible) - 1st */}
        <div className="result-card" style={{ animationDelay: '0.05s', paddingBottom: isTranscriptOpen ? '1.5rem' : '1.5rem' }}>
          <div 
            style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}
            onClick={() => setIsTranscriptOpen(!isTranscriptOpen)}
          >
            <h3 style={{ margin: 0 }}>Full Transcript</h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              {isTranscriptOpen && (
                <button 
                  className={`btn-copy ${copiedTranscript ? 'copied' : ''}`}
                  onClick={(e) => { e.stopPropagation(); handleCopyTranscript(); }}
                  style={{ position: 'static' }}
                >
                  {copiedTranscript ? 'Copied ✓' : (
                    <>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
                      Copy
                    </>
                  )}
                </button>
              )}
              <svg 
                width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                style={{ transform: isTranscriptOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.3s ease', color: 'var(--text-secondary)' }}
              >
                <polyline points="6 9 12 15 18 9"></polyline>
              </svg>
            </div>
          </div>
          
          {isTranscriptOpen && (
            <div style={{ marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '1px solid var(--border)', position: 'relative' }}>
              <div className="transcript-text">
                {transcript || "No transcript available."}
              </div>
            </div>
          )}
        </div>

        {/* Key Points - 2nd */}
        <div className="result-card" style={{ animationDelay: '0.1s' }}>
          <h3>Key Points</h3>
          <button 
            className={`btn-copy ${copiedPoints ? 'copied' : ''}`}
            onClick={handleCopyPoints}
          >
            {copiedPoints ? 'Copied ✓' : (
              <>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
                Copy
              </>
            )}
          </button>
          
          <ul className="keypoints-list">
            {keyPoints && keyPoints.length > 0 ? (
              keyPoints.map((point, index) => (
                <li key={index}>
                  <svg className="point-icon" width="12" height="12" viewBox="0 0 24 24" fill="currentColor" stroke="none"><circle cx="12" cy="12" r="8"></circle></svg>
                  <span>{point}</span>
                </li>
              ))
            ) : (
              <li style={{ borderLeft: 'none' }}>
                <span style={{ color: 'var(--text-muted)' }}>No key points generated.</span>
              </li>
            )}
          </ul>
        </div>

        {/* Audio Summary - 3rd */}
        {summary && (
          <div className="result-card" style={{ animationDelay: '0.15s' }}>
            <h3>Audio Summary</h3>
            <p style={{ color: 'var(--text-secondary)', lineHeight: '1.8' }}>{summary}</p>
          </div>
        )}
      </div>

      {/* 4. Start Over Button */}
      <button className="btn-reset" onClick={onReset}>
        <svg fill="currentColor" width="16" height="16" viewBox="0 0 24 24" stroke="none"><path d="M21 11H6.414l5.293-5.293-1.414-1.414L2.586 12l7.707 7.707 1.414-1.414L6.414 13H21v-2z"></path></svg>
        Start Over
      </button>
    </div>
  );
};

export default ResultSection;
