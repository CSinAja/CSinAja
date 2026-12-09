import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { socket } from "../socket/socket";

export default function Admin() {
  const navigate = useNavigate();
  const [conversations, setConversations] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState("");
  const [presence, setPresence] = useState({ customer: false });
  const [typing, setTyping] = useState(false);
  const [readMessageId, setReadMessageId] = useState(null);
  const [error, setError] = useState("");
  const [smartReplies, setSmartReplies] = useState([]);
  const [smartReplyLoading, setSmartReplyLoading] = useState(false);
  const [smartReplyError, setSmartReplyError] = useState("");
  const selected = conversations.find((item) => item.id === selectedId);
  const typingTimeout = useRef(null);
  const messageBox = useRef(null);
  const smartReplyAbortRef = useRef(null);
  const selectedIdRef = useRef(selectedId);
  selectedIdRef.current = selectedId;
  const selectedCustomerIdRef = useRef(selected?.customerId);
  selectedCustomerIdRef.current = selected?.customerId;
  const joinConversationRef = useRef(() => {});

  function joinConversation(conversationId) {
    if (!conversationId || !socket.connected) return;
    socket.emit("conversation:join", { conversationId }, (result) => {
      if (!result?.ok) return setError(result?.error || "Tidak dapat membuka percakapan.");
      setMessages(result.messages);
      setPresence(result.presence);
      const customerId = conversations.find((item) => item.id === conversationId)?.customerId;
      setReadMessageId(result.read?.[customerId] || null);
      const lastMessage = result.messages.at(-1);
      if (lastMessage?.role === "customer") socket.emit("message:read", { conversationId, lastReadMessageId: lastMessage.id });
    });
  }
  joinConversationRef.current = joinConversation;

  useEffect(() => {
    function handleList(list) {
      setConversations(list);
      setSelectedId((current) => current || list[0]?.id || "");
    }
    function handleConversationUpdate(update) {
      setConversations((current) => {
        const exists = current.some((item) => item.id === update.id);
        const next = exists ? current.map((item) => item.id === update.id ? update : item) : [...current, update];
        return next.sort((a, b) => (b.lastMessage?.createdAt || "").localeCompare(a.lastMessage?.createdAt || ""));
      });
      setSelectedId((current) => current || update.id);
    }
    function handlePresence(update) {
      if (update.accountId) {
        setConversations((current) => current.map((item) => item.customerId === update.accountId ? { ...item, online: update.online } : item));
        if (update.accountId === selectedCustomerIdRef.current) {
          setPresence((current) => ({ ...current, customer: update.online }));
        }
      } else if (update.conversationId === selectedIdRef.current) setPresence(update);
    }
    function handleMessage(message) {
      if (message.conversationId !== selectedIdRef.current) return;
      setMessages((current) => [...current, message]);
      if (message.role === "customer") {
        smartReplyAbortRef.current?.abort();
        smartReplyAbortRef.current = null;
        setSmartReplyLoading(false);
        setSmartReplies([]);
        socket.emit("message:read", { conversationId: selectedIdRef.current, lastReadMessageId: message.id });
      }
    }
    function handleTyping(update) {
      if (update.conversationId === selectedIdRef.current) setTyping(update.typing && update.role === "customer");
    }
    function handleRead(update) {
      if (update.conversationId === selectedIdRef.current && update.accountId !== localStorage.getItem("userId")) setReadMessageId(update.lastReadMessageId);
    }
    function handleConnectError(connectError) {
      if (connectError.message.includes("Sesi tidak valid")) {
        localStorage.clear();
        navigate("/login", { replace: true });
      } else setError(connectError.message);
    }
    function handleConnect() { joinConversationRef.current(selectedIdRef.current); }

    socket.auth = { token: localStorage.getItem("token") };
    socket.on("conversation:list", handleList);
    socket.on("connect", handleConnect);
    socket.on("conversation:update", handleConversationUpdate);
    socket.on("presence:update", handlePresence);
    socket.on("message:new", handleMessage);
    socket.on("typing:update", handleTyping);
    socket.on("message:read:update", handleRead);
    socket.on("connect_error", handleConnectError);
    socket.connect();
    return () => {
      clearTimeout(typingTimeout.current);
      smartReplyAbortRef.current?.abort();
      smartReplyAbortRef.current = null;
      socket.off("conversation:list", handleList);
      socket.off("connect", handleConnect);
      socket.off("conversation:update", handleConversationUpdate);
      socket.off("presence:update", handlePresence);
      socket.off("message:new", handleMessage);
      socket.off("typing:update", handleTyping);
      socket.off("message:read:update", handleRead);
      socket.off("connect_error", handleConnectError);
      socket.disconnect();
    };
  }, [navigate]);

  useEffect(() => {
    smartReplyAbortRef.current?.abort();
    smartReplyAbortRef.current = null;
    setSmartReplyLoading(false);
    setMessages([]);
    setPresence({ customer: false });
    setTyping(false);
    setSmartReplies([]);
    setSmartReplyError("");
    joinConversationRef.current(selectedId);
  }, [selectedId]);

  useEffect(() => {
    messageBox.current?.scrollTo({ top: messageBox.current.scrollHeight, behavior: "smooth" });
  }, [messages, typing]);

  function handleDraftChange(event) {
    const text = event.target.value;
    setDraft(text);
    if (text.trim() && selectedId) {
      socket.emit("typing:start", { conversationId: selectedId });
      clearTimeout(typingTimeout.current);
      typingTimeout.current = setTimeout(() => socket.emit("typing:stop", { conversationId: selectedId }), 900);
    } else if (selectedId) socket.emit("typing:stop", { conversationId: selectedId });
  }

  function handleSubmit(event) {
    event.preventDefault();
    const text = draft.trim();
    if (!text || !selectedId || !socket.connected) return;
    socket.emit("typing:stop", { conversationId: selectedId });
    socket.emit("message:send", { conversationId: selectedId, text }, (result) => {
      if (!result?.ok) setError(result?.error || "Pesan gagal dikirim.");
    });
    setDraft("");
  }

  async function handleGetSmartReplies() {
    if (!selectedId || smartReplyLoading) return;
    setSmartReplyLoading(true);
    setSmartReplyError("");
    setSmartReplies([]);
    const controller = new AbortController();
    smartReplyAbortRef.current = controller;
    try {
      const response = await fetch(
        `http://localhost:3000/api/conversations/${encodeURIComponent(selectedId)}/smart-replies`,
        {
          method: "POST",
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
          signal: controller.signal,
        },
      );
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Saran balasan belum tersedia.");
      if (smartReplyAbortRef.current === controller) setSmartReplies(result.suggestions || []);
    } catch (requestError) {
      if (requestError.name !== "AbortError" && smartReplyAbortRef.current === controller) {
        setSmartReplyError(requestError.message || "Saran balasan belum tersedia.");
      }
    } finally {
      if (smartReplyAbortRef.current === controller) {
        smartReplyAbortRef.current = null;
        setSmartReplyLoading(false);
      }
    }
  }

  return (
    <main className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-[#082E68]">Customer Conversations</h1>
        <p className="text-[#64748B] mt-2">Pilih percakapan dan balas customer secara langsung.</p>
      </div>
      <section className="grid grid-cols-1 lg:grid-cols-[320px_1fr] bg-white border border-[#E2E8F0] rounded-2xl shadow-sm overflow-hidden min-h-[570px]">
        <aside className="border-r border-[#E2E8F0]">
          <div className="p-5 border-b border-[#E2E8F0]"><h2 className="text-xl font-bold text-[#082E68]">Inbox ({conversations.length})</h2></div>
          <div className="max-h-[570px] overflow-y-auto">
            {conversations.map((conversation) => <button key={conversation.id} onClick={() => setSelectedId(conversation.id)} className={`w-full text-left p-4 border-b border-[#E2E8F0] ${selectedId === conversation.id ? "bg-[#EAF7FC] border-l-4 border-l-[#00B5A5]" : "hover:bg-slate-50"}`}>
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-[#082E68]">{conversation.username}</span>
                <span className={`w-2 h-2 rounded-full ${conversation.online ? "bg-green-500" : "bg-slate-300"}`} />
              </div>
              <p className="text-xs text-[#64748B] truncate mt-1">{conversation.lastMessage?.text || "Belum ada pesan"}</p>
              {conversation.unread > 0 && <span className="inline-flex mt-2 rounded-full bg-[#082E68] text-white text-xs px-2 py-0.5">{conversation.unread} baru</span>}
            </button>)}
            {!conversations.length && <p className="p-5 text-sm text-slate-500">Belum ada percakapan customer.</p>}
          </div>
        </aside>
        <div className="flex flex-col min-w-0">
          <header className="bg-[#082E68] px-6 py-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-[#00B5A5] flex items-center justify-center text-[#082E68] text-xl font-bold">{selected?.username?.[0]?.toUpperCase() || "?"}</div>
            <div><h2 className="text-white font-semibold">{selected?.username || "Pilih percakapan"}</h2><p className="mt-1 text-sm text-white/80">{presence.customer ? "Customer online" : "Customer offline"}</p></div>
          </header>
          <div ref={messageBox} className="flex-1 min-h-[400px] max-h-[500px] overflow-y-auto bg-slate-50 p-6 space-y-4">
            {messages.map((message) => {
              const own = message.fromId === localStorage.getItem("userId");
              return <div key={message.id} className={own ? "flex justify-end" : "flex justify-start"}><div className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm break-words ${own ? "bg-[#00B5A5] text-[#082E68]" : "bg-white border border-[#E2E8F0] text-[#10233E]"}`}><p className="mb-1 text-xs font-semibold">{own ? "You" : message.from}</p><p>{message.text}</p>{own && <p className="text-right text-[10px] mt-1">{readMessageId === message.id ? "✓✓ Dibaca" : "✓ Terkirim"}</p>}</div></div>;
            })}
            {typing && <p className="text-sm text-slate-500">Customer sedang mengetik...</p>}
          </div>
          <div className="px-4 pt-3 bg-white border-t border-[#E2E8F0]">
            <button type="button" onClick={handleGetSmartReplies} disabled={!selectedId || smartReplyLoading} className="text-sm font-semibold text-[#087E78] hover:text-[#065F59] disabled:opacity-50">
              {smartReplyLoading ? "Menyiapkan saran..." : "✨ Saran Balasan AI"}
            </button>
            {smartReplyError && <p className="mt-2 text-xs text-red-600" role="alert">{smartReplyError}</p>}
            {smartReplies.length > 0 && <div className="flex flex-wrap gap-2 mt-2 pb-3">
              {smartReplies.map((suggestion, index) => <button key={`${index}-${suggestion}`} type="button" onClick={() => setDraft(suggestion)} className="max-w-full rounded-full border border-[#B7E4DF] bg-[#F0FBF9] px-3 py-2 text-left text-xs text-[#174A4A] hover:bg-[#E0F5F2]">
                {suggestion}
              </button>)}
            </div>}
          </div>
          {error && <p className="px-4 pt-3 text-sm text-red-600" role="alert">{error.message || error}</p>}
          <form onSubmit={handleSubmit} className="flex items-center gap-3 p-4 bg-white border-t border-[#E2E8F0]"><input type="text" value={draft} onChange={handleDraftChange} disabled={!selectedId} placeholder="Balas customer..." className="flex-1 min-w-0 px-4 py-3 rounded-xl border border-[#E2E8F0] text-sm outline-none focus:border-[#00B5A5] disabled:bg-slate-100" /><button type="submit" disabled={!selectedId || !draft.trim()} className="bg-[#00B5A5] text-[#082E68] px-6 py-3 rounded-xl font-semibold disabled:opacity-50">Kirim</button></form>
        </div>
      </section>
    </main>
  );
}
