const { sessions } = require('../store/memoryStore');

function authSocket(io) {
  io.use((socket, next) => {
    const account = sessions.get(socket.handshake.auth?.token);
    if (!account) return next(new Error('Sesi tidak valid. Silakan login kembali.'));
    socket.data.account = account;
    return next();
  });
}

module.exports = authSocket;
