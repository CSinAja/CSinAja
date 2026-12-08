import { useState } from "react";
import Logo from "../assets/Logo.png"
import Banner from "../assets/illustration.png"
import { useNavigate } from "react-router";

export default function Login() {
  const [username, setUsername] = useState("");
  const navigate = useNavigate()

  function handleEnter(e) {
    e.preventDefault();
    localStorage.setItem("username", username)
    navigate("/chat")
  }
  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-white">
      {/* Left Section - Login Form */}
      <div className="flex items-center justify-center px-8 py-12">
        <div className="w-full max-w-md">
          {/* Logo */}
          <img
            src={Logo}
            alt="CSinAja"
            className="w-48 mb-12"
          />

          {/* Heading */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-[#082E68] mb-3">
              Welcome back! 👋
            </h1>

            <p className="text-[#64748B]">
              Enter your username to start a conversation.
            </p>
          </div>

          {/* Login Form */}
          <form onSubmit={handleEnter} className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-[#10233E] mb-2">
                Username
              </label>

              <input onChange={(e) => setUsername(e.target.value)}
                type="text"
                name="username"
                placeholder="Enter your username"
                className="w-full px-4 py-4 rounded-xl border border-[#E2E8F0] text-[#10233E] placeholder:text-[#64748B] outline-none focus:border-[#00B5A5]"
              />
            </div>

            <button
              type="submit"
              className="w-full py-4 rounded-xl bg-[#00B5A5] text-[#082E68] font-semibold hover:bg-[#009F91] transition-colors"
            >
              Login →
            </button>
          </form>

          {/* Additional Information */}
          <p className="text-sm text-[#64748B] text-center mt-6">
            Real-time support. No complicated registration.
          </p>

          {/* Footer */}
          <p className="text-xs text-[#64748B] mt-16">
            © CSinAja. All rights reserved.
          </p>
        </div>
      </div>

      {/* Right Section - Illustration */}
      <div className="hidden lg:flex items-center justify-center bg-[#EAF7FC] p-12">
        <img
          src={Banner}
          alt="CSinAja Customer Service Illustration"
          className="w-full max-w-2xl object-contain"
        />
      </div>
    </div>
  );
}
