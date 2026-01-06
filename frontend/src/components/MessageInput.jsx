// frontend/src/components/MessageInput.jsx
import React, { useState } from 'react';
import FileUpload from './FileUpload';
import AudioRecorder from './AudioRecorder';

function MessageInput({ onSend }) {
  const [text, setText] = useState('');
  const [uploading, setUploading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (text.trim()) {
      onSend({
        type: 'text',
        content: text.trim()
      });
      setText('');
    }
  };

  const handleFileUpload = async (file, type) => {
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('http://localhost:3000/api/upload', {
        method: 'POST',
        body: formData
      });

      const data = await response.json();
      
      onSend({
        type: type,
        content: data.url
      });
    } catch (error) {
      console.error('Upload error:', error);
      alert('Failed to upload file');
    } finally {
      setUploading(false);
    }
  };

  const handleAudioRecorded = (audioUrl) => {
    onSend({
      type: 'audio',
      content: audioUrl
    });
  };

  return (
    <div>
      <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '10px', marginBottom: '10px' }}>
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type a message..."
          style={{
            flex: 1,
            padding: '10px',
            border: '1px solid #ccc',
            borderRadius: '4px',
            fontSize: '14px'
          }}
          disabled={uploading}
        />
        <button
          type="submit"
          disabled={uploading || !text.trim()}
          style={{
            padding: '10px 20px',
            backgroundColor: '#007bff',
            color: '#fff',
            border: 'none',
            borderRadius: '4px',
            cursor: uploading ? 'not-allowed' : 'pointer',
            opacity: uploading ? 0.6 : 1
          }}
        >
          Send
        </button>
      </form>
      
      <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
        <FileUpload onUpload={handleFileUpload} disabled={uploading} />
        <AudioRecorder onRecorded={handleAudioRecorded} disabled={uploading} />
        {uploading && <span style={{ color: '#666' }}>Uploading...</span>}
      </div>
    </div>
  );
}

export default MessageInput;
