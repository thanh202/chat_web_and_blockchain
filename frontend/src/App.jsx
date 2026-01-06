// frontend/src/App.jsx
import React, { useState, useEffect } from 'react';
import ChatContainer from './components/ChatContainer';

function App() {
  // Get user from localStorage or default to user1
  const [currentUserId, setCurrentUserId] = useState(() => {
    return localStorage.getItem('chatUserId') || 'user1';
  });
  const otherUserId = currentUserId === 'user1' ? 'user2' : 'user1';

  // Save to localStorage when user changes
  useEffect(() => {
    localStorage.setItem('chatUserId', currentUserId);
  }, [currentUserId]);

  const handleUserChange = (e) => {
    setCurrentUserId(e.target.value);
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <h1>Real-time Chat MVP</h1>
      <div style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
        <label style={{ fontWeight: 'bold' }}>Bạn đang chat với tư cách:</label>
        <select
          value={currentUserId}
          onChange={handleUserChange}
          style={{
            padding: '8px 12px',
            fontSize: '14px',
            borderRadius: '4px',
            border: '1px solid #ccc',
            cursor: 'pointer'
          }}
        >
          <option value="user1">User 1</option>
          <option value="user2">User 2</option>
        </select>
        <span style={{ color: '#666' }}>→ Chatting with: {otherUserId}</span>
      </div>
      <ChatContainer currentUserId={currentUserId} otherUserId={otherUserId} />
    </div>
  );
}

export default App;
