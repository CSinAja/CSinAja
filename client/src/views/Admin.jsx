import { useContext, useEffect } from "react"
import { authContext } from "../contexts/initialContext"
import useChat from "../stores/useChat"
import ConversationList from "../components/ConversationList"
import ChatBox from "../components/ChatBox"

// Halaman agen CS
export default function Admin() {
    const { user, logout } = useContext(authContext)
    const { conversations, selectedId, onlineIds, connectSocket, disconnectSocket, joinConversation } = useChat((state) => state)
    const selected = conversations.find((item) => item.id === selectedId)
    const isOnline = onlineIds.includes(selected?.customerId)

    useEffect(() => {
        connectSocket(user.token, logout) // sesi tidak valid -> logout
        return () => disconnectSocket()
    }, [])

    // saat daftar chat pertama kali datang, otomatis buka chat teratas
    useEffect(() => {
        joinConversation(selectedId)
    }, [selectedId])

    return (
        <section className="max-w-7xl mx-auto h-full grid grid-rows-[auto_1fr] lg:grid-rows-1 lg:grid-cols-[320px_1fr] bg-white rounded-3xl shadow-xl shadow-navy/5 border border-white overflow-hidden">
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
                        <div className="w-16 h-16 rounded-2xl bg-white shadow-sm flex items-center justify-center text-3xl mb-4">💬</div>
                        <h2 className="text-lg font-bold text-navy">Belum ada percakapan</h2>
                        <p className="text-sm text-slate-500 mt-1">Chat dari customer akan muncul di sini secara realtime.</p>
                    </div>
                )}
            </div>
        </section>
    )
}
