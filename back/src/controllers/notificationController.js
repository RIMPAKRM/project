import { Notification } from '../models/Notification.js';

export const getNotifications = async (req, res) => {
  try {
    const userId = req.user?.userId;
    const notifications = await Notification.find({ ObjectId: userId }).sort({ createdAt: -1 });
    return res.status(200).json({ notifications });
  } catch (error) {
    console.error(error.message);
    return res.status(500).json({ error: error.message });
  }
};
