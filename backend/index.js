// backend/index.js
const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"]
  }
});

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('uploads'));

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ storage: storage });

// In-memory storage for messages
let messages = [];
let messageIdCounter = 1;

// Import payment storage
const payments = require('./payments');

// Generate unique message ID
function generateMessageId() {
  return `msg_${Date.now()}_${messageIdCounter++}`;
}

// Socket.io connection handling
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });

  // Handle sending messages
  socket.on('sendMessage', (messageData) => {
    const message = {
      id: generateMessageId(),
      senderId: messageData.senderId,
      receiverId: messageData.receiverId,
      type: messageData.type || 'text',
      content: messageData.content,
      timestamp: new Date().toISOString(),
      reactions: []
    };

    messages.push(message);

    // Emit to sender and receiver
    io.emit('receiveMessage', message);
  });

  // Handle reactions
  socket.on('sendReaction', (reactionData) => {
    const { messageId, userId, emoji } = reactionData;
    const message = messages.find(m => m.id === messageId);

    if (message) {
      // Remove existing reaction from this user
      message.reactions = message.reactions.filter(r => r.userId !== userId);
      
      // Add new reaction
      message.reactions.push({ userId, emoji });

      // Emit updated message to all clients
      io.emit('receiveReaction', {
        messageId,
        reactions: message.reactions
      });
    }
  });

  // Send message history to newly connected user
  socket.on('requestHistory', (data) => {
    const { userId, otherUserId } = data;
    const relevantMessages = messages.filter(
      m => (m.senderId === userId && m.receiverId === otherUserId) ||
           (m.senderId === otherUserId && m.receiverId === userId)
    );
    socket.emit('messageHistory', relevantMessages);
  });

  // Handle wallet connection
  socket.on('walletConnected', (data) => {
    const { userId, walletAddress, chainId } = data;
    const existingWallet = payments.getUserWallet(userId);
    
    // Allow same wallet for multiple users (for testing)
    if (existingWallet && existingWallet !== walletAddress) {
      console.log(`⚠️ Warning: User ${userId} changed wallet from ${existingWallet} to ${walletAddress}`);
    }
    
    payments.setUserWallet(userId, walletAddress);
    console.log(`✅ Wallet connected: ${userId} -> ${walletAddress} (Chain: ${chainId})`);
    
    // Broadcast to ALL users (including sender) so everyone knows about the connection
    io.emit('otherUserWalletConnected', {
      userId,
      walletAddress,
      chainId
    });
    
    console.log(`📢 Broadcasted wallet connection for ${userId} to all clients`);
  });

  // Handle request for other user's wallet address
  socket.on('requestUserWallet', (data) => {
    const { userId } = data;
    const walletAddress = payments.getUserWallet(userId);
    console.log(`📥 Request for wallet of ${userId}: ${walletAddress || 'not found'}`);
    if (walletAddress) {
      socket.emit('userWalletResponse', {
        userId,
        walletAddress
      });
      console.log(`📤 Sent wallet response for ${userId}: ${walletAddress}`);
    } else {
      console.log(`⚠️ No wallet found for ${userId}`);
    }
  });

  // Handle payment sending
  socket.on('sendPayment', (paymentData) => {
    const payment = payments.storePayment(paymentData);
    
    // Create payment message
    const paymentMessage = {
      id: payment.id,
      type: 'payment',
      senderId: payment.senderId,
      receiverId: payment.receiverId,
      senderAddress: payment.senderAddress,
      receiverAddress: payment.receiverAddress,
      amount: payment.amount,
      chainId: payment.chainId,
      txHash: payment.txHash,
      status: payment.status,
      timestamp: payment.timestamp
    };

    // Add to messages
    messages.push(paymentMessage);

    // Broadcast payment message to all clients
    io.emit('receivePayment', paymentMessage);
    
    console.log(`Payment sent: ${payment.senderId} -> ${payment.receiverId}, Amount: ${payment.amount}, TX: ${payment.txHash}`);
  });

  // Handle payment status updates (from frontend polling)
  socket.on('paymentStatusUpdate', (data) => {
    const { messageId, status } = data;
    const updated = payments.updatePaymentStatus(messageId, status);
    
    if (updated) {
      // Update message status
      const message = messages.find(m => m.id === messageId);
      if (message) {
        message.status = status;
      }

      // Broadcast status update
      io.emit('paymentUpdate', { messageId, status });
    }
  });
});

// File upload endpoint
app.post('/api/upload', upload.single('file'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }

  const fileUrl = `/uploads/${req.file.filename}`;
  res.json({
    url: fileUrl,
    filename: req.file.filename,
    originalname: req.file.originalname,
    mimetype: req.file.mimetype
  });
});

// Get messages endpoint
app.get('/api/messages', (req, res) => {
  const { senderId, receiverId } = req.query;
  
  if (!senderId || !receiverId) {
    return res.status(400).json({ error: 'senderId and receiverId required' });
  }

  const relevantMessages = messages.filter(
    m => (m.senderId === senderId && m.receiverId === receiverId) ||
         (m.senderId === receiverId && m.receiverId === senderId)
  );

  res.json(relevantMessages);
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
