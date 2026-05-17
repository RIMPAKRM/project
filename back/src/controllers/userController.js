import { User } from '../models/User.js';
import { sendNotification } from '../services/socketService.js';

export const getUserProfile = async (req, res) => {
  try {
    const viewerId = req.user?.userId;
    const profileId = req.params.id;
    const user = await User.findById(profileId).select('-password');
    if (!user) return res.status(404).json({ error: 'User not found' });

    const message = `Пользователь ${viewerId} просмотрел твой профиль`;
    await sendNotification(profileId, message);

    return res.status(200).json({ user });
  } catch (error) {
    console.error(error.message);
    return res.status(500).json({ error: error.message });
  }
};
