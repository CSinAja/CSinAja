import { useState } from "react"
import useChat from "../stores/useChat"

function formatTime(date) {
    return date ? new Date(date).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }) : ""
}

// Sidebar daftar chat customer (halaman admin)
export default function ConversationList() {
    const { conversations, selectedId, onlineIds, selectConversation } = useChat((state) => state)
    const [search, setSearch] = useState("")

    const filtered = conversations.filter((item) => item.username.toLowerCase().includes(search.toLowerCase()))
    const onlineCount = conversations.filter((item) => onlineIds.includes(item.customerId)).length

    return (
        <aside className="flex flex-col min-h-0 max-h-60 lg:max-h-none border-b lg:border-b-0 lg:border-r border-slate-100 bg-white">
            <div className="shrink-0 px-5 pt-5 pb-3 space-y-3">
                <div className="flex items-center justify-between">
                    <h2 className="text-lg font-extrabold text-navy">Inbox</h2>
                    <span className="rounded-full bg-green-50 px-2.5 py-1 text-[11px] font-semibold text-green-700">
                        {onlineCount} online
                    </span>
                </div>
                <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari customer..."
                    className="w-full rounded-xl bg-slate-100 px-3.5 py-2.5 text-sm outline-none border border-transparent focus:bg-white focus:border-teal transition" />
            </div>

            <div className="flex-1 overflow-y-auto px-3 pb-3 space-y-1">
                {filtered.map((conversation) => {
                    const isActive = conversation.id === selectedId
                    const isOnline = onlineIds.includes(conversation.customerId)
                    return (
                        <button key={conversation.id} onClick={() => selectConversation(conversation.id)}
                            className={`w-full flex items-center gap-3 rounded-xl px-3 py-3 text-left transition ${isActive ? "bg-navy text-white shadow-md shadow-navy/20" : "hover:bg-slate-50"}`}>
                            <div className="relative shrink-0">
                                <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold ${isActive ? "bg-white/15" : "bg-mint text-navy"}`}>
                                    {conversation.username[0].toUpperCase()}
                                </div>
                                <span className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full ring-2 ${isActive ? "ring-navy" : "ring-white"} ${isOnline ? "bg-green-500" : "bg-slate-300"}`} />
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between gap-2">
                                    <p className={`font-semibold text-sm ${isActive ? "" : "text-navy"}`}>{conversation.username}</p>
                                    <span className={`text-[10px] ${isActive ? "text-white/60" : "text-slate-400"}`}>{formatTime(conversation.lastMessage?.createdAt)}</span>
                                </div>
                                <div className="flex items-center justify-between gap-2">
                                    <p className={`text-xs truncate ${isActive ? "text-white/70" : "text-slate-500"}`}>
                                        {conversation.lastMessage?.text || "Belum ada pesan"}
                                    </p>
                                    {conversation.unread > 0 && (
                                        <span className="shrink-0 rounded-full bg-teal text-white text-[10px] font-bold min-w-5 h-5 px-1.5 flex items-center justify-center">
                                            {conversation.unread}
                                        </span>
                                    )}
                                </div>
                            </div>
                        </button>
                    )
                })}
                {filtered.length === 0 && <p className="px-3 py-6 text-center text-xs text-slate-400">Tidak ada percakapan.</p>}
            </div>
        </aside>
    )
}
