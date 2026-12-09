import { BrowserRouter, Navigate, Route, Routes } from "react-router";
import BaseLayout from "./views/BaseLayout";
import Login from "./views/Login";
import Chat from "./views/Chat";
import Admin from "./views/Admin";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" />} />
        <Route path="/login" element={<Login />} />
        <Route element={<BaseLayout />}>
          <Route path="/chat" element={<Chat />} />
          <Route path="/admin/chat" element={<Admin />} />
        </Route>
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
