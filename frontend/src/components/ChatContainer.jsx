// frontend/src/components/ChatContainer.jsx
import React, { useState, useEffect } from 'react';
import socket from '../socket';
import MessageList from './MessageList';
import MessageInput from './MessageInput';
import WalletConnect from './WalletConnect';
import SendPayment from './SendPayment';

function ChatContainer({ currentUserId, otherUserId }) {
  const [messages, setMessages] = useState([]);
  const [walletAddress, setWalletAddress] = useState(null);
  const [chainId, setChainId] = useState(null);
  const [otherUserWallet, setOtherUserWallet] = useState(null);

  useEffect(() => {
    // Request message history on mount
    socket.emit('requestHistory', {
      userId: currentUserId,
      otherUserId: otherUserId
    });

    // Request other user's wallet address (with retry)
    const requestWallet = () => {
      console.log(`📤 Requesting wallet for ${otherUserId}`);
      socket.emit('requestUserWallet', {
        userId: otherUserId
      });
    };
    
    requestWallet();
    
    // Retry after 1 second in case backend hasn't stored it yet
    const retryTimer = setTimeout(requestWallet, 1000);

    // Listen for message history
    socket.on('messageHistory', (history) => {
      setMessages(history);
    });

    // Listen for other user's wallet address response
    socket.on('userWalletResponse', (data) => {
      console.log('📥 Received wallet response:', data);
      if (data.userId === otherUserId) {
        console.log(`✅ Setting other user wallet from response: ${data.walletAddress}`);
        setOtherUserWallet(data.walletAddress);
      }
    });

    // Listen for new messages
    socket.on('receiveMessage', (message) => {
      setMessages(prev => {
        // Avoid duplicates
        if (prev.find(m => m.id === message.id)) {
          return prev;
        }
        return [...prev, message];
      });
    });

    // Listen for reaction updates
    socket.on('receiveReaction', ({ messageId, reactions }) => {
      setMessages(prev =>
        prev.map(msg =>
          msg.id === messageId ? { ...msg, reactions } : msg
        )
      );
    });

    // Listen for payment messages
    socket.on('receivePayment', (paymentMessage) => {
      setMessages(prev => {
        if (prev.find(m => m.id === paymentMessage.id)) {
          return prev;
        }
        return [...prev, paymentMessage];
      });
    });

    // Listen for payment status updates
    socket.on('paymentUpdate', ({ messageId, status }) => {
      setMessages(prev =>
        prev.map(msg =>
          msg.id === messageId ? { ...msg, status } : msg
        )
      );
    });

    // Listen for wallet connections from other users
    socket.on('otherUserWalletConnected', (data) => {
      console.log('📥 Received wallet connection event:', data);
      if (data.userId === otherUserId) {
        console.log(`✅ Setting other user wallet: ${data.walletAddress} for ${otherUserId}`);
        setOtherUserWallet(data.walletAddress);
      }
    });

    return () => {
      clearTimeout(retryTimer);
      socket.off('messageHistory');
      socket.off('receiveMessage');
      socket.off('receiveReaction');
      socket.off('receivePayment');
      socket.off('paymentUpdate');
      socket.off('otherUserWalletConnected');
      socket.off('userWalletResponse');
    };
  }, [currentUserId, otherUserId]);

  const handleSendMessage = (messageData) => {
    socket.emit('sendMessage', {
      ...messageData,
      senderId: currentUserId,
      receiverId: otherUserId
    });
  };

  const handleSendReaction = (messageId, emoji) => {
    socket.emit('sendReaction', {
      messageId,
      userId: currentUserId,
      emoji
    });
  };

  const handleWalletConnected = (address, chainIdNum) => {
    setWalletAddress(address);
    setChainId(chainIdNum);
  };

  const handlePaymentSent = (paymentData) => {
    // Emit payment to backend (paymentData already includes id and timestamp)
    socket.emit('sendPayment', paymentData);
  };

  return (
    <div style={{
      border: '1px solid #ccc',
      borderRadius: '8px',
      padding: '20px',
      maxWidth: '800px',
      margin: '0 auto'
    }}>
      <WalletConnect 
        userId={currentUserId} 
        onWalletConnected={handleWalletConnected}
      />
      
      <SendPayment
        senderId={currentUserId}
        receiverId={otherUserId}
        senderAddress={walletAddress}
        receiverAddress={otherUserWallet}
        chainId={chainId}
        onPaymentSent={handlePaymentSent}
      />
      
      {walletAddress && otherUserWallet && (
        <div style={{
          padding: '8px',
          backgroundColor: '#d4edda',
          border: '1px solid #c3e6cb',
          borderRadius: '4px',
          fontSize: '12px',
          color: '#155724',
          marginBottom: '10px'
        }}>
          ✅ Ready to send payments! Both wallets connected.
        </div>
      )}

      <MessageList
        messages={messages}
        currentUserId={currentUserId}
        onReaction={handleSendReaction}
      />
      <MessageInput onSend={handleSendMessage} />
    </div>
  );
}

export default ChatContainer;
