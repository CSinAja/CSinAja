import { useContext, useEffect, useRef } from "react"
import useChat from "../stores/useChat"
import { authContext } from "../contexts/initialContext"

function formatTime(date) {
    return new Date(date).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })
}

function SparkleIcon({ className }) {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className}>
            <path d="M15.98 1.804a1 1 0 0 0-1.96 0l-.24 1.192a1 1 0 0 1-.784.785l-1.192.238a1 1 0 0 0 0 1.962l1.192.238a1 1 0 0 1 .785.785l.238 1.192a1 1 0 0 0 1.962 0l.238-1.192a1 1 0 0 1 .785-.785l1.192-.238a1 1 0 0 0 0-1.962l-1.192-.238a1 1 0 0 1-.785-.785l-.238-1.192ZM6.949 5.684a1 1 0 0 0-1.898 0l-.683 2.051a1 1 0 0 1-.633.633l-2.051.683a1 1 0 0 0 0 1.898l2.051.684a1 1 0 0 1 .633.632l.683 2.051a1 1 0 0 0 1.898 0l.683-2.051a1 1 0 0 1 .633-.633l2.051-.683a1 1 0 0 0 0-1.898l-2.051-.683a1 1 0 0 1-.633-.633L6.95 5.684Z" />
        </svg>
    )
}

// Kotak chat: header + daftar pesan + form kirim
// Dipakai di halaman Chat (customer) dan Admin (agen)
export default function ChatBox({ title, initial, online, status, typingLabel, placeholder, emptyState, withSmartReplies }) {
    const { user } = useContext(authContext)
    const {
        messages, typing, readMessageId, draft, error,
        smartReplies, smartReplyLoading,
        setDraft, sendMessage, fetchSmartReplies
    } = useChat((state) => state)
    const messageBox = useRef(null)

    // pesan sampai index ini sudah dibaca lawan bicara
    const readIndex = messages.findIndex((message) => message.id === readMessageId)

    // auto scroll ke pesan terbaru
    useEffect(() => {
        messageBox.current?.scrollTo({ top: messageBox.current.scrollHeight, behavior: "smooth" })
    }, [messages, typing])

    function handleSubmit(e) {
        e.preventDefault()
        sendMessage()
    }

    return (
        <div className="h-full flex flex-col min-h-0 bg-white">
            {/* Header */}
            <header className="shrink-0 flex items-center justify-between gap-3 px-5 h-16 border-b border-slate-100">
                <div className="flex items-center gap-3 min-w-0">
                    <div className="relative shrink-0">
                        <div className="w-10 h-10 rounded-xl bg-navy text-white flex items-center justify-center text-sm font-bold">{initial}</div>
                        <span className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full ring-2 ring-white ${online ? "bg-green-500" : "bg-slate-300"}`} />
                    </div>
                    <div className="min-w-0 leading-tight">
                        <h2 className="font-bold text-navy truncate">{title}</h2>
                        <p className={`text-xs truncate ${online ? "text-green-600" : "text-slate-400"}`}>{status}</p>
                    </div>
                </div>
                <span className="hidden sm:flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-[11px] font-semibold text-slate-500">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" /> Live
                </span>
            </header>

            {/* Daftar pesan */}
            <div ref={messageBox} className="chat-pattern flex-1 min-h-0 overflow-y-auto px-4 md:px-6 py-5 space-y-3">
                {messages.length === 0 && emptyState}

                {messages.map((message, index) => {
                    const isOwn = message.fromId === user.id
                    const isBot = message.role === "bot"

                    let bubbleClass = "bg-white text-slate-700 border border-slate-200 rounded-bl-sm"
                    if (isOwn) bubbleClass = "bg-gradient-to-br from-teal to-teal-dark text-white rounded-br-sm"
                    if (isBot) bubbleClass = "bg-violet-50 text-slate-700 border border-violet-200 rounded-bl-sm"

                    return (
                        <div key={message.id} className={`flex items-end gap-2 ${isOwn ? "justify-end" : "justify-start"}`}>
                            {!isOwn && (
                                <div className={`shrink-0 w-7 h-7 rounded-lg flex items-center justify-center text-[11px] font-bold text-white ${isBot ? "bg-gradient-to-br from-violet-500 to-fuchsia-500" : "bg-navy"}`}>
                                    {isBot ? <SparkleIcon className="w-3.5 h-3.5" /> : message.from[0].toUpperCase()}
                                </div>
                            )}
                            <div className={`max-w-[78%] md:max-w-[62%] rounded-2xl px-3.5 py-2 text-sm shadow-sm ${bubbleClass}`}>
                                {!isOwn && (
                                    <p className={`text-[11px] font-bold mb-0.5 ${isBot ? "text-violet-600" : "text-navy"}`}>
                                        {message.from}
                                        {isBot && <span className="ml-1.5 rounded bg-violet-200/70 px-1 py-px text-[9px] tracking-wide">AI</span>}
                                    </p>
                                )}
                                <p className="whitespace-pre-wrap break-words leading-relaxed">{message.text}</p>
                                <p className={`text-[10px] mt-0.5 text-right ${isOwn ? "text-white/75" : "text-slate-400"}`}>
                                    {formatTime(message.createdAt)}
                                    {isOwn && (index <= readIndex ? " · Dibaca" : " · Terkirim")}
                                </p>
                            </div>
                        </div>
                    )
                })}

                {typing && (
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                        <div className="flex gap-1 bg-white border border-slate-200 rounded-2xl rounded-bl-sm px-3 py-2.5 shadow-sm">
                            <span className="w-1.5 h-1.5 rounded-full bg-teal animate-bounce" />
                            <span className="w-1.5 h-1.5 rounded-full bg-teal animate-bounce [animation-delay:150ms]" />
                            <span className="w-1.5 h-1.5 rounded-full bg-teal animate-bounce [animation-delay:300ms]" />
                        </div>
                        {typingLabel}
                    </div>
                )}
            </div>

            {/* Form kirim */}
            <div className="shrink-0 border-t border-slate-100 px-4 md:px-5 py-3 space-y-2.5">
                {withSmartReplies && (
                    <div className="flex flex-wrap items-center gap-1.5">
                        <button type="button" onClick={fetchSmartReplies} disabled={smartReplyLoading}
                            className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500 px-3 py-1.5 text-xs font-semibold text-white shadow-sm shadow-violet-300 hover:shadow-md disabled:opacity-60 transition">
                            <SparkleIcon className={`w-3.5 h-3.5 ${smartReplyLoading ? "animate-spin" : ""}`} />
                            {smartReplyLoading ? "Menyiapkan saran..." : "Saran Balasan AI"}
                        </button>
                        {smartReplies.map((suggestion, index) => (
                            <button key={index} type="button" onClick={() => setDraft(suggestion)} title="Pakai saran ini"
                                className="max-w-full rounded-full border border-violet-200 bg-violet-50 px-3 py-1.5 text-left text-xs text-violet-800 hover:bg-violet-100 transition">
                                {suggestion}
                            </button>
                        ))}
                    </div>
                )}

                {error && <p className="text-xs text-red-600 bg-red-50 rounded-lg px-3 py-2">{error}</p>}

                <form onSubmit={handleSubmit}
                    className="flex items-center gap-2 rounded-xl bg-slate-100 p-1.5 pl-4 border border-transparent focus-within:bg-white focus-within:border-teal focus-within:ring-4 focus-within:ring-teal/15 transition">
                    <input type="text" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={placeholder}
                        className="flex-1 min-w-0 bg-transparent py-2 text-sm outline-none" />
                    <button type="submit" disabled={!draft.trim()} title="Kirim"
                        className="shrink-0 h-9 px-4 rounded-lg bg-navy text-white text-sm font-semibold flex items-center gap-2 hover:bg-navy-light disabled:opacity-40 transition">
                        Kirim
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                            <path d="M3.105 2.288a.75.75 0 0 0-.826.95l1.414 4.926A1.5 1.5 0 0 0 5.135 9.25h6.115a.75.75 0 0 1 0 1.5H5.135a1.5 1.5 0 0 0-1.442 1.086l-1.414 4.926a.75.75 0 0 0 .826.95 28.897 28.897 0 0 0 15.293-7.155.75.75 0 0 0 0-1.114A28.897 28.897 0 0 0 3.105 2.288Z" />
                        </svg>
                    </button>
                </form>
            </div>
        </div>
    )
}
