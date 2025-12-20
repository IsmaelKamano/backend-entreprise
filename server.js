// server.js
require('dotenv').config();
const http = require('http');
const { Server } = require('socket.io');
const app = require('./src/app');
const { connectDB } = require('./src/config/database');

const PORT = process.env.PORT || 3000;

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL || "*", // Use FRONTEND_URL in production
    methods: ["GET", "POST", "PUT", "DELETE"]
  }
});

// Make io available globally or pass it to routes
app.set('io', io);

io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);

  socket.on('join', (userId) => {
    if (userId) {
      socket.join(userId);
      console.log(`User ${userId} joined their room`);
    }
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected');
  });
});

const startServer = async () => {
  try {
    await connectDB(); // 🔌 Connexion PostgreSQL
    server.listen(PORT, () => {
      const frontend = process.env.FRONTEND_URL && process.env.FRONTEND_URL !== ''
        ? process.env.FRONTEND_URL.replace(/\/$/, '')
        : `http://localhost:${PORT}`;
      console.log(`✅ Serveur démarré sur ${frontend}`);
    });
  } catch (err) {
    console.error('❌ Impossible de démarrer le serveur :', err.message);
    process.exit(1);
  }
};

startServer();
