// frontend/src/components/MessageItem.jsx
import React, { useState } from 'react';

const EMOJI_REACTIONS = ['👍', '❤️', '😂', '😮', '😢', '😡'];

function MessageItem({ message, isOwn, onReaction }) {
  const [showReactions, setShowReactions] = useState(false);

  const getBlockExplorerUrl = (chainId, txHash) => {
    const explorers = {
      1: `https://etherscan.io/tx/${txHash}`,
      11155111: `https://sepolia.etherscan.io/tx/${txHash}`,
      137: `https://polygonscan.com/tx/${txHash}`,
      80001: `https://mumbai.polygonscan.com/tx/${txHash}`,
      31337: `#`
    };
    return explorers[chainId] || `#`;
  };

  const getNativeTokenSymbol = (chainId) => {
    const symbols = {
      1: 'ETH',
      11155111: 'ETH',
      137: 'MATIC',
      80001: 'MATIC',
      31337: 'ETH'
    };
    return symbols[chainId] || 'ETH';
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: '#ffc107',
      confirmed: '#28a745',
      failed: '#dc3545'
    };
    return colors[status] || '#666';
  };

  const renderContent = () => {
    // Payment message
    if (message.type === 'payment') {
      return (
        <div style={{
          padding: '12px',
          backgroundColor: 'rgba(255,255,255,0.1)',
          borderRadius: '6px',
          border: `2px solid ${getStatusColor(message.status)}`
        }}>
          <div style={{ fontSize: '16px', fontWeight: 'bold', marginBottom: '8px' }}>
            💰 Payment {message.status === 'confirmed' ? '✓' : message.status === 'failed' ? '✗' : '⏳'}
          </div>
          <div style={{ fontSize: '14px', marginBottom: '4px' }}>
            Amount: <strong>{message.amount} {getNativeTokenSymbol(message.chainId)}</strong>
          </div>
          {message.txHash && (
            <div style={{ fontSize: '12px', marginTop: '8px' }}>
              <a
                href={getBlockExplorerUrl(message.chainId, message.txHash)}
                target="_blank"
                rel="noopener noreferrer"
                style={{ 
                  color: isOwn ? '#fff' : '#0066cc', 
                  textDecoration: 'underline',
                  wordBreak: 'break-all'
                }}
              >
                View on Explorer: {message.txHash.slice(0, 10)}...{message.txHash.slice(-8)}
              </a>
            </div>
          )}
          <div style={{ 
            fontSize: '11px', 
            marginTop: '6px', 
            padding: '4px 8px',
            backgroundColor: getStatusColor(message.status),
            color: '#fff',
            borderRadius: '4px',
            display: 'inline-block',
            fontWeight: 'bold'
          }}>
            {message.status.toUpperCase()}
          </div>
        </div>
      );
    }

    // Regular message types
    switch (message.type) {
      case 'image':
        return (
          <img
            src={`http://localhost:3000${message.content}`}
            alt="Shared image"
            style={{ maxWidth: '300px', maxHeight: '300px', borderRadius: '4px' }}
          />
        );
      case 'file':
        return (
          <a
            href={`http://localhost:3000${message.content}`}
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: '#0066cc', textDecoration: 'underline' }}
          >
            📄 Download File
          </a>
        );
      case 'audio':
        return (
          <audio controls src={`http://localhost:3000${message.content}`}>
            Your browser does not support audio playback.
          </audio>
        );
      default:
        return <span>{message.content}</span>;
    }
  };

  return (
    <div style={{
      marginBottom: '15px',
      textAlign: isOwn ? 'right' : 'left'
    }}>
      <div style={{
        display: 'inline-block',
        maxWidth: '70%',
        padding: '10px',
        borderRadius: '8px',
        backgroundColor: isOwn ? '#007bff' : '#e9ecef',
        color: isOwn ? '#fff' : '#000',
        position: 'relative'
      }}>
        {renderContent()}
        <div style={{
          fontSize: '12px',
          marginTop: '5px',
          opacity: 0.8
        }}>
          {new Date(message.timestamp).toLocaleTimeString()}
        </div>
        
        {message.reactions && message.reactions.length > 0 && (
          <div style={{ marginTop: '5px', display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
            {message.reactions.map((reaction, idx) => (
              <span key={idx} style={{ fontSize: '18px' }}>
                {reaction.emoji}
              </span>
            ))}
          </div>
        )}

        <div style={{ marginTop: '5px' }}>
          <button
            onClick={() => setShowReactions(!showReactions)}
            style={{
              fontSize: '12px',
              padding: '4px 8px',
              border: 'none',
              borderRadius: '4px',
              backgroundColor: 'rgba(255,255,255,0.2)',
              color: isOwn ? '#fff' : '#000',
              cursor: 'pointer'
            }}
          >
            React
          </button>
          
          {showReactions && (
            <div style={{
              position: 'absolute',
              bottom: '100%',
              left: isOwn ? 'auto' : '0',
              right: isOwn ? '0' : 'auto',
              backgroundColor: '#fff',
              border: '1px solid #ccc',
              borderRadius: '4px',
              padding: '5px',
              display: 'flex',
              gap: '5px',
              marginBottom: '5px',
              zIndex: 10,
              boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
            }}>
              {EMOJI_REACTIONS.map(emoji => (
                <button
                  key={emoji}
                  onClick={() => {
                    onReaction(message.id, emoji);
                    setShowReactions(false);
                  }}
                  style={{
                    fontSize: '20px',
                    border: 'none',
                    background: 'none',
                    cursor: 'pointer',
                    padding: '5px'
                  }}
                >
                  {emoji}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default MessageItem;
