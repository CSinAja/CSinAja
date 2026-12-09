const { Router } = require('express');
const authHttp = require('../middlewares/authHttp');
const { getConversation, getMessages } = require('../store/memoryStore');
const { generateSmartReplies } = require('../services/geminiService');

const router = Router();

router.post('/:conversationId/smart-replies', authHttp, async (req, res) => {
  if (req.account.role !== 'agent') {
    return res.status(403).json({ error: 'Hanya admin yang dapat meminta saran balasan.' });
  }

  const conversation = getConversation(req.params.conversationId);
  if (!conversation) return res.status(404).json({ error: 'Percakapan tidak ditemukan.' });

  try {
    const suggestions = await generateSmartReplies(getMessages(conversation.id));
    return res.json({ suggestions });
  } catch (error) {
    console.warn('Smart reply route failed safely.');
    return res.status(503).json({ error: 'Saran balasan belum tersedia.' });
  }
});

module.exports = router;
