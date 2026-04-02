import React, { useState, useRef } from 'react';

const UploadSection = ({ onSubmit, isLoading }) => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(null);
  const fileInputRef = useRef(null);

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleValidFile = (file) => {
    // Validate size (50MB)
    if (file.size > 50 * 1024 * 1024) {
      alert("File too large. Maximum size is 50MB.");
      return;
    }
    
    // Validate format
    const isAudio = file.type.startsWith('audio/') || file.name.match(/\.(mp3|wav|m4a|ogg|flac|webm)$/i);
    if (!isAudio) {
      alert("Unsupported format. Please use MP3, WAV or M4A.");
      return;
    }

    setSelectedFile(file);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleValidFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      handleValidFile(e.target.files[0]);
    }
  };

  const handleClickZone = () => {
    if (!selectedFile && !isLoading) {
      fileInputRef.current?.click();
    }
  };

  const handleClearFile = (e) => {
    e.stopPropagation();
    setSelectedFile(null);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="upload-container">
      <div 
        className={`upload-zone ${isDragOver ? 'drag-over' : ''}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={handleClickZone}
      >
        <input 
          type="file" 
          hidden 
          ref={fileInputRef} 
          accept=".mp3,.wav,.m4a,.ogg,.flac,.webm" 
          onChange={handleFileChange}
        />
        
        {!selectedFile ? (
          <>
            {/* Custom SVG Mic/Waveform representation */}
            <svg 
              className="upload-icon" 
              xmlns="http://www.w3.org/2000/svg" 
              width="48" height="48" 
              viewBox="0 0 24 24" 
              fill="none" 
              stroke="currentColor" 
              strokeWidth="2" 
              strokeLinecap="round" 
              strokeLinejoin="round"
            >
              <rect x="9" y="2" width="6" height="11" rx="3"></rect>
              <path d="M19 10v2a7 7 0 0 1-14 0v-2"></path>
              <line x1="12" y1="19" x2="12" y2="22"></line>
            </svg>
            <div className="upload-heading">Drop your audio file here</div>
            <div className="upload-subtext">Supports MP3, WAV, M4A, OGG, FLAC, WEBM &middot; Max 50MB</div>
          </>
        ) : (
          <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }} onClick={(e) => e.stopPropagation()}>
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginBottom: '1rem' }}>
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
              <polyline points="22 4 12 14.01 9 11.01"></polyline>
            </svg>
            <div className="upload-heading">Ready to Process</div>
            
            <div className="file-info" style={{ width: '100%', maxWidth: '400px', cursor: 'default' }}>
              <div>
                <strong style={{ display: 'block', marginBottom: '4px', wordBreak: 'break-all' }}>{selectedFile.name}</strong>
                <div style={{ color: 'var(--text-muted)' }}>{formatFileSize(selectedFile.size)}</div>
              </div>
              <button 
                onClick={handleClearFile} 
                className="btn-copy" 
                style={{ position: 'relative', top: 0, right: 0 }}
                disabled={isLoading}
              >
                Clear
              </button>
            </div>
            
            {previewUrl && (
              <div style={{ width: '100%', maxWidth: '400px', marginBottom: '1.5rem' }}>
                <audio controls src={previewUrl} style={{ width: '100%', height: '40px', outline: 'none' }}></audio>
              </div>
            )}
          </div>
        )}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxWidth: '400px', margin: '0 auto' }}>
        {selectedFile && (
          <button 
            className="btn-process" 
            onClick={() => onSubmit(selectedFile)}
            disabled={isLoading}
          >
            {isLoading ? (
               // Simple inline spinner styling to override global spinning accent
               <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.75rem' }}>
                 <div className="spinner" style={{ width: '20px', height: '20px', margin: 0, border: '3px solid rgba(8, 12, 20, 0.2)', borderTopColor: 'var(--bg-primary)' }}></div>
                 Processing...
               </div>
            ) : "Process Audio"}
          </button>
        )}
        
        <button 
          className="btn-demo" 
          onClick={() => onSubmit(null, { demo: true })}
          disabled={isLoading}
        >
          Try Demo ▶
        </button>
      </div>
    </div>
  );
};

export default UploadSection;
