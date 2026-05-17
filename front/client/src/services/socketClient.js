import { io } from "socket.io-client";

let socket = null;

export const connectSocket = (token, url = import.meta.env.VITE_API_URL || "/api") => {
  if (socket) return socket;
  socket = io(url.replace(/\/api$/, ''), {
    auth: { token },
    transports: ['websocket'],
  });
  return socket;
};

export const disconnectSocket = () => {
  if (!socket) return;
  socket.disconnect();
  socket = null;
};

export const onNewNotification = (cb) => {
  if (!socket) return;
  socket.on('new_notification', cb);
};

export const offNewNotification = (cb) => {
  if (!socket) return;
  socket.off('new_notification', cb);
};

export const getSocket = () => socket;
