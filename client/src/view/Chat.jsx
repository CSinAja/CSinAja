import Navbar from "../components/Navbar";

export default function Chat() {
  return (
    <div className="min-h-screen bg-[#EAF7FC]">

        <Navbar></Navbar>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 py-8">

        {/* Page Heading */}
        <div className="mb-6">

          <h1 className="text-3xl font-bold text-[#082E68]">
            Customer Support
          </h1>

          <p className="text-[#64748B] mt-2">
            We're here to help. Let's talk!
          </p>

        </div>

        {/* Chat Container */}
        <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm overflow-hidden">

          {/* Chat Header */}
          <div className="bg-[#082E68] px-6 py-4 flex items-center gap-4">

            <div className="w-12 h-12 rounded-full bg-[#00B5A5] flex items-center justify-center text-white text-xl font-bold">
              CS
            </div>

            <div>

              <h2 className="text-white font-semibold">
                CSinAja Support
              </h2>

              <div className="flex items-center gap-2 mt-1">

                <span className="w-2 h-2 rounded-full bg-[#22C55E]"></span>

                <span className="text-sm text-green-200">
                  Online
                </span>

              </div>
            </div>

          </div>

          {/* Chat Messages */}
          <div className="h-[450px] overflow-y-auto bg-slate-50 p-6 space-y-6">

            {/* Date */}
            <div className="flex justify-center">

              <span className="bg-[#E2E8F0] text-[#64748B] text-xs px-4 py-1 rounded-full">
                Today
              </span>

            </div>

            {/* Admin Message */}
            <div className="flex items-start gap-3">

              <div className="w-8 h-8 shrink-0 rounded-full bg-[#082E68] text-white flex items-center justify-center text-xs">
                CS
              </div>

              <div className="max-w-[80%] sm:max-w-[70%]">

                <div className="bg-white border border-[#E2E8F0] rounded-2xl rounded-tl-none px-4 py-3 text-sm text-[#10233E]">
                  Halo! 👋 Selamat datang di CSinAja.
                  Ada yang bisa kami bantu?
                </div>

                <p className="text-xs text-[#64748B] mt-1">
                  14:30
                </p>

              </div>
            </div>

            {/* User Message */}
            <div className="flex justify-end">

              <div className="max-w-[80%] sm:max-w-[70%]">

                <div className="bg-[#00B5A5] text-[#082E68] rounded-2xl rounded-tr-none px-4 py-3 text-sm">
                  Halo, saya ingin menyampaikan komplain
                  mengenai layanan saya.
                </div>

                <div className="flex items-center justify-end gap-2 mt-1">

                  <span className="text-xs text-[#64748B]">
                    14:31
                  </span>

                  <span className="text-xs text-[#008CFF]">
                    ✓✓
                  </span>

                </div>
              </div>
            </div>

            {/* Admin Reply */}
            <div className="flex items-start gap-3">

              <div className="w-8 h-8 shrink-0 rounded-full bg-[#082E68] text-white flex items-center justify-center text-xs">
                CS
              </div>

              <div className="max-w-[80%] sm:max-w-[70%]">

                <div className="bg-white border border-[#E2E8F0] rounded-2xl rounded-tl-none px-4 py-3 text-sm text-[#10233E]">
                  Tentu! Boleh diceritakan kendala yang
                  sedang kamu alami?
                </div>

                <p className="text-xs text-[#64748B] mt-1">
                  14:31
                </p>

              </div>
            </div>

            {/* Typing Indicator */}
            <div className="flex items-center gap-2">

              <div className="flex gap-1 bg-[#E2E8F0] rounded-full px-3 py-3">

                <span className="w-1.5 h-1.5 bg-[#64748B] rounded-full animate-bounce"></span>

                <span className="w-1.5 h-1.5 bg-[#64748B] rounded-full animate-bounce"></span>

                <span className="w-1.5 h-1.5 bg-[#64748B] rounded-full animate-bounce"></span>

              </div>

              <span className="text-xs italic text-[#64748B]">
                Customer service is typing...
              </span>

            </div>
          </div>

          {/* Message Input */}
          <form className="flex items-center gap-3 p-4 bg-white border-t border-[#E2E8F0]">

            <input
              type="text"
              name="message"
              placeholder="Type your message..."
              className="flex-1 min-w-0 px-4 py-3 rounded-xl border border-[#E2E8F0] text-sm text-[#10233E] outline-none focus:border-[#00B5A5]"
            />

            <button
              type="submit"
              className="bg-[#00B5A5] hover:bg-[#009F91] text-[#082E68] px-6 py-3 rounded-xl font-semibold transition-colors"
            >
              Send →
            </button>

          </form>
        </div>

        {/* Footer */}
        <p className="text-center text-xs text-[#64748B] mt-6">
          ⚡ Powered by CSinAja — Real-time communication
        </p>

      </main>
    </div>
  );
}