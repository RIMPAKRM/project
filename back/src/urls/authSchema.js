import {z} from 'zod'

export const registerSchema = z.object({
  email: z.string().email('Некоректный email'),
  password: z.string().min(6, 'Пароль должен содержать не менее 6 символов'),
  name: z.string().min(4, 'Имя должно содержать не менее 4 символов')
})

export const loginSchema = z.object({
  email: z.string().email('Некоректный email'),
  password: z.string().min(1, 'Пароль обязателен')
})

export const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1, 'Refresh token обязателен')
})