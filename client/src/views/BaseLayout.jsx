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
        <div className="h-dvh flex flex-col gap-3 md:gap-4 p-3 md:p-4 bg-gradient-to-br from-mint via-white to-teal/10">
            <Navbar />
            <main className="flex-1 min-h-0">
                <Outlet />
            </main>
        </div>
    )
}
