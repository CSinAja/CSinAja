const { sessions } = require('../helpers/store');

// cek header -> Authorization: Bearer <token>
function authentication(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  const user = sessions.get(token);
  if (!user) return res.status(401).json({ error: 'Sesi tidak valid. Silakan login kembali.' });

  req.user = user;
  req.token = token;
  next();
}

module.exports = authentication;
