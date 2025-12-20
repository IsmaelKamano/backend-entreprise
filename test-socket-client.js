const { io } = require('socket.io-client');

const SOCKET_URL = process.env.SOCKET_URL || 'https://backend-entreprise.onrender.com';
const userId = process.argv[2] || '1';

console.log('Connecting to', SOCKET_URL);

const socket = io(SOCKET_URL, {
  transports: ['websocket', 'polling'],
  reconnectionAttempts: 3,
  timeout: 10000,
});

socket.on('connect', () => {
  console.log('connected, socket id =', socket.id);
  console.log('emitting join with userId =', userId);
  socket.emit('join', userId);
  setTimeout(() => {
    console.log('disconnecting');
    socket.disconnect();
    process.exit(0);
  }, 3000);
});

socket.on('connect_error', (err) => {
  console.error('connect_error', err && err.message ? err.message : err);
  process.exit(1);
});

socket.on('disconnect', (reason) => {
  console.log('disconnected:', reason);
});
