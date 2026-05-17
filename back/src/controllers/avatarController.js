import { processAvatar } from '../services/avatarService.js'
import { User } from '../models/User.js'

export const uploadAvatar = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Файл не загружен' })
    }

    const avatarUrl = await processAvatar(req.file.buffer, req.user.userId)
    const user = await User.findById(req.user.userId)
    user.avatar = avatarUrl
    await user.save()

    res.json({ avatar: avatarUrl })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
}
