import { useContext, useEffect } from "react"
import { authContext } from "../contexts/initialContext"
import useChat from "../stores/useChat"
import ConversationList from "../components/ConversationList"
import ChatBox from "../components/ChatBox"

// Halaman agen CS
export default function Admin() {
    const { user, logout } = useContext(authContext)
    const { conversations, selectedId, onlineIds, messages, connectSocket, disconnectSocket, joinConversation } = useChat((state) => state)
    const selected = conversations.find((item) => item.id === selectedId)
    const isOnline = onlineIds.includes(selected?.customerId)

    const onlineCount = conversations.filter((item) => onlineIds.includes(item.customerId)).length
    const unreadCount = conversations.reduce((total, item) => total + item.unread, 0)

    useEffect(() => {
        connectSocket(user.token, logout) // sesi tidak valid -> logout
        return () => disconnectSocket()
    }, [])

    // saat pindah percakapan -> join room yang dipilih
    useEffect(() => {
        joinConversation(selectedId)
    }, [selectedId])

    const stats = [
        { label: "Percakapan", value: conversations.length },
        { label: "Online", value: onlineCount },
        { label: "Belum dibaca", value: unreadCount },
    ]

    return (
        <div className="h-full flex flex-col gap-4">
            {/* Judul halaman */}
            <div className="shrink-0 flex flex-wrap items-end justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-extrabold text-navy tracking-tight">Inbox</h1>
                    <p className="text-sm text-slate-500">Halo {user.username}, balas customer secara realtime.</p>
                </div>
                <div className="flex gap-2">
                    {stats.map((stat) => (
                        <div key={stat.label} className="rounded-xl bg-white border border-slate-200 px-4 py-2 shadow-sm">
                            <p className="text-lg font-extrabold text-navy leading-none">{stat.value}</p>
                            <p className="mt-1 text-[11px] text-slate-500">{stat.label}</p>
                        </div>
                    ))}
                </div>
            </div>

            <section className="flex-1 min-h-0 grid grid-rows-[auto_1fr] lg:grid-rows-1 lg:grid-cols-[300px_1fr] xl:grid-cols-[300px_1fr_260px] rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
                <ConversationList />

                <div className="min-h-0 min-w-0">
                    {selected ? (
                        <ChatBox
                            title={selected.username}
                            initial={selected.username[0].toUpperCase()}
                            online={isOnline}
                            status={isOnline ? "Online" : "Offline"}
                            typingLabel={`${selected.username} sedang mengetik...`}
                            placeholder={`Balas ${selected.username}...`}
                            emptyState={<p className="text-center text-sm text-slate-400 mt-10">Belum ada pesan dari {selected.username}.</p>}
                            withSmartReplies
                        />
                    ) : (
                        <div className="chat-pattern h-full flex flex-col items-center justify-center text-center p-8">
                            <h2 className="text-lg font-bold text-navy">Belum ada percakapan</h2>
                            <p className="text-sm text-slate-500 mt-1">Chat dari customer akan muncul di sini secara realtime.</p>
                        </div>
                    )}
                </div>

                {/* Detail customer (layar lebar) */}
                {selected && (
                    <aside className="hidden xl:flex flex-col border-l border-slate-100 p-5 overflow-y-auto">
                        <div className="flex flex-col items-center text-center">
                            <div className="relative">
                                <div className="w-16 h-16 rounded-2xl bg-navy text-white flex items-center justify-center text-2xl font-bold">
                                    {selected.username[0].toUpperCase()}
                                </div>
                                <span className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full ring-4 ring-white ${isOnline ? "bg-green-500" : "bg-slate-300"}`} />
                            </div>
                            <p className="mt-3 font-bold text-navy">{selected.username}</p>
                            <p className={`text-xs ${isOnline ? "text-green-600" : "text-slate-400"}`}>{isOnline ? "Sedang online" : "Offline"}</p>
                        </div>

                        <div className="mt-5 grid grid-cols-2 gap-2 text-center">
                            <div className="rounded-xl bg-slate-50 py-2.5">
                                <p className="text-lg font-extrabold text-navy">{messages.length}</p>
                                <p className="text-[11px] text-slate-500">Pesan</p>
                            </div>
                            <div className="rounded-xl bg-slate-50 py-2.5">
                                <p className="text-lg font-extrabold text-navy">{selected.unread}</p>
                                <p className="text-[11px] text-slate-500">Belum dibaca</p>
                            </div>
                        </div>

                        <dl className="mt-5 space-y-3 text-sm">
                            <div>
                                <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Room</dt>
                                <dd className="mt-0.5 font-mono text-xs text-slate-600 break-all">{selected.id}</dd>
                            </div>
                        </dl>

                        <div className="mt-auto rounded-xl bg-violet-50 border border-violet-100 p-4">
                            <p className="text-xs font-bold text-violet-700">Tips</p>
                            <p className="mt-1 text-xs text-violet-700/80 leading-relaxed">Klik "Saran Balasan AI" untuk mendapat 3 draf balasan dari Gemini, lalu edit sebelum dikirim.</p>
                        </div>
                    </aside>
                )}
            </section>
        </div>
    )
}
