import BaseLayout from "./components/BaseLayout";
import Admin from "./view/Admin";
import Chat from "./view/Chat"
import Login from "./view/Login"
import { BrowserRouter, Navigate, Route, Routes } from "react-router";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        <Route element={<BaseLayout />}>
          <Route path="/chat" element={<Chat />} />
          <Route path="/admin/chat" element={<Admin />} />
        </Route>
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
