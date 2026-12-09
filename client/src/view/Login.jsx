import { useState } from "react";
import Logo from "../assets/Logo.png"
import Banner from "../assets/illustration.png"
import { useNavigate } from "react-router";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate()

  async function handleEnter(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const response = await fetch("http://localhost:3000/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: username.trim(), password }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Login gagal.");

      localStorage.setItem("token", result.token);
      localStorage.setItem("userId", result.user.id);
      localStorage.setItem("username", result.user.username);
      localStorage.setItem("role", result.user.role);
      if (result.conversationId) localStorage.setItem("conversationId", result.conversationId);
      navigate(result.user.role === "agent" ? "/admin/chat" : "/chat");
    } catch (loginError) {
      setError(loginError.message || "Server tidak dapat dihubungi.");
    } finally {
      setLoading(false);
    }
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

            <p className="text-[#64748B]">Masuk dengan akun demo CSinAja.</p>
          </div>

          {/* Login Form */}
          <form onSubmit={handleEnter} className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-[#10233E] mb-2">
                Username
              </label>

              <input required onChange={(e) => setUsername(e.target.value)}
                type="text"
                name="username"
                placeholder="Enter your username"
                className="w-full px-4 py-4 rounded-xl border border-[#E2E8F0] text-[#10233E] placeholder:text-[#64748B] outline-none focus:border-[#00B5A5]"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-[#10233E] mb-2">Password</label>
              <input required type="password" value={password} onChange={(e) => setPassword(e.target.value)}
                name="password" placeholder="Enter your password"
                className="w-full px-4 py-4 rounded-xl border border-[#E2E8F0] text-[#10233E] outline-none focus:border-[#00B5A5]" />
            </div>

            {error && <p className="text-sm text-red-600" role="alert">{error}</p>}

            <button
              type="submit"
              className="w-full py-4 rounded-xl bg-[#00B5A5] text-[#082E68] font-semibold hover:bg-[#009F91] transition-colors"
            >
              {loading ? "Signing in..." : "Login →"}
            </button>
          </form>

          {/* Additional Information */}
          <p className="text-sm text-[#64748B] text-center mt-6">
            Demo customer: <b>customer / customer123</b><br />
            Demo agent: <b>agent / agent123</b>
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
