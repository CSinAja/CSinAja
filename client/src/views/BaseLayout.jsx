import { Navigate, Outlet, useLocation } from "react-router";
import { useContext } from "react";
import Navbar from "../components/Navbar";
import { authContext } from "../contexts/initialContext";

export default function BaseLayout() {
    const { user } = useContext(authContext)
    const { pathname } = useLocation()

    // navguards: harus login & halaman sesuai role
    if (!user) return <Navigate to="/login" />
    if (pathname.startsWith("/admin") && user.role !== "agent") return <Navigate to="/chat" />
    if (pathname === "/chat" && user.role !== "customer") return <Navigate to="/admin/chat" />

    return (
        <div className="h-dvh flex flex-col md:flex-row bg-slate-100">
            <Navbar />
            <main className="flex-1 min-h-0 min-w-0 p-3 md:p-5">
                <Outlet />
            </main>
        </div>
    )
}
