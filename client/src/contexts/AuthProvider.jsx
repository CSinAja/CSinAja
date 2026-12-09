import { useState } from "react"
import axios from "axios"
import { authContext } from "./initialContext"
import baseUrl from "../contants/baseUrl"

function getSavedUser() {
    const token = localStorage.getItem("token")
    if (!token) return null

    return {
        token,
        id: localStorage.getItem("userId"),
        username: localStorage.getItem("username"),
        role: localStorage.getItem("role"),
        conversationId: localStorage.getItem("conversationId")
    }
}

// Context untuk "current account" (user yang sedang login)
export default function AuthProvider({ children }) {
    const [user, setUser] = useState(getSavedUser)

    // data = response dari POST /login
    function login(data) {
        localStorage.setItem("token", data.token)
        localStorage.setItem("userId", data.user.id)
        localStorage.setItem("username", data.user.username)
        localStorage.setItem("role", data.user.role)
        if (data.conversationId) localStorage.setItem("conversationId", data.conversationId)
        setUser(getSavedUser())
    }

    async function logout() {
        try {
            await axios.post(`${baseUrl}/logout`, {}, {
                headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
            })
        } catch (error) {
            console.log(error);
        } finally {
            localStorage.clear()
            setUser(null)
        }
    }

    return (
        <authContext.Provider value={{ user, login, logout }}>
            {children}
        </authContext.Provider>
    )
}
