const { GoogleGenAI } = require('@google/genai');

const MODEL = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
const ai = process.env.GEMINI_API_KEY ? new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY }) : null;

// dipakai kalau API key kosong atau Gemini error, supaya aplikasi tetap jalan
const FALLBACK_REPLY = 'Terima kasih sudah menghubungi CSinAja. Agen kami sedang offline dan akan segera membalas. Boleh ceritakan detail kendalanya?';
const FALLBACK_SUGGESTIONS = [
  'Terima kasih sudah menghubungi kami. Kami akan bantu tindak lanjuti kendala ini.',
  'Mohon maaf atas ketidaknyamanannya. Boleh kirimkan nomor pesanan dan detail kendalanya?',
  'Baik, kami cek dulu informasinya dan segera kabari kembali.',
];

function formatChat(messages) {
  return messages
    .slice(-10)
    .map((message) => `${message.role}: ${message.text}`)
    .join('\n');
}

// AI membalas customer saat semua agen offline
async function generateOfflineReply(messages) {
  if (!ai) return FALLBACK_REPLY;
  try {
    const response = await ai.models.generateContent({
      model: MODEL,
      contents: `Kamu adalah Asisten AI customer service CSinAja. Balas keluhan customer dengan ramah dan singkat (maksimal 3 kalimat) dalam bahasa Indonesia. Sampaikan bahwa agen sedang offline dan akan segera membalas. Jangan mengarang status pesanan.\n\nPercakapan:\n${formatChat(messages)}`,
    });
    return response.text?.trim() || FALLBACK_REPLY;
  } catch (error) {
    console.log('Gemini error:', error.message);
    return FALLBACK_REPLY;
  }
}

// AI memberi 3 saran balasan untuk agen
async function generateSmartReplies(messages) {
  if (!ai) return FALLBACK_SUGGESTIONS;
  try {
    const response = await ai.models.generateContent({
      model: MODEL,
      contents: `Buat tepat 3 saran balasan singkat dan sopan dalam bahasa Indonesia untuk agen customer service CSinAja, sesuai percakapan berikut. Jangan mengarang fakta. Kembalikan HANYA array JSON berisi 3 string.\n\nPercakapan:\n${formatChat(messages)}`,
      config: { responseMimeType: 'application/json' },
    });
    const suggestions = JSON.parse(response.text);
    if (Array.isArray(suggestions) && suggestions.length) return suggestions.slice(0, 3).map(String);
    return FALLBACK_SUGGESTIONS;
  } catch (error) {
    console.log('Gemini error:', error.message);
    return FALLBACK_SUGGESTIONS;
  }
}

module.exports = { generateOfflineReply, generateSmartReplies };
