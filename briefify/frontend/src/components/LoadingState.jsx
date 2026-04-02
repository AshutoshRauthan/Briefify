import React from 'react';

const LoadingState = ({ stage }) => {
  const getStageText = () => {
    switch (stage) {
      case 0: return "Uploading audio...";
      case 1: return "Transcribing with Whisper...";
      case 2: return "Extracting key points with AI...";
      default: return "Processing...";
    }
  };

  return (
    <div className="loading-overlay">
      <div className="spinner"></div>
      <div className="loading-text">{getStageText()}</div>
    </div>
  );
};

export default LoadingState;
