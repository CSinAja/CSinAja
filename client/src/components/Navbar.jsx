import Logo from "../assets/Logo.png"

export default function Navbar() {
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

            <button className="px-4 py-2 rounded-lg border border-red-200 text-red-500 text-sm hover:bg-red-50">
              Logout
            </button>
          </div>
        </div>
      </nav>
    </>
  );
}
