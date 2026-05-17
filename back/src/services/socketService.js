import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import { Notification } from '../models/Notification.js';

let io = null;

export const initSocket = (httpServer, options = {}) => {
  io = new Server(httpServer, {
    cors: { origin: options.corsOrigins || '*', credentials: true },
  });

  io.use((socket, next) => {
    const token = socket.handshake.auth?.token || socket.handshake.query?.token;
    if (!token) return next(new Error('Auth error'));
    try {
      const payload = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
      socket.userId = payload.userId;
      return next();
    } catch (err) {
      return next(new Error('Auth error'));
    }
  });

  io.on('connection', (socket) => {
    if (socket.userId) {
      socket.join(socket.userId.toString());
    }

    socket.on('disconnect', () => {
      if (socket.userId) {
        socket.leave(socket.userId.toString());
      }
    });
  });
};

export const sendNotification = async (userId, message) => {
  const doc = await Notification.create({ ObjectId: userId, message });
  if (io) {
    io.to(userId.toString()).emit('new_notification', doc);
  }
  return doc;
};

export const getIO = () => io;
