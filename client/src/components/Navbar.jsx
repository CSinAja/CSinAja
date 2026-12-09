import { useContext } from "react";
import { NavLink, useNavigate } from "react-router";
import Toastify from 'toastify-js'
import { authContext } from "../contexts/initialContext";

// Sidebar kiri (di HP jadi bar atas)
export default function Navbar() {
    const { user, logout } = useContext(authContext)
    const navigate = useNavigate()
    const chatPath = user.role === "agent" ? "/admin/chat" : "/chat"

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
        <aside className="shrink-0 flex md:flex-col items-center justify-between gap-4 px-4 py-3 md:w-20 md:px-0 md:py-5 bg-gradient-to-b from-navy to-navy-light">
            <div className="flex md:flex-col items-center gap-4 md:gap-8">
                <img src="/favicon.png" alt="CSinAja" className="w-11 h-11 rounded-2xl bg-white p-1.5 shadow-lg shadow-black/20" />

                <NavLink to={chatPath} title="Chat"
                    className={({ isActive }) => `w-11 h-11 rounded-xl flex items-center justify-center transition ${isActive ? "bg-white/15 text-white" : "text-white/50 hover:text-white hover:bg-white/10"}`}>
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
                        <path d="M3.505 2.365A41.369 41.369 0 0 1 9 2c1.863 0 3.697.124 5.495.365 1.247.167 2.18 1.108 2.435 2.268a4.45 4.45 0 0 0-.577-.069 43.141 43.141 0 0 0-4.706 0C9.229 4.696 7.5 6.727 7.5 8.998v2.24c0 1.413.67 2.735 1.76 3.562l-2.98 2.98A.75.75 0 0 1 5 17.25v-3.443c-.501-.048-1-.106-1.495-.172C2.033 13.438 1 12.162 1 10.72V5.28c0-1.441 1.033-2.717 2.505-2.914Z" />
                        <path d="M14 6c-.762 0-1.52.02-2.271.062C10.157 6.148 9 7.472 9 8.998v2.24c0 1.519 1.147 2.839 2.71 2.935.214.013.428.024.642.034.2.009.385.09.518.224l2.35 2.35a.75.75 0 0 0 1.28-.531v-2.07c1.453-.195 2.5-1.463 2.5-2.915V8.998c0-1.526-1.157-2.85-2.729-2.936A41.645 41.645 0 0 0 14 6Z" />
                    </svg>
                </NavLink>
            </div>

            <div className="flex md:flex-col items-center gap-3">
                <div title={`${user.username} (${user.role === "agent" ? "Agen CS" : "Customer"})`}
                    className="w-11 h-11 rounded-xl bg-gradient-to-br from-teal to-teal-dark text-white flex items-center justify-center font-bold ring-2 ring-white/20">
                    {user.username[0].toUpperCase()}
                </div>
                <button onClick={handleLogout} title="Logout"
                    className="w-11 h-11 rounded-xl flex items-center justify-center text-white/60 hover:text-white hover:bg-red-500/80 transition">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5">
                        <path fillRule="evenodd" d="M3 4.25A2.25 2.25 0 0 1 5.25 2h5.5A2.25 2.25 0 0 1 13 4.25v2a.75.75 0 0 1-1.5 0v-2a.75.75 0 0 0-.75-.75h-5.5a.75.75 0 0 0-.75.75v11.5c0 .414.336.75.75.75h5.5a.75.75 0 0 0 .75-.75v-2a.75.75 0 0 1 1.5 0v2A2.25 2.25 0 0 1 10.75 18h-5.5A2.25 2.25 0 0 1 3 15.75V4.25Z" clipRule="evenodd" />
                        <path fillRule="evenodd" d="M19 10a.75.75 0 0 0-.75-.75H8.704l1.048-.943a.75.75 0 1 0-1.004-1.114l-2.5 2.25a.75.75 0 0 0 0 1.114l2.5 2.25a.75.75 0 1 0 1.004-1.114l-1.048-.943h9.546A.75.75 0 0 0 19 10Z" clipRule="evenodd" />
                    </svg>
                </button>
            </div>
        </aside>
    )
}
