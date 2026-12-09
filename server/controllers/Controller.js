const { randomUUID } = require('node:crypto');
const { users, sessions, conversations, toPublicUser } = require('../helpers/store');
const { generateSmartReplies } = require('../helpers/gemini');

class Controller {
  static login(req, res) {
    const { username, password } = req.body;
    const user = users.find((item) => item.username === username?.trim() && item.password === password);
    if (!user) return res.status(401).json({ error: 'Username atau password salah.' });

    const token = randomUUID();
    sessions.set(token, user);

    res.json({
      token,
      user: toPublicUser(user),
      conversationId: user.role === 'customer' ? `complaint:${user.id}` : null,
    });
  }

  static logout(req, res) {
    sessions.delete(req.token);
    res.json({ message: 'Logout berhasil' });
  }

  // Fitur AI: saran balasan untuk agen
  static async smartReplies(req, res) {
    if (req.user.role !== 'agent') return res.status(403).json({ error: 'Hanya agen yang dapat meminta saran balasan.' });

    const conversation = conversations.get(req.params.conversationId);
    if (!conversation) return res.status(404).json({ error: 'Percakapan tidak ditemukan.' });

    const suggestions = await generateSmartReplies(conversation.messages);
    res.json({ suggestions });
  }
}

module.exports = Controller;
