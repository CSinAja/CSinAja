const authSocket = require('../middlewares/authSocket');
const registerPresenceHandlers = require('./presenceHandler');
const registerRoomHandler = require('./roomHandler');
const registerMessageHandlers = require('./messageHandler');
const registerTypingHandlers = require('./typingHandler');

function initSocket(io) {
  authSocket(io);

  io.on('connection', (socket) => {
    const account = socket.data.account;
    registerPresenceHandlers(io, socket, account);
    registerRoomHandler(socket, account);
    registerMessageHandlers(io, socket, account);
    registerTypingHandlers(socket, account);
  });

  return io;
}

module.exports = initSocket;
