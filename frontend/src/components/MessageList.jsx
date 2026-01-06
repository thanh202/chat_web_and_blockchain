// frontend/src/components/MessageList.jsx
import React from 'react';
import MessageItem from './MessageItem';

function MessageList({ messages, currentUserId, onReaction }) {
  return (
    <div style={{
      height: '500px',
      overflowY: 'auto',
      border: '1px solid #eee',
      borderRadius: '4px',
      padding: '10px',
      marginBottom: '20px',
      backgroundColor: '#f9f9f9'
    }}>
      {messages.length === 0 ? (
        <p style={{ textAlign: 'center', color: '#999' }}>No messages yet</p>
      ) : (
        messages.map(message => (
          <MessageItem
            key={message.id}
            message={message}
            isOwn={message.senderId === currentUserId}
            onReaction={onReaction}
          />
        ))
      )}
    </div>
  );
}

export default MessageList;
