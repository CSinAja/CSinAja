import { useNavigate } from "react-router";
import Logo from "../assets/Logo.png"
import Toastify from 'toastify-js'

export default function Navbar() {
  const navigate = useNavigate()

  function handleLogout() {
    Toastify({
      text: "Success logout",
      duration: 2000,
      newWindow: true,
      close: true,
      gravity: "top",
      position: "left",
      stopOnFocus: true,
      style: {
        background: "#00B29F",
        color: "#17202A",
        boxShadow: "0 5px 10px black",
        fontWeight: "bold"
      }
    }).showToast();
    localStorage.clear()
    navigate('/login')
  }
  return (
    <>
      <nav className="bg-white border-b border-[#E2E8F0] px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <img src={Logo}
            alt="CSinAja" className="w-20" />

          <div className="flex items-center gap-4">
            <span className="text-sm font-semibold text-[#082E68]">
              Username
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
