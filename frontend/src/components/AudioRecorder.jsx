// frontend/src/components/AudioRecorder.jsx
import React, { useState, useRef } from 'react';

function AudioRecorder({ onRecorded, disabled }) {
  const [isRecording, setIsRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState(null);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        setAudioBlob(audioBlob);

        // Upload audio file
        const formData = new FormData();
        formData.append('file', audioBlob, 'voice-message.webm');

        try {
          const response = await fetch('http://localhost:3000/api/upload', {
            method: 'POST',
            body: formData
          });

          const data = await response.json();
          onRecorded(data.url);
        } catch (error) {
          console.error('Audio upload error:', error);
          alert('Failed to upload audio');
        }

        // Stop all tracks
        stream.getTracks().forEach(track => track.stop());
        setAudioBlob(null);
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (error) {
      console.error('Error accessing microphone:', error);
      alert('Microphone access denied or not available');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  return (
    <div>
      {!isRecording ? (
        <button
          onClick={startRecording}
          disabled={disabled}
          style={{
            padding: '8px 12px',
            backgroundColor: '#dc3545',
            color: '#fff',
            border: 'none',
            borderRadius: '4px',
            cursor: disabled ? 'not-allowed' : 'pointer',
            opacity: disabled ? 0.6 : 1,
            fontSize: '14px'
          }}
        >
          🎤 Record
        </button>
      ) : (
        <button
          onClick={stopRecording}
          style={{
            padding: '8px 12px',
            backgroundColor: '#dc3545',
            color: '#fff',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '14px',
            animation: 'pulse 1s infinite'
          }}
        >
          ⏹ Stop
        </button>
      )}
    </div>
  );
}

export default AudioRecorder;
