import { Outlet, useLocation, useNavigate } from "react-router";
import Navbar from "../components/Navbar";
import { useEffect } from "react";
import Toastify from 'toastify-js'

export default function BaseLayout() {
    const navigate = useNavigate()
    const location = useLocation()

    useEffect(() => {
        if (!localStorage.getItem("token")) {
            Toastify({
                text: "Please login first",
                duration: 2000,
                newWindow: true,
                close: true,
                gravity: "bottom",
                position: "right",
                stopOnFocus: true,
                style: {
                    background: "#EF4C54",
                    color: "#17202A",
                    boxShadow: "0 5px 10px black",
                    fontWeight: "bold"
                }
            }).showToast();
            navigate('/login')
            return;
        }
        const role = localStorage.getItem("role");
        if (location.pathname.startsWith("/admin") && role !== "agent") {
            navigate("/chat", { replace: true });
        } else if (location.pathname === "/chat" && role !== "customer") {
            navigate("/admin/chat", { replace: true });
        }
    }, [location.pathname, navigate])
    return (
        <>
            <Navbar />
            <Outlet />
        </>
    )
}
