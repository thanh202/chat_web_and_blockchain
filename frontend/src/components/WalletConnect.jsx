// frontend/src/components/WalletConnect.jsx
import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import socket from '../socket';

function WalletConnect({ userId, onWalletConnected }) {
  const [walletAddress, setWalletAddress] = useState(null);
  const [chainId, setChainId] = useState(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState(null);

  // Check if wallet is already connected
  useEffect(() => {
    const checkConnection = async () => {
      if (typeof window.ethereum !== 'undefined') {
        try {
          const provider = new ethers.BrowserProvider(window.ethereum);
          const accounts = await provider.listAccounts();
          if (accounts.length > 0) {
            const address = accounts[0].address;
            const network = await provider.getNetwork();
            const chainIdNum = Number(network.chainId);
            setWalletAddress(address);
            setChainId(chainIdNum);
            
            // Emit to backend even when auto-detected
            console.log(`📤 Auto-detected wallet, emitting: ${userId} -> ${address}`);
            socket.emit('walletConnected', {
              userId,
              walletAddress: address,
              chainId: chainIdNum
            });
            
            if (onWalletConnected) {
              onWalletConnected(address, chainIdNum);
            }
          }
        } catch (err) {
          console.error('Error checking wallet connection:', err);
        }
      }
    };

    checkConnection();

    // Listen for account changes
    if (window.ethereum) {
      const handleAccountsChanged = async (accounts) => {
        if (accounts.length === 0) {
          setWalletAddress(null);
          setChainId(null);
          if (onWalletConnected) {
            onWalletConnected(null, null);
          }
        } else {
          // Re-check connection when account changes
          await checkConnection();
        }
      };

      const handleChainChanged = async () => {
        // Re-check connection when chain changes
        await checkConnection();
      };

      window.ethereum.on('accountsChanged', handleAccountsChanged);
      window.ethereum.on('chainChanged', handleChainChanged);

      return () => {
        if (window.ethereum) {
          window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
          window.ethereum.removeListener('chainChanged', handleChainChanged);
        }
      };
    }
  }, [userId, onWalletConnected]);

  const connectWallet = async () => {
    if (typeof window.ethereum === 'undefined') {
      setError('MetaMask is not installed. Please install MetaMask to continue.');
      return;
    }

    setIsConnecting(true);
    setError(null);

    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const accounts = await provider.send('eth_requestAccounts', []);
      const address = accounts[0];
      const network = await provider.getNetwork();
      const chainIdNum = Number(network.chainId);

      setWalletAddress(address);
      setChainId(chainIdNum);

      // Emit wallet connected event to backend
      console.log(`📤 Emitting wallet connection: ${userId} -> ${address}`);
      socket.emit('walletConnected', {
        userId,
        walletAddress: address,
        chainId: chainIdNum
      });

      if (onWalletConnected) {
        onWalletConnected(address, chainIdNum);
      }
    } catch (err) {
      console.error('Error connecting wallet:', err);
      if (err.code === 4001) {
        setError('Please connect to MetaMask.');
      } else {
        setError('Failed to connect wallet. Please try again.');
      }
    } finally {
      setIsConnecting(false);
    }
  };

  const formatAddress = (address) => {
    if (!address) return '';
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const getChainName = (chainId) => {
    const chains = {
      1: 'Ethereum',
      11155111: 'Sepolia',
      137: 'Polygon',
      80001: 'Mumbai',
      31337: 'Localhost'
    };
    return chains[chainId] || `Chain ${chainId}`;
  };

  return (
    <div style={{
      padding: '15px',
      border: '1px solid #ddd',
      borderRadius: '8px',
      marginBottom: '15px',
      backgroundColor: '#f8f9fa'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', justifyContent: 'space-between' }}>
        {walletAddress ? (
          <>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', flex: 1 }}>
              <div style={{ fontSize: '14px', fontWeight: 'bold' }}>
                ✅ Wallet Connected
              </div>
              <div style={{ fontSize: '12px', color: '#666', fontFamily: 'monospace' }}>
                {formatAddress(walletAddress)}
              </div>
              {chainId && (
                <div style={{ fontSize: '12px', color: '#666' }}>
                  Network: {getChainName(chainId)} (Chain ID: {chainId})
                </div>
              )}
              <div style={{ fontSize: '11px', color: '#28a745', marginTop: '4px' }}>
                User: {userId}
              </div>
            </div>
            <button
              onClick={() => {
                setWalletAddress(null);
                setChainId(null);
                if (onWalletConnected) {
                  onWalletConnected(null, null);
                }
              }}
              style={{
                padding: '6px 12px',
                backgroundColor: '#dc3545',
                color: '#fff',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '12px'
              }}
            >
              Disconnect
            </button>
          </>
        ) : (
          <>
            <button
              onClick={connectWallet}
              disabled={isConnecting}
              style={{
                padding: '10px 20px',
                backgroundColor: '#f6851b',
                color: '#fff',
                border: 'none',
                borderRadius: '6px',
                cursor: isConnecting ? 'not-allowed' : 'pointer',
                fontSize: '14px',
                fontWeight: 'bold',
                opacity: isConnecting ? 0.6 : 1
              }}
            >
              {isConnecting ? 'Connecting...' : 'Connect MetaMask'}
            </button>
            {error && (
              <span style={{ color: '#dc3545', fontSize: '12px' }}>{error}</span>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default WalletConnect;
