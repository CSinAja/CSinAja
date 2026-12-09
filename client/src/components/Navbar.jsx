import { useContext } from "react";
import { useNavigate } from "react-router";
import { authContext } from "../contexts/initialContext";
import Toastify from 'toastify-js'
import Logo from "../assets/Logo.png"

export default function Navbar() {
    const { user, logout } = useContext(authContext)
    const navigate = useNavigate()

    async function handleLogout() {
        await logout()
        Toastify({
            text: "Berhasil logout",
            duration: 2500,
            close: true,
            gravity: "bottom",
            position: "right",
            style: { background: "#00B5A5", borderRadius: "12px", fontWeight: 600 },
        }).showToast();
        navigate("/login")
    }

    return (
        <nav className="max-w-7xl w-full mx-auto h-16 shrink-0 flex items-center justify-between rounded-2xl bg-white/80 backdrop-blur border border-white shadow-sm px-4 md:px-5">
            <img src={Logo} alt="CSinAja" className="w-36 h-11 object-cover" />

            <div className="flex items-center gap-2">
                <div className="flex items-center gap-2.5 rounded-xl bg-slate-50 pl-1.5 pr-3 py-1.5">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-teal to-teal-dark text-white flex items-center justify-center text-sm font-bold">
                        {user.username[0].toUpperCase()}
                    </div>
                    <div className="leading-tight">
                        <p className="text-sm font-semibold text-navy">{user.username}</p>
                        <p className="text-[11px] text-slate-500">{user.role === "agent" ? "Agen CS" : "Customer"}</p>
                    </div>
                </div>
                <button onClick={handleLogout} title="Logout"
                    className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-500 hover:text-red-500 hover:bg-red-50 transition">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                        <path fillRule="evenodd" d="M3 4.25A2.25 2.25 0 0 1 5.25 2h5.5A2.25 2.25 0 0 1 13 4.25v2a.75.75 0 0 1-1.5 0v-2a.75.75 0 0 0-.75-.75h-5.5a.75.75 0 0 0-.75.75v11.5c0 .414.336.75.75.75h5.5a.75.75 0 0 0 .75-.75v-2a.75.75 0 0 1 1.5 0v2A2.25 2.25 0 0 1 10.75 18h-5.5A2.25 2.25 0 0 1 3 15.75V4.25Z" clipRule="evenodd" />
                        <path fillRule="evenodd" d="M19 10a.75.75 0 0 0-.75-.75H8.704l1.048-.943a.75.75 0 1 0-1.004-1.114l-2.5 2.25a.75.75 0 0 0 0 1.114l2.5 2.25a.75.75 0 1 0 1.004-1.114l-1.048-.943h9.546A.75.75 0 0 0 19 10Z" clipRule="evenodd" />
                    </svg>
                    <span className="hidden sm:inline">Logout</span>
                </button>
            </div>
        </nav>
    )
}
