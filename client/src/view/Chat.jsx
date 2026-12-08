import Navbar from "../components/Navbar";
import { useEffect, useState } from "react";
import { socket } from "../socket/socket";

export default function Chat() {
  const [username] = useState(
    () => localStorage.getItem("username") || "Guest",
  );
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState("");
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    function handleConnect() {
      setConnected(true);
    }

    function handleDisconnect() {
      setConnected(false);
    }

    function handleMessage(message) {
      setMessages(current => [...current, message]);
    }

    socket.auth = { username };
    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);
    socket.on("message:update", handleMessage);
    socket.connect();

    return () => {
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      socket.off("message:update", handleMessage);
      socket.disconnect();
    };
  }, [username]);

  function handleSubmit(event) {
    event.preventDefault();
    const message = draft.trim();

    if (!message || !socket.connected) return;

    socket.emit("message:new", message);
    setDraft("");
  }

  return (
    <div className="min-h-screen bg-[#EAF7FC]">
      <Navbar></Navbar>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 py-8">
        {/* Page Heading */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-[#082E68]">
            Customer Support
          </h1>

          <p className="text-[#64748B] mt-2">We're here to help. Let's talk!</p>
        </div>

        {/* Chat Container */}
        <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm overflow-hidden">
          {/* Chat Header */}
          <div className="bg-[#082E68] px-6 py-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-[#00B5A5] flex items-center justify-center text-white text-xl font-bold">
              CS
            </div>

            <div>
              <h2 className="text-white font-semibold">CSinAja Support</h2>

              <p className="mt-1 text-sm text-white/80" role="status">
                {connected ? "Connected to chat" : "Chat server disconnected"}
              </p>
            </div>
          </div>

          {/* Chat Messages */}
          <div className="h-[450px] overflow-y-auto bg-slate-50 p-6 space-y-6">
            {messages.map(({ from, message }, index) => {
              const ownMessage = from === username;

              return (
                <div
                  key={index}
                  className={
                    ownMessage ? "flex justify-end" : "flex justify-start"
                  }
                >
                  <div
                    className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm break-words ${
                      ownMessage
                        ? "bg-[#00B5A5] text-[#082E68]"
                        : "bg-white border border-[#E2E8F0] text-[#10233E]"
                    }`}
                  >
                    <p className="mb-1 text-xs font-semibold">
                      {ownMessage ? "You" : from}
                    </p>
                    <p>{message}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Message Input */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-3 p-4 bg-white border-t border-[#E2E8F0]"
          >
            <input
              type="text"
              name="message"
              value={draft}
              onChange={event => setDraft(event.target.value)}
              placeholder="Type your message..."
              className="flex-1 min-w-0 px-4 py-3 rounded-xl border border-[#E2E8F0] text-sm text-[#10233E] outline-none focus:border-[#00B5A5]"
            />

            <button
              type="submit"
              disabled={!connected || !draft.trim()}
              className="bg-[#00B5A5] hover:bg-[#009F91] text-[#082E68] px-6 py-3 rounded-xl font-semibold transition-colors disabled:opacity-50"
            >
              Send →
            </button>
          </form>
        </div>

        {/* Footer */}
        <p className="text-center text-xs text-[#64748B] mt-6">
          ⚡ Powered by CSinAja — Real-time communication
        </p>
      </main>
    </div>
  );
}
