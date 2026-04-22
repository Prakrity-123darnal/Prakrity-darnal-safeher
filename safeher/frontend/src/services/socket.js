/**
 * Shared Socket.IO client used for live location publishing and subscription.
 * The client is created lazily so pages can opt into the connection only when
 * live updates are needed.
 */
import { io } from "socket.io-client";
import { BASE_URL } from "./api";

let socketInstance = null;

export const getSocket = () => {
  if (!socketInstance) {
    socketInstance = io(BASE_URL, {
      auth: {
        token: null,
      },
      autoConnect: false,
      transports: ["websocket", "polling"],
    });
  }

  return socketInstance;
};

export const ensureSocketConnection = () => {
  const socket = getSocket();
  socket.auth = {
    token: localStorage.getItem("safeher_token"),
  };
  if (!socket.connected) socket.connect();
  return socket;
};

export const closeSocketConnection = () => {
  if (socketInstance?.connected) {
    socketInstance.disconnect();
  }
};
