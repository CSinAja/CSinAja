import { useContext, useEffect } from "react"
import { authContext } from "../contexts/initialContext"
import useChat from "../stores/useChat"
import ChatBox from "../components/ChatBox"

const quickTopics = ["Paket saya belum sampai", "Saya mau refund", "Barang yang diterima rusak", "Cara ganti alamat pengiriman"]

const tips = [
    "Sertakan nomor pesanan atau resi agar cepat dicek.",
    "Jelaskan kendala secara singkat dan jelas.",
]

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
            <div className="w-14 h-14 rounded-2xl bg-white border border-slate-200 shadow-sm flex items-center justify-center text-teal mb-4">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-7 h-7">
                    <path fillRule="evenodd" d="M10 2c-2.236 0-4.43.18-6.57.524C1.993 2.755 1 4.014 1 5.426v5.148c0 1.413.993 2.67 2.43 2.902.848.137 1.705.248 2.57.331v3.443a.75.75 0 0 0 1.28.53l3.58-3.579a.78.78 0 0 1 .527-.224 41.202 41.202 0 0 0 5.183-.5c1.437-.232 2.43-1.49 2.43-2.903V5.426c0-1.413-.993-2.67-2.43-2.902A41.289 41.289 0 0 0 10 2Zm0 7a1 1 0 1 0 0-2 1 1 0 0 0 0 2ZM8 8a1 1 0 1 1-2 0 1 1 0 0 1 2 0Zm5 1a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z" clipRule="evenodd" />
                </svg>
            </div>
            <h3 className="text-lg font-bold text-navy">Ada yang bisa kami bantu?</h3>
            <p className="text-sm text-slate-500 mt-1 max-w-sm">Pilih topik di bawah atau tulis pesanmu sendiri.</p>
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
        <div className="h-full max-w-6xl mx-auto flex flex-col gap-4">
            {/* Judul halaman */}
            <div className="shrink-0 flex flex-wrap items-end justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-extrabold text-navy tracking-tight">Pusat Bantuan</h1>
                    <p className="text-sm text-slate-500">Halo {user.username}, tim CSinAja siap membantu kamu.</p>
                </div>
                <span className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold ${agentOnline ? "bg-green-100 text-green-700" : "bg-violet-100 text-violet-700"}`}>
                    <span className={`w-2 h-2 rounded-full animate-pulse ${agentOnline ? "bg-green-500" : "bg-violet-500"}`} />
                    {agentOnline ? "Agen CS online" : "Asisten AI aktif"}
                </span>
            </div>

            <div className="flex-1 min-h-0 grid xl:grid-cols-[1fr_300px] gap-4">
                <section className="min-h-0 rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                    <ChatBox
                        title="CSinAja Support"
                        initial="CS"
                        online={agentOnline}
                        status={agentOnline ? "Agen CS online · biasanya membalas dalam hitungan menit" : "Agen offline · Asisten AI akan membalas"}
                        typingLabel="Agen CS sedang mengetik..."
                        placeholder="Tulis pesan untuk tim CS..."
                        emptyState={welcome}
                    />
                </section>

                {/* Panel info (layar lebar) */}
                <aside className="hidden xl:flex flex-col gap-4 min-h-0 overflow-y-auto">
                    <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-5">
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Status layanan</p>
                        <div className="mt-3 flex items-center gap-3">
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${agentOnline ? "bg-green-100 text-green-600" : "bg-slate-100 text-slate-400"}`}>
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
                                    <path fillRule="evenodd" d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm.75-13a.75.75 0 0 0-1.5 0v5c0 .414.336.75.75.75h4a.75.75 0 0 0 0-1.5h-3.25V5Z" clipRule="evenodd" />
                                </svg>
                            </div>
                            <div className="leading-tight">
                                <p className="text-sm font-bold text-navy">{agentOnline ? "Agen sedang online" : "Agen sedang offline"}</p>
                                <p className="text-xs text-slate-500">{agentOnline ? "Pesanmu dibalas langsung" : "Pesanmu tetap diterima"}</p>
                            </div>
                        </div>
                    </div>

                    <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-5">
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Tips</p>
                        <ul className="mt-3 space-y-3">
                            {tips.map((tip) => (
                                <li key={tip} className="flex gap-2.5 text-sm text-slate-600">
                                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4.5 h-4.5 shrink-0 mt-0.5 text-teal">
                                        <path fillRule="evenodd" d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm3.857-9.809a.75.75 0 0 0-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 1 0-1.06 1.061l2.5 2.5a.75.75 0 0 0 1.137-.089l4-5.5Z" clipRule="evenodd" />
                                    </svg>
                                    {tip}
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="rounded-2xl bg-gradient-to-br from-violet-500 to-fuchsia-500 p-5 text-white shadow-sm">
                        <p className="text-sm font-bold">Dibantu Asisten AI</p>
                        <p className="mt-1 text-xs text-white/80 leading-relaxed">Saat agen offline, Asisten AI (Gemini) membalas pesanmu lebih dulu. Agen akan melanjutkan saat online.</p>
                    </div>
                </aside>
            </div>
        </div>
    )
}
