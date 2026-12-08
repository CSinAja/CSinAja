import AdminChat from "./view/Admin";
import Chat from "./view/Chat";
import Login from "./view/Login";

export default function App() {
  switch (window.location.pathname) {
    case "/login":
      return <Login />;
    case "/admin/chat":
      return <AdminChat />;
    default:
      return <Chat />;
  }
}
