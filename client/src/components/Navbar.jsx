import { useNavigate } from "react-router";
import Logo from "../assets/Logo.png"

export default function Navbar() {
  const navigate = useNavigate()

  async function handleLogout() {
    const token = localStorage.getItem("token");
    try {
      await fetch("http://localhost:3000/logout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });
    } finally {
      localStorage.clear();
      navigate('/login');
    }
  }

  return (
    <>
      <nav className="bg-white border-b border-[#E2E8F0] px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <img src={Logo}
            alt="CSinAja" className="w-20" />

          <div className="flex items-center gap-4">
            <span className="text-sm font-semibold text-[#082E68]">
              {localStorage.getItem("username")} · {localStorage.getItem("role") === "agent" ? "CS Agent" : "Customer"}
            </span>

            <button onClick={handleLogout} className="px-4 py-2 rounded-lg border border-red-200 text-red-500 text-sm hover:bg-red-50">
              Logout
            </button>
          </div>
        </div>
      </nav>
    </>
  );
}
