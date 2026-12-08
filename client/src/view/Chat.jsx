import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { socket } from "../socket/socket";

export default function Chat() {
  const username = localStorage.getItem("username") || "Customer";
  const conversationId = localStorage.getItem("conversationId");
  const navigate = useNavigate();
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState("");
  const [presence, setPresence] = useState({ agent: false });
  const [typing, setTyping] = useState(false);
  const [readMessageId, setReadMessageId] = useState(null);
  const [error, setError] = useState("");
  const typingTimeout = useRef(null);
  const messageBox = useRef(null);

  useEffect(() => {
    function handleConnect() {
      socket.emit("conversation:join", { conversationId }, (result) => {
        if (!result?.ok) return setError(result?.error || "Tidak dapat membuka percakapan.");
        setMessages(result.messages);
        setPresence(result.presence);
        setReadMessageId(result.read?.["agent-1"] || null);
        const lastMessage = result.messages.at(-1);
        if (lastMessage) socket.emit("message:read", { conversationId, lastReadMessageId: lastMessage.id });
      });
    }
    function handleMessage(message) {
      setMessages((current) => [...current, message]);
      if (message.fromId !== localStorage.getItem("userId")) {
        socket.emit("message:read", { conversationId, lastReadMessageId: message.id });
      }
    }
    function handlePresence(update) { setPresence(update); }
    function handleTyping(update) { setTyping(update.typing && update.role === "agent"); }
    function handleConnectError(connectError) {
      if (connectError.message.includes("Sesi tidak valid")) {
        localStorage.clear();
        navigate("/login", { replace: true });
      } else setError(connectError.message);
    }
    function handleRead(update) {
      if (update.conversationId === conversationId && update.accountId !== localStorage.getItem("userId")) {
        setReadMessageId(update.lastReadMessageId);
      }
    }

    socket.auth = { token: localStorage.getItem("token") };
    socket.on("connect", handleConnect);
    socket.on("message:new", handleMessage);
    socket.on("presence:update", handlePresence);
    socket.on("typing:update", handleTyping);
    socket.on("message:read:update", handleRead);
    socket.on("connect_error", handleConnectError);
    socket.connect();

    return () => {
      clearTimeout(typingTimeout.current);
      socket.off("connect", handleConnect);
      socket.off("message:new", handleMessage);
      socket.off("presence:update", handlePresence);
      socket.off("typing:update", handleTyping);
      socket.off("message:read:update", handleRead);
      socket.off("connect_error", handleConnectError);
      socket.disconnect();
    };
  }, [conversationId, navigate]);

  useEffect(() => {
    messageBox.current?.scrollTo({ top: messageBox.current.scrollHeight, behavior: "smooth" });
  }, [messages, typing]);

  function handleDraftChange(event) {
    const text = event.target.value;
    setDraft(text);
    if (text.trim()) {
      socket.emit("typing:start", { conversationId });
      clearTimeout(typingTimeout.current);
      typingTimeout.current = setTimeout(() => socket.emit("typing:stop", { conversationId }), 900);
    } else {
      socket.emit("typing:stop", { conversationId });
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    const text = draft.trim();
    if (!text || !socket.connected) return;
    socket.emit("typing:stop", { conversationId });
    socket.emit("message:send", { conversationId, text }, (result) => {
      if (!result?.ok) setError(result?.error || "Pesan gagal dikirim.");
    });
    setDraft("");
  }

  return (
    <main className="max-w-5xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-[#082E68]">Customer Support</h1>
        <p className="text-[#64748B] mt-2">Sampaikan komplain Anda kepada tim CSinAja.</p>
      </div>
      <section className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm overflow-hidden">
        <header className="bg-[#082E68] px-6 py-4 flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-[#00B5A5] flex items-center justify-center text-white text-xl font-bold">CS</div>
          <div>
            <h2 className="text-white font-semibold">CSinAja Support</h2>
            <p className="mt-1 text-sm text-white/80" role="status">
              {presence.agent ? "Agen CS online" : "Menunggu agen CS"}
            </p>
          </div>
        </header>
        <div ref={messageBox} className="h-[450px] overflow-y-auto bg-slate-50 p-6 space-y-4">
          {messages.map((message) => {
            const own = message.fromId === localStorage.getItem("userId");
            return <div key={message.id} className={own ? "flex justify-end" : "flex justify-start"}>
              <div className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm break-words ${own ? "bg-[#00B5A5] text-[#082E68]" : "bg-white border border-[#E2E8F0] text-[#10233E]"}`}>
                <p className="mb-1 text-xs font-semibold">{own ? "You" : message.from}</p>
                <p>{message.text}</p>
                {own && <p className="text-right text-[10px] mt-1">{readMessageId === message.id ? "✓✓ Dibaca" : "✓ Terkirim"}</p>}
              </div>
            </div>;
          })}
          {typing && <p className="text-sm text-slate-500">Agen CS sedang mengetik...</p>}
        </div>
        {error && <p className="px-4 pt-3 text-sm text-red-600" role="alert">{error.message || error}</p>}
        <form onSubmit={handleSubmit} className="flex items-center gap-3 p-4 bg-white border-t border-[#E2E8F0]">
          <input type="text" value={draft} onChange={handleDraftChange} placeholder="Ketik pesan..." className="flex-1 min-w-0 px-4 py-3 rounded-xl border border-[#E2E8F0] text-sm outline-none focus:border-[#00B5A5]" />
          <button type="submit" disabled={!socket.connected || !draft.trim()} className="bg-[#00B5A5] text-[#082E68] px-6 py-3 rounded-xl font-semibold disabled:opacity-50">Kirim</button>
        </form>
      </section>
    </main>
  );
}
