import { useContext, useState } from "react"
import axios from "axios"
import { Navigate, useNavigate } from "react-router"
import Toastify from 'toastify-js'
import baseUrl from "../contants/baseUrl"
import { authContext } from "../contexts/initialContext"
import Logo from "../assets/Logo.png"

const demoAccounts = [
    { label: "Customer", username: "customer", password: "customer123" },
    { label: "Customer 2", username: "customer2", password: "customer123" },
    { label: "Agen CS", username: "agent", password: "agent123" },
]

const features = [
    { title: "Chat realtime", desc: "Pesan langsung sampai tanpa refresh halaman." },
    { title: "Asisten AI", desc: "Membalas otomatis saat agen sedang offline." },
    { title: "Status dibaca", desc: "Tahu kapan pesanmu sudah dibaca agen." },
]

export default function Login() {
    const [username, setUsername] = useState("")
    const [password, setPassword] = useState("")
    const [loading, setLoading] = useState(false)
    const { user, login } = useContext(authContext)
    const navigate = useNavigate()

    async function handleLogin(e) {
        e.preventDefault()

        // validasi: username & password wajib diisi
        if (!username.trim() || !password) {
            Toastify({
                text: "Username dan password wajib diisi.",
                duration: 2500,
                close: true,
                gravity: "bottom",
                position: "right",
                style: { background: "#EF4444", borderRadius: "12px", fontWeight: 600 },
            }).showToast();
            return
        }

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
        <div className="h-dvh overflow-hidden grid lg:grid-cols-2">
            {/* ===== Kiri: panel brand ===== */}
            <div className="relative hidden lg:flex flex-col justify-between overflow-hidden bg-gradient-to-br from-navy to-navy-light p-12 xl:p-20 text-white">
                <div className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full bg-teal/30 blur-3xl" />

                <div className="relative w-fit rounded-2xl bg-white px-4 py-2">
                    <img src={Logo} alt="CSinAja" className="w-36 h-10 object-cover" />
                </div>

                <div className="relative max-w-md">
                    <h2 className="text-4xl font-extrabold leading-tight tracking-tight">
                        Customer service yang <span className="text-teal">selalu siap</span> membantu.
                    </h2>
                    <ul className="mt-10 space-y-5">
                        {features.map((feature) => (
                            <li key={feature.title} className="flex gap-4">
                                <span className="shrink-0 w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-teal">
                                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
                                        <path fillRule="evenodd" d="M16.704 4.153a.75.75 0 0 1 .143 1.052l-8 10.5a.75.75 0 0 1-1.127.075l-4.5-4.5a.75.75 0 0 1 1.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 0 1 1.05-.143Z" clipRule="evenodd" />
                                    </svg>
                                </span>
                                <div>
                                    <p className="font-semibold">{feature.title}</p>
                                    <p className="text-sm text-white/60">{feature.desc}</p>
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>

                <p className="relative text-xs text-white/40">© 2026 CSinAja · Hacktiv8 Group Project</p>
            </div>

            {/* ===== Kanan: form login ===== */}
            <div className="flex items-center justify-center bg-white px-8">
                <div className="w-full max-w-sm">
                    <img src={Logo} alt="CSinAja" className="lg:hidden w-40 h-12 object-cover mb-8" />

                    <h1 className="text-3xl font-extrabold text-navy tracking-tight">Selamat datang</h1>
                    <p className="mt-2 text-sm text-slate-500">Masuk untuk mulai chat dengan tim CS kami.</p>

                    <form onSubmit={handleLogin} className="mt-8 space-y-5">
                        <div>
                            <label className="block text-sm font-semibold text-navy mb-2">Username</label>
                            <input type="text" value={username} onChange={(e) => setUsername(e.target.value)}
                                placeholder="Masukkan username" autoComplete="username" className={inputClass} />
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-navy mb-2">Password</label>
                            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)}
                                placeholder="Masukkan password" autoComplete="current-password" className={inputClass} />
                        </div>
                        <button type="submit" disabled={loading}
                            className="w-full py-3 rounded-xl bg-teal text-white font-semibold shadow-lg shadow-teal/30 hover:bg-teal-dark disabled:opacity-60 transition">
                            {loading ? "Memproses..." : "Masuk"}
                        </button>
                    </form>

                    {/* Akun demo: klik untuk isi otomatis */}
                    <div className="mt-8 pt-6 border-t border-slate-100">
                        <p className="text-xs text-slate-400 mb-3">Coba akun demo:</p>
                        <div className="flex flex-wrap gap-2">
                            {demoAccounts.map((account) => (
                                <button key={account.username} type="button"
                                    onClick={() => { setUsername(account.username); setPassword(account.password) }}
                                    className={`px-4 py-2 rounded-lg border text-sm font-medium transition ${username === account.username ? "border-teal bg-teal/10 text-teal-dark" : "border-slate-200 text-slate-600 hover:border-teal hover:text-teal-dark"}`}>
                                    {account.label}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
