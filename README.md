# Real-time 1-to-1 Chat MVP

A working MVP real-time chat application with text, media, voice messages, and emoji reactions.

## Tech Stack

- **Frontend**: ReactJS (Vite)
- **Backend**: Node.js + Express
- **Realtime**: Socket.io
- **File Upload**: Multer

## Project Structure

```
/backend
  ├─ index.js          # Express server + Socket.io
  ├─ socket.js         # Socket logic (placeholder)
  ├─ package.json
  └─ uploads/          # Media files storage

/frontend
  ├─ src/
  │   ├─ main.jsx
  │   ├─ App.jsx
  │   ├─ socket.js
  │   └─ components/
  │       ├─ ChatContainer.jsx
  │       ├─ MessageList.jsx
  │       ├─ MessageItem.jsx
  │       ├─ MessageInput.jsx
  │       ├─ FileUpload.jsx
  │       └─ AudioRecorder.jsx
  ├─ package.json
  ├─ vite.config.js
  └─ index.html
```

## Setup Instructions

### 1. Install Backend Dependencies

```bash
cd backend
npm install
```

### 2. Install Frontend Dependencies

```bash
cd frontend
npm install
```

### 3. Start Backend Server

```bash
cd backend
npm start
```

The backend will run on `http://localhost:3000`

### 4. Start Frontend Development Server

In a new terminal:

```bash
cd frontend
npm run dev
```

The frontend will run on `http://localhost:5173`

## Features

1. **Real-time Messaging**: 1-to-1 chat via Socket.io
2. **Media Support**:
   - Images (jpg, png, gif)
   - Documents (pdf, docx, txt, etc.)
   - Voice messages (browser MediaRecorder API)
3. **Emoji Reactions**: 👍 ❤️ 😂 😮 😢 😡
4. **Message History**: Loads previous messages on connection

## Usage

1. Open `http://localhost:5173` in your browser
2. Select which user you want to be (User 1 or User 2) from the dropdown
3. To test 1-to-1 chat, open two browser windows/tabs:
   - Window 1: Select "User 1"
   - Window 2: Select "User 2"
   - Now you can chat between the two windows in real-time
4. Send text messages, upload files, record voice messages
5. Click "React" on any message to add emoji reactions

**Note**: Your selected user is saved in browser localStorage, so it persists across page refreshes.

## API Endpoints

- `POST /api/upload` - Upload media files
- `GET /api/messages?senderId=X&receiverId=Y` - Get message history

## Socket Events

### Client → Server
- `sendMessage` - Send a new message
- `sendReaction` - Add/update reaction on a message
- `requestHistory` - Request message history

### Server → Client
- `receiveMessage` - Receive a new message
- `receiveReaction` - Receive reaction update
- `messageHistory` - Receive message history

## Notes

- Messages are stored in-memory (will be lost on server restart)
- Files are stored in `backend/uploads/`
- For production, add authentication, database, and proper error handling
- UI is minimal - focus is on core functionality
