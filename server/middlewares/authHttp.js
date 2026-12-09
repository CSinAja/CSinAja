const { sessions, getPublicUser } = require('../store/memoryStore');

function tokenFromRequest(req) {
  const authorization = req.get('authorization');
  if (authorization?.startsWith('Bearer ')) return authorization.slice('Bearer '.length);
  return req.body?.token;
}

function authHttp(req, res, next) {
  const account = sessions.get(tokenFromRequest(req));
  if (!account) return res.status(401).json({ error: 'Sesi tidak valid. Silakan login kembali.' });
  req.account = account;
  req.user = getPublicUser(account);
  return next();
}

module.exports = authHttp;
