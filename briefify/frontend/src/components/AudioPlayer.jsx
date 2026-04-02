import React, { useState, useEffect, useRef } from 'react';

const AudioPlayer = ({ file }) => {
  const [audioUrl, setAudioUrl] = useState(null);
  const [duration, setDuration] = useState(null);
  const audioRef = useRef(null);

  useEffect(() => {
    if (!file) return;

    // Create a local URL for the file
    let objectUrl = null;
    
    // Check if it's a File object or a mock object for demo
    if (file instanceof File) {
      objectUrl = URL.createObjectURL(file);
    } else if (file.url) {
      // Handle the demo case where file might be a mock object with a URL
      objectUrl = file.url;
    }
    
    setAudioUrl(objectUrl);

    // Cleanup memory when component unmounts or file changes
    return () => {
      if (objectUrl && file instanceof File) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [file]);

  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration);
    }
  };

  const formatFileSize = (bytes) => {
    if (!bytes || bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatTime = (seconds) => {
    if (!seconds) return '0:00';
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const truncateFilename = (name) => {
    if (!name) return 'Unknown File';
    if (name.length > 30) {
      return name.substring(0, 27) + '...';
    }
    return name;
  };

  if (!file || !audioUrl) return null;

  return (
    <div className="result-card" style={{ marginBottom: '1.5rem' }}>
      <h3>Audio Playback</h3>
      
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
        <div>
          <strong style={{ color: 'var(--text-primary)' }}>{truncateFilename(file.name)}</strong>
          {file.size && <span style={{ marginLeft: '0.5rem' }}>({formatFileSize(file.size)})</span>}
        </div>
        {duration && (
          <div>{formatTime(duration)}</div>
        )}
      </div>

      <audio 
        ref={audioRef}
        controls 
        src={audioUrl} 
        onLoadedMetadata={handleLoadedMetadata}
        style={{ 
          width: '100%', 
          accentColor: 'var(--accent)', 
          outline: 'none',
          borderRadius: 'var(--radius-sm)' 
        }}
      />
    </div>
  );
};

export default AudioPlayer;
