// frontend/src/components/SendPayment.jsx
import React, { useState } from 'react';
import { ethers } from 'ethers';
import socket from '../socket';

function SendPayment({ 
  senderId, 
  receiverId, 
  senderAddress, 
  receiverAddress, 
  chainId,
  onPaymentSent 
}) {
  const [amount, setAmount] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState(null);

  if (!senderAddress) {
    return (
      <div style={{
        padding: '10px',
        backgroundColor: '#fff3cd',
        border: '1px solid #ffc107',
        borderRadius: '4px',
        fontSize: '12px',
        color: '#856404'
      }}>
        ⚠️ Please connect your wallet first to send payments.
      </div>
    );
  }

  if (!receiverAddress) {
    return (
      <div style={{
        padding: '10px',
        backgroundColor: '#fff3cd',
        border: '1px solid #ffc107',
        borderRadius: '4px',
        fontSize: '12px',
        color: '#856404'
      }}>
        ⏳ Waiting for <strong>{receiverId}</strong> to connect their wallet...
      </div>
    );
  }

  const handleSendPayment = async () => {
    if (!amount || parseFloat(amount) <= 0) {
      setError('Please enter a valid amount');
      return;
    }

    if (typeof window.ethereum === 'undefined') {
      setError('MetaMask is not available');
      return;
    }

    setIsSending(true);
    setError(null);

    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      
      // Convert amount to wei
      const amountWei = ethers.parseEther(amount);
      
      // Send transaction
      const tx = await signer.sendTransaction({
        to: receiverAddress,
        value: amountWei
      });

      // Create payment message
      const paymentId = `payment_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      const paymentData = {
        id: paymentId,
        senderId,
        receiverId,
        senderAddress,
        receiverAddress,
        amount: amount,
        chainId,
        txHash: tx.hash,
        status: 'pending',
        timestamp: new Date().toISOString()
      };

      // Emit payment to backend (pending status)
      if (onPaymentSent) {
        onPaymentSent(paymentData);
      }

      // Wait for transaction confirmation in background
      tx.wait()
        .then((receipt) => {
          const newStatus = receipt.status === 1 ? 'confirmed' : 'failed';
          // Emit status update to backend
          socket.emit('paymentStatusUpdate', {
            messageId: paymentId,
            status: newStatus
          });
        })
        .catch((err) => {
          console.error('Transaction confirmation error:', err);
          socket.emit('paymentStatusUpdate', {
            messageId: paymentId,
            status: 'failed'
          });
        });

      setAmount('');
    } catch (err) {
      console.error('Payment error:', err);
      if (err.code === 4001) {
        setError('Transaction rejected by user');
      } else if (err.code === 'INSUFFICIENT_FUNDS') {
        setError('Insufficient funds');
      } else {
        setError(err.message || 'Failed to send payment');
      }
    } finally {
      setIsSending(false);
    }
  };

  const getNativeTokenSymbol = () => {
    const symbols = {
      1: 'ETH',
      11155111: 'ETH',
      137: 'MATIC',
      80001: 'MATIC',
      31337: 'ETH'
    };
    return symbols[chainId] || 'ETH';
  };

  return (
    <div style={{
      padding: '10px',
      border: '1px solid #ddd',
      borderRadius: '4px',
      marginBottom: '10px',
      backgroundColor: '#fff'
    }}>
      <div style={{ fontSize: '12px', fontWeight: 'bold', marginBottom: '8px' }}>
        Send Payment
      </div>
      <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
        <input
          type="number"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder={`Amount (${getNativeTokenSymbol()})`}
          step="0.0001"
          min="0"
          disabled={isSending}
          style={{
            flex: 1,
            minWidth: '150px',
            padding: '8px',
            border: '1px solid #ccc',
            borderRadius: '4px',
            fontSize: '14px'
          }}
        />
        <button
          onClick={handleSendPayment}
          disabled={isSending || !amount || parseFloat(amount) <= 0}
          style={{
            padding: '8px 16px',
            backgroundColor: '#28a745',
            color: '#fff',
            border: 'none',
            borderRadius: '4px',
            cursor: isSending ? 'not-allowed' : 'pointer',
            fontSize: '14px',
            fontWeight: 'bold',
            opacity: (isSending || !amount || parseFloat(amount) <= 0) ? 0.6 : 1
          }}
        >
          {isSending ? 'Sending...' : 'Send'}
        </button>
      </div>
      {error && (
        <div style={{
          marginTop: '8px',
          padding: '8px',
          backgroundColor: '#f8d7da',
          border: '1px solid #f5c6cb',
          borderRadius: '4px',
          color: '#721c24',
          fontSize: '12px'
        }}>
          {error}
        </div>
      )}
    </div>
  );
}

export default SendPayment;
