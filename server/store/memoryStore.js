const demoAccounts = require('../config/demoAccounts');

// All changing server state lives in these Maps in this Node.js process.
const sessions = new Map();
const conversations = new Map();
const messages = new Map();
const readReceipts = new Map();
const userSockets = new Map();
const typingTimers = new Map();

const ADMIN_ROOM = 'agents';

function conversationIdFor(customerId) {
  return `complaint:${customerId}`;
}

function getConversation(conversationId) {
  const customerId = conversationId?.startsWith('complaint:')
    ? conversationId.slice('complaint:'.length)
    : null;
  const customer = demoAccounts.find((account) => account.id === customerId && account.role === 'customer');
  if (!customer) return null;

  if (!conversations.has(conversationId)) {
    conversations.set(conversationId, {
      id: conversationId,
      customerId,
      username: customer.username,
    });
    messages.set(conversationId, []);
    readReceipts.set(conversationId, new Map());
  }
  return conversations.get(conversationId);
}

function createCustomerConversation(account) {
  if (account.role !== 'customer') return null;
  return getConversation(conversationIdFor(account.id));
}

function getMessages(conversationId) {
  return messages.get(conversationId) || [];
}

function addMessage(conversationId, message) {
  const conversationMessages = getMessages(conversationId);
  conversationMessages.push(message);
  messages.set(conversationId, conversationMessages);
}

function getReadReceipts(conversationId) {
  return readReceipts.get(conversationId) || new Map();
}

function setReadReceipt(conversationId, accountId, messageId) {
  const receipts = getReadReceipts(conversationId);
  receipts.set(accountId, messageId);
  readReceipts.set(conversationId, receipts);
}

function isOnline(accountId) {
  return (userSockets.get(accountId)?.size || 0) > 0;
}

function addUserSocket(accountId, socketId) {
  const sockets = userSockets.get(accountId) || new Set();
  const firstConnection = sockets.size === 0;
  sockets.add(socketId);
  userSockets.set(accountId, sockets);
  return firstConnection;
}

function removeUserSocket(accountId, socketId) {
  const sockets = userSockets.get(accountId);
  sockets?.delete(socketId);
  if (sockets?.size === 0) {
    userSockets.delete(accountId);
    return true;
  }
  return false;
}

function canAccessConversation(account, conversation) {
  return account.role === 'agent' || account.id === conversation.customerId;
}

function conversationSummary(conversation) {
  const conversationMessages = getMessages(conversation.id);
  const lastMessage = conversationMessages.at(-1) || null;
  const lastRead = getReadReceipts(conversation.id).get('agent-1') || null;
  const readIndex = conversationMessages.findIndex((message) => message.id === lastRead);
  const unread = conversationMessages.slice(readIndex + 1).filter(
    (message) => message.fromId === conversation.customerId,
  ).length;

  return {
    id: conversation.id,
    customerId: conversation.customerId,
    username: conversation.username,
    online: isOnline(conversation.customerId),
    lastMessage,
    unread,
  };
}

function getConversationSummaries() {
  return [...conversations.values()].map(conversationSummary);
}

function removeSession(token) {
  sessions.delete(token);
}

function getPublicUser(account) {
  return { id: account.id, username: account.username, role: account.role };
}

module.exports = {
  ADMIN_ROOM,
  sessions,
  conversations,
  messages,
  readReceipts,
  userSockets,
  typingTimers,
  conversationIdFor,
  getConversation,
  createCustomerConversation,
  getMessages,
  addMessage,
  getReadReceipts,
  setReadReceipt,
  isOnline,
  addUserSocket,
  removeUserSocket,
  canAccessConversation,
  conversationSummary,
  getConversationSummaries,
  removeSession,
  getPublicUser,
};
