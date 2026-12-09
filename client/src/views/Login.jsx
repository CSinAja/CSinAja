import { useContext, useState } from "react"
import axios from "axios"
import { Navigate, useNavigate } from "react-router"
import baseUrl from "../contants/baseUrl"
import Toastify from 'toastify-js'
import { authContext } from "../contexts/initialContext"
import Logo from "../assets/Logo.png"
import Banner from "../assets/illustration.png"

const demoAccounts = [
    { label: "Customer", username: "customer", password: "customer123" },
    { label: "Customer 2", username: "customer2", password: "customer123" },
    { label: "Agen CS", username: "agent", password: "agent123" },
]

export default function Login() {
    const [username, setUsername] = useState("")
    const [password, setPassword] = useState("")
    const [loading, setLoading] = useState(false)
    const { user, login } = useContext(authContext)
    const navigate = useNavigate()

    async function handleLogin(e) {
        e.preventDefault()
        try {
            setLoading(true)
            const { data } = await axios.post(`${baseUrl}/login`, { username: username.trim(), password })

            login(data)
            Toastify({
                text: `Selamat datang, ${data.user.username}!`,
                duration: 2500,
                close: true,
                gravity: "bottom",
                position: "right",
                style: { background: "#00B5A5", borderRadius: "12px", fontWeight: 600 },
            }).showToast();
            navigate(data.user.role === "agent" ? "/admin/chat" : "/chat")
        } catch (error) {
            Toastify({
                text: error.response?.data?.error || "Server tidak dapat dihubungi.",
                duration: 2500,
                close: true,
                gravity: "bottom",
                position: "right",
                style: { background: "#EF4444", borderRadius: "12px", fontWeight: 600 },
            }).showToast();
        } finally {
            setLoading(false)
        }
    }

    // navguards: sudah login -> langsung ke halaman chat
    if (user) return <Navigate to={user.role === "agent" ? "/admin/chat" : "/chat"} />

    const inputClass = "w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm outline-none focus:bg-white focus:border-teal focus:ring-4 focus:ring-teal/15 transition"

    return (
        // h-dvh + overflow-hidden -> pas satu layar, tidak bisa scroll
        <div className="h-dvh overflow-hidden grid lg:grid-cols-[minmax(420px,5fr)_7fr] bg-white">
            {/* Form */}
            <div className="flex justify-center px-8 sm:px-14 py-8 min-h-0">
                <div className="w-full max-w-sm flex flex-col justify-between">
                <img src={Logo} alt="CSinAja" className="w-40 h-12 object-cover -ml-1.5" />

                <div>
                    <span className="inline-flex items-center gap-2 rounded-full bg-teal/10 px-3 py-1 text-xs font-semibold text-teal-dark">
                        <span className="w-1.5 h-1.5 rounded-full bg-teal animate-pulse" /> Live support 24/7
                    </span>
                    <h1 className="mt-4 text-3xl font-extrabold text-navy tracking-tight">Selamat datang kembali</h1>
                    <p className="mt-1.5 text-sm text-slate-500">Masuk untuk chat langsung dengan tim CS kami.</p>

                    <form onSubmit={handleLogin} className="mt-7 space-y-4">
                        <div>
                            <label className="block text-xs font-semibold text-navy mb-1.5">Username</label>
                            <input required type="text" value={username} onChange={(e) => setUsername(e.target.value)}
                                placeholder="Masukkan username" autoComplete="username" className={inputClass} />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-navy mb-1.5">Password</label>
                            <input required type="password" value={password} onChange={(e) => setPassword(e.target.value)}
                                placeholder="Masukkan password" autoComplete="current-password" className={inputClass} />
                        </div>
                        <button type="submit" disabled={loading}
                            className="w-full py-3 rounded-xl bg-gradient-to-r from-navy to-navy-light text-white text-sm font-semibold shadow-lg shadow-navy/25 hover:shadow-navy/40 hover:-translate-y-0.5 disabled:opacity-60 transition">
                            {loading ? "Memproses..." : "Masuk"}
                        </button>
                    </form>

                    {/* Akun demo: klik untuk isi otomatis */}
                    <div className="mt-6">
                        <p className="text-xs text-slate-400 mb-2">Coba akun demo:</p>
                        <div className="flex flex-wrap gap-2">
                            {demoAccounts.map((account) => (
                                <button key={account.username} type="button"
                                    onClick={() => { setUsername(account.username); setPassword(account.password) }}
                                    className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-navy hover:border-teal hover:bg-teal/5 hover:text-teal-dark transition">
                                    {account.label}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                <p className="text-xs text-slate-400">© 2026 CSinAja · Hacktiv8 Group Project</p>
                </div>
            </div>

            {/* Ilustrasi */}
            <div className="hidden lg:flex min-h-0 p-4">
                <div className="relative flex-1 flex flex-col items-center justify-center gap-6 rounded-[2rem] bg-gradient-to-br from-mint via-white to-teal/15 overflow-hidden px-10 py-8">
                    <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-teal/15 blur-3xl" />
                    <div className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-navy/10 blur-3xl" />

                    <div className="relative min-h-0 rounded-3xl bg-white p-4 shadow-2xl shadow-navy/10">
                        <img src={Banner} alt="Ilustrasi CSinAja" className="w-full max-w-2xl max-h-[64vh] object-contain" />
                    </div>

                    <div className="relative flex flex-wrap justify-center gap-3">
                        {["⚡ Realtime chat", "✨ Asisten AI", "✓✓ Status dibaca"].map((feature) => (
                            <span key={feature} className="rounded-full bg-white/80 backdrop-blur px-4 py-2 text-sm font-semibold text-navy shadow-sm border border-white">
                                {feature}
                            </span>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    )
}
