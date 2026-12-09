import { useState } from "react"
import useChat from "../stores/useChat"

function formatTime(date) {
    return date ? new Date(date).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }) : ""
}

// Daftar chat customer (halaman admin)
export default function ConversationList() {
    const { conversations, selectedId, onlineIds, selectConversation } = useChat((state) => state)
    const [search, setSearch] = useState("")

    const filtered = conversations.filter((item) => item.username.toLowerCase().includes(search.toLowerCase()))

    return (
        <aside className="flex flex-col min-h-0 max-h-56 lg:max-h-none border-b lg:border-b-0 lg:border-r border-slate-100 bg-white">
            <div className="shrink-0 p-4 border-b border-slate-100">
                <div className="relative">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                        <path fillRule="evenodd" d="M9 3.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11ZM2 9a7 7 0 1 1 12.452 4.391l3.328 3.329a.75.75 0 1 1-1.06 1.06l-3.329-3.328A7 7 0 0 1 2 9Z" clipRule="evenodd" />
                    </svg>
                    <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari customer..."
                        className="w-full rounded-xl bg-slate-100 pl-10 pr-3 py-2.5 text-sm outline-none border border-transparent focus:bg-white focus:border-teal transition" />
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-2 space-y-0.5">
                {filtered.map((conversation) => {
                    const isActive = conversation.id === selectedId
                    const isOnline = onlineIds.includes(conversation.customerId)
                    return (
                        <button key={conversation.id} onClick={() => selectConversation(conversation.id)}
                            className={`relative w-full flex items-center gap-3 rounded-xl px-3 py-3 text-left transition ${isActive ? "bg-teal/10" : "hover:bg-slate-50"}`}>
                            {isActive && <span className="absolute left-0 top-3 bottom-3 w-1 rounded-r-full bg-teal" />}
                            <div className="relative shrink-0">
                                <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold ${isActive ? "bg-navy text-white" : "bg-slate-100 text-navy"}`}>
                                    {conversation.username[0].toUpperCase()}
                                </div>
                                <span className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full ring-2 ring-white ${isOnline ? "bg-green-500" : "bg-slate-300"}`} />
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between gap-2">
                                    <p className="font-semibold text-sm text-navy">{conversation.username}</p>
                                    <span className="text-[10px] text-slate-400">{formatTime(conversation.lastMessage?.createdAt)}</span>
                                </div>
                                <div className="flex items-center justify-between gap-2">
                                    <p className={`text-xs truncate ${conversation.unread > 0 ? "text-slate-700 font-medium" : "text-slate-400"}`}>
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
