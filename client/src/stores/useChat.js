import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import axios from 'axios'
import baseUrl from '../contants/baseUrl'
import socket from '../contants/socket'

let typingTimeout = null      // kirim typing:stop setelah berhenti mengetik
let hideTypingTimeout = null  // sembunyikan indikator kalau typing:stop tidak sampai

const initialState = {
    conversations: [],   // daftar chat (khusus agen)
    selectedId: "",      // room chat yang sedang dibuka
    messages: [],
    onlineIds: [],       // id user yang sedang online
    agentOnline: false,
    typing: false,       // lawan bicara sedang mengetik?
    readMessageId: null, // pesan terakhir yang sudah dibaca lawan bicara
    draft: "",
    error: "",
    smartReplies: [],
    smartReplyLoading: false,
}

const myId = () => localStorage.getItem("userId")
const myRole = () => localStorage.getItem("role")

const useChat = create(
    devtools((set, get) => ({
        ...initialState,

        // ===== Koneksi socket: pasang semua listener (on) lalu connect =====
        connectSocket: (token, onInvalidSession) => {
            socket.auth = { token }

            socket.on("connect", () => {
                set({ error: "" }, false, "socket/connect")
                get().joinConversation(get().selectedId) // join ulang saat reconnect
            })
            socket.on("connect_error", (error) => {
                if (error.message.includes("Sesi tidak valid")) onInvalidSession()
                else set({ error: "Tidak dapat terhubung ke server. Mencoba lagi..." }, false, "socket/error")
            })
            socket.on("presence:update", (presence) => {
                set({ onlineIds: presence.onlineIds, agentOnline: presence.agentOnline }, false, "socket/presence")
            })
            socket.on("conversation:list", (list) => {
                set((state) => ({ conversations: list, selectedId: state.selectedId || list[0]?.id || "" }), false, "socket/conversationList")
            })
            socket.on("conversation:update", (update) => {
                set((state) => {
                    const others = state.conversations.filter((item) => item.id !== update.id)
                    return { conversations: [update, ...others] } // chat terbaru naik ke atas
                }, false, "socket/conversationUpdate")
            })
            socket.on("message:new", (message) => {
                if (message.conversationId !== get().selectedId) return
                set((state) => ({
                    messages: [...state.messages, message],
                    smartReplies: message.role === "customer" ? [] : state.smartReplies,
                }), false, "socket/newMessage")
                if (message.fromId !== myId()) get().markRead(message.id)
            })
            socket.on("message:read:update", (update) => {
                if (update.conversationId !== get().selectedId || update.role === myRole()) return
                set({ readMessageId: update.lastReadMessageId }, false, "socket/readUpdate")
            })
            socket.on("typing:update", (update) => {
                if (update.conversationId !== get().selectedId || update.role === myRole()) return
                clearTimeout(hideTypingTimeout)
                set({ typing: update.typing }, false, "socket/typing")
                if (update.typing) hideTypingTimeout = setTimeout(() => set({ typing: false }), 3000)
            })

            socket.connect()
        },

        // lepas semua listener (off), putuskan koneksi, reset state
        disconnectSocket: () => {
            socket.off()
            socket.disconnect()
            clearTimeout(typingTimeout)
            clearTimeout(hideTypingTimeout)
            set(initialState, false, "socket/disconnect")
        },

        // ===== Room chat =====
        // ganti room yang dibuka (join-nya dilakukan oleh useEffect di Admin / saat socket connect)
        selectConversation: (conversationId) => {
            set({ selectedId: conversationId, messages: [], typing: false, readMessageId: null, draft: "", error: "", smartReplies: [] }, false, "chat/select")
        },

        joinConversation: (conversationId) => {
            if (!conversationId || !socket.connected) return

            socket.emit("conversation:join", { conversationId }, (result) => {
                if (!result.ok) return set({ error: result.error }, false, "chat/joinFailed")

                const otherRole = myRole() === "agent" ? "customer" : "agent"
                set({ messages: result.messages, readMessageId: result.readBy[otherRole] || null }, false, "chat/joined")

                const lastMessage = result.messages.at(-1)
                if (lastMessage && lastMessage.fromId !== myId()) get().markRead(lastMessage.id)
            })
        },

        markRead: (messageId) => {
            socket.emit("message:read", { conversationId: get().selectedId, lastReadMessageId: messageId })
        },

        // ===== Mengetik & kirim pesan =====
        setDraft: (draft) => {
            set({ draft }, false, "chat/setDraft")
            const conversationId = get().selectedId
            if (!conversationId) return

            clearTimeout(typingTimeout)
            socket.emit(draft.trim() ? "typing:start" : "typing:stop", { conversationId })
            typingTimeout = setTimeout(() => socket.emit("typing:stop", { conversationId }), 1000)
        },

        sendMessage: () => {
            const { draft, selectedId } = get()
            if (!draft.trim() || !selectedId) return

            clearTimeout(typingTimeout)
            socket.emit("typing:stop", { conversationId: selectedId })
            socket.emit("message:send", { conversationId: selectedId, text: draft }, (result) => {
                if (!result.ok) set({ error: result.error }, false, "chat/sendFailed")
            })
            set({ draft: "", error: "", smartReplies: [] }, false, "chat/sendMessage")
        },

        // ===== Fitur AI: saran balasan untuk agen (REST API) =====
        fetchSmartReplies: async () => {
            const { selectedId } = get()
            set({ smartReplyLoading: true, smartReplies: [] }, false, "ai/pending")
            try {
                const { data } = await axios.post(
                    `${baseUrl}/conversations/${encodeURIComponent(selectedId)}/smart-replies`,
                    {},
                    { headers: { Authorization: `Bearer ${localStorage.getItem("token")}` } }
                )
                // abaikan hasil kalau agen sudah pindah ke chat lain
                if (get().selectedId === selectedId) set({ smartReplies: data.suggestions }, false, "ai/success")
            } catch (error) {
                set({ error: error.response?.data?.error || "Saran balasan belum tersedia." }, false, "ai/failed")
            } finally {
                set({ smartReplyLoading: false }, false, "ai/done")
            }
        },
    }))
)

export default useChat
