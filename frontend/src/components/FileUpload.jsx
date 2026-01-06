// frontend/src/components/FileUpload.jsx
import React, { useRef } from 'react';

function FileUpload({ onUpload, disabled }) {
  const fileInputRef = useRef(null);
  const imageInputRef = useRef(null);

  const handleFileChange = (e, type) => {
    const file = e.target.files[0];
    if (file) {
      onUpload(file, type);
    }
    // Reset input
    e.target.value = '';
  };

  return (
    <div style={{ display: 'flex', gap: '5px' }}>
      <label style={{
        padding: '8px 12px',
        backgroundColor: '#6c757d',
        color: '#fff',
        border: 'none',
        borderRadius: '4px',
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.6 : 1,
        fontSize: '14px'
      }}>
        📷 Image
        <input
          ref={imageInputRef}
          type="file"
          accept="image/jpeg,image/png,image/gif"
          onChange={(e) => handleFileChange(e, 'image')}
          disabled={disabled}
          style={{ display: 'none' }}
        />
      </label>
      
      <label style={{
        padding: '8px 12px',
        backgroundColor: '#6c757d',
        color: '#fff',
        border: 'none',
        borderRadius: '4px',
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.6 : 1,
        fontSize: '14px'
      }}>
        📄 File
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.doc,.docx,.txt"
          onChange={(e) => handleFileChange(e, 'file')}
          disabled={disabled}
          style={{ display: 'none' }}
        />
      </label>
    </div>
  );
}

export default FileUpload;
