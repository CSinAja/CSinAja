import { useContext, useEffect } from "react"
import { authContext } from "../contexts/initialContext"
import useChat from "../stores/useChat"
import ChatBox from "../components/ChatBox"

const quickTopics = ["Paket saya belum sampai", "Saya mau refund", "Barang yang diterima rusak", "Cara ganti alamat pengiriman"]

// Halaman customer
export default function Chat() {
    const { user, logout } = useContext(authContext)
    const { agentOnline, connectSocket, disconnectSocket, selectConversation, setDraft } = useChat((state) => state)

    useEffect(() => {
        selectConversation(user.conversationId) // customer cuma punya 1 room
        connectSocket(user.token, logout)       // sesi tidak valid -> logout
        return () => disconnectSocket()
    }, [])

    const welcome = (
        <div className="h-full flex flex-col items-center justify-center text-center px-4">
            <div className="w-16 h-16 rounded-2xl bg-white shadow-sm flex items-center justify-center text-3xl mb-4">👋</div>
            <h3 className="text-lg font-bold text-navy">Halo, {user.username}!</h3>
            <p className="text-sm text-slate-500 mt-1 max-w-sm">Ada yang bisa kami bantu? Pilih topik di bawah atau tulis pesanmu sendiri.</p>
            <div className="mt-5 flex flex-wrap justify-center gap-2 max-w-md">
                {quickTopics.map((topic) => (
                    <button key={topic} type="button" onClick={() => setDraft(topic)}
                        className="rounded-full bg-white border border-slate-200 px-3.5 py-2 text-xs font-medium text-navy hover:border-teal hover:text-teal-dark shadow-sm transition">
                        {topic}
                    </button>
                ))}
            </div>
        </div>
    )

    return (
        <section className="max-w-4xl mx-auto h-full bg-white rounded-3xl shadow-xl shadow-navy/5 border border-white overflow-hidden">
            <ChatBox
                title="CSinAja Support"
                initial="CS"
                online={agentOnline}
                status={agentOnline ? "Agen CS online · biasanya membalas dalam hitungan menit" : "Agen offline · Asisten AI siap membantu"}
                typingLabel="Agen CS sedang mengetik..."
                placeholder="Tulis pesan untuk tim CS..."
                emptyState={welcome}
            />
        </section>
    )
}
