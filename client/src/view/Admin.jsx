import Navbar from "../components/Navbar";
import { io } from "socket.io-client";

export default function AdminChat() {
  return (
    <div className="min-h-screen bg-[#EAF7FC]">

    <Navbar></Navbar>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">

        {/* Page Heading */}
        <div className="mb-6">

          <h1 className="text-3xl font-bold text-[#082E68]">
            Customer Conversations
          </h1>

          <p className="text-[#64748B] mt-2">
            Manage and respond to customer complaints in real-time.
          </p>

        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">

          {/* Total Conversations */}
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5">

            <p className="text-sm text-[#64748B]">
              Total Conversations
            </p>

            <h2 className="text-3xl font-bold text-[#082E68] mt-2">
              4
            </h2>

          </div>

          {/* Online Users */}
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5">

            <p className="text-sm text-[#64748B]">
              Online Users
            </p>

            <h2 className="text-3xl font-bold text-[#00B5A5] mt-2">
              3
            </h2>

          </div>

          {/* Unread Messages */}
          <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5">

            <p className="text-sm text-[#64748B]">
              Unread Messages
            </p>

            <h2 className="text-3xl font-bold text-[#008CFF] mt-2">
              5
            </h2>

          </div>

        </div>

        {/* Main Chat Container */}
        <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] bg-white border border-[#E2E8F0] rounded-2xl shadow-sm overflow-hidden">

          {/* LEFT SECTION - Conversation List */}
          <aside className="border-r border-[#E2E8F0]">

            {/* Inbox Header */}
            <div className="p-5 border-b border-[#E2E8F0]">

              <h2 className="text-xl font-bold text-[#082E68] mb-4">
                Inbox
              </h2>

              <input
                type="text"
                placeholder="Search user..."
                className="w-full px-4 py-3 rounded-xl border border-[#E2E8F0] text-sm outline-none focus:border-[#00B5A5]"
              />

            </div>

            {/* Conversation List */}
            <div className="max-h-[500px] overflow-y-auto">

              {/* User 1 - Active Conversation */}
              <button className="w-full text-left bg-[#EAF7FC] border-l-4 border-[#00B5A5] border-b border-b-[#E2E8F0] p-4">

                <div className="flex items-center gap-3">

                  <div className="w-12 h-12 shrink-0 rounded-full bg-[#00B5A5] flex items-center justify-center text-[#082E68] font-bold">
                    N
                  </div>

                  <div className="flex-1 min-w-0">

                    <div className="flex items-center gap-2">

                      <h3 className="font-semibold text-[#082E68]">
                        Nana
                      </h3>

                      <span className="w-2 h-2 rounded-full bg-[#22C55E]"></span>

                    </div>

                    <p className="text-xs text-[#64748B] truncate mt-1">
                      Halo, saya ingin komplain...
                    </p>

                  </div>

                  <div className="flex flex-col items-end gap-2">

                    <span className="text-xs text-[#64748B]">
                      14:31
                    </span>

                    <span className="bg-[#082E68] text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                      2
                    </span>

                  </div>

                </div>
              </button>

              {/* User 2 */}
              <button className="w-full text-left p-4 border-b border-[#E2E8F0] hover:bg-slate-50">

                <div className="flex items-center gap-3">

                  <div className="w-12 h-12 shrink-0 rounded-full bg-slate-200 flex items-center justify-center font-bold text-[#082E68]">
                    B
                  </div>

                  <div className="flex-1 min-w-0">

                    <div className="flex items-center gap-2">

                      <h3 className="font-semibold text-[#082E68]">
                        Budi
                      </h3>

                      <span className="w-2 h-2 rounded-full bg-[#22C55E]"></span>

                    </div>

                    <p className="text-xs text-[#64748B] truncate mt-1">
                      Terima kasih kak!
                    </p>

                  </div>

                  <span className="text-xs text-[#64748B]">
                    14:25
                  </span>

                </div>
              </button>

              {/* User 3 */}
              <button className="w-full text-left p-4 border-b border-[#E2E8F0] hover:bg-slate-50">

                <div className="flex items-center gap-3">

                  <div className="w-12 h-12 shrink-0 rounded-full bg-slate-200 flex items-center justify-center font-bold text-[#082E68]">
                    S
                  </div>

                  <div className="flex-1 min-w-0">

                    <div className="flex items-center gap-2">

                      <h3 className="font-semibold text-[#082E68]">
                        Sarah
                      </h3>

                      <span className="w-2 h-2 rounded-full bg-slate-400"></span>

                    </div>

                    <p className="text-xs text-[#64748B] truncate mt-1">
                      Apakah bisa dibantu?
                    </p>

                  </div>

                  <div className="flex flex-col items-end gap-2">

                    <span className="text-xs text-[#64748B]">
                      14:10
                    </span>

                    <span className="bg-[#082E68] text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                      3
                    </span>

                  </div>

                </div>
              </button>

              {/* User 4 */}
              <button className="w-full text-left p-4 border-b border-[#E2E8F0] hover:bg-slate-50">

                <div className="flex items-center gap-3">

                  <div className="w-12 h-12 shrink-0 rounded-full bg-slate-200 flex items-center justify-center font-bold text-[#082E68]">
                    A
                  </div>

                  <div className="flex-1 min-w-0">

                    <div className="flex items-center gap-2">

                      <h3 className="font-semibold text-[#082E68]">
                        Andi
                      </h3>

                      <span className="w-2 h-2 rounded-full bg-[#22C55E]"></span>

                    </div>

                    <p className="text-xs text-[#64748B] truncate mt-1">
                      Baik, sudah berhasil.
                    </p>

                  </div>

                  <span className="text-xs text-[#64748B]">
                    13:45
                  </span>

                </div>
              </button>

            </div>

          </aside>

          {/* RIGHT SECTION - Active Conversation */}
          <section className="flex flex-col min-w-0">

            {/* Chat Header */}
            <div className="bg-[#082E68] px-6 py-4 flex items-center gap-4">

              <div className="w-12 h-12 rounded-full bg-[#00B5A5] flex items-center justify-center text-[#082E68] text-xl font-bold">
                N
              </div>

              <div>

                <h2 className="text-white font-semibold">
                  Nana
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
              <div className="flex justify-end">

                <div className="max-w-[80%]">

                  <div className="bg-[#00B5A5] text-[#082E68] rounded-2xl rounded-tr-none px-4 py-3 text-sm">
                    Halo! 👋 Selamat datang di CSinAja.
                    Ada yang bisa kami bantu?
                  </div>

                  <div className="flex justify-end items-center gap-2 mt-1">

                    <span className="text-xs text-[#64748B]">
                      14:30
                    </span>

                    <span className="text-xs text-[#008CFF]">
                      ✓✓
                    </span>

                  </div>

                </div>
              </div>

              {/* User Message */}
              <div className="flex items-start gap-3">

                <div className="w-8 h-8 shrink-0 rounded-full bg-[#082E68] text-white flex items-center justify-center text-xs">
                  N
                </div>

                <div className="max-w-[80%]">

                  <div className="bg-white border border-[#E2E8F0] text-[#10233E] rounded-2xl rounded-tl-none px-4 py-3 text-sm">
                    Halo, saya ingin menyampaikan komplain
                    mengenai layanan saya.
                  </div>

                  <p className="text-xs text-[#64748B] mt-1">
                    14:31
                  </p>

                </div>
              </div>

              {/* Admin Reply */}
              <div className="flex justify-end">

                <div className="max-w-[80%]">

                  <div className="bg-[#00B5A5] text-[#082E68] rounded-2xl rounded-tr-none px-4 py-3 text-sm">
                    Tentu! Boleh diceritakan kendala yang
                    sedang kamu alami?
                  </div>

                  <div className="flex justify-end items-center gap-2 mt-1">

                    <span className="text-xs text-[#64748B]">
                      14:31
                    </span>

                    <span className="text-xs text-[#008CFF]">
                      ✓✓
                    </span>

                  </div>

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
                  Nana is typing...
                </span>

              </div>

            </div>

            {/* Reply Form */}
            <form className="flex items-center gap-3 p-4 bg-white border-t border-[#E2E8F0]">

              <input
                type="text"
                name="message"
                placeholder="Type your reply..."
                className="flex-1 min-w-0 px-4 py-3 rounded-xl border border-[#E2E8F0] text-sm text-[#10233E] outline-none focus:border-[#00B5A5]"
              />

              <button
                type="submit"
                className="bg-[#00B5A5] hover:bg-[#009F91] text-[#082E68] px-6 py-3 rounded-xl font-semibold transition-colors"
              >
                Send →
              </button>

            </form>

          </section>

        </div>

        {/* Footer */}
        <p className="text-center text-xs text-[#64748B] mt-6">
          ⚡ Powered by CSinAja — Real-time communication
        </p>

      </main>
    </div>
  );
}
