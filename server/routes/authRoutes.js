const { Router } = require('express');
const { randomUUID } = require('node:crypto');
const demoAccounts = require('../config/demoAccounts');
const authHttp = require('../middlewares/authHttp');
const {
  sessions,
  createCustomerConversation,
  conversationIdFor,
  removeSession,
  getPublicUser,
} = require('../store/memoryStore');

const router = Router();

router.get('/', (req, res) => {
  res.send('CSinAja chat server is running');
});

router.post('/login', (req, res) => {
  const { username, password } = req.body || {};
  const account = demoAccounts.find(
    (item) => item.username === username?.trim() && item.password === password,
  );
  if (!account) return res.status(401).json({ error: 'Username atau password salah.' });

  const token = randomUUID();
  sessions.set(token, account);
  createCustomerConversation(account);

  return res.json({
    token,
    user: getPublicUser(account),
    conversationId: account.role === 'customer' ? conversationIdFor(account.id) : null,
  });
});

router.get('/session', authHttp, (req, res) => {
  res.json({ user: req.user });
});

router.post('/logout', (req, res) => {
  removeSession(req.body?.token);
  return res.json({ ok: true });
});

module.exports = router;
