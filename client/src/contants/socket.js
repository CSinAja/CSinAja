import { io } from "socket.io-client";
import baseUrl from "./baseUrl";

// autoConnect false -> socket baru connect setelah user login
const socket = io(baseUrl, {
  autoConnect: false,
});

export default socket
