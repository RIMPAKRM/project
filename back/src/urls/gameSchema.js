import {z} from 'zod'


export const titleSchema = z.string()
.min(2, 'Название игры обязательно')
.max(100, 'Название игры должно быть не более 100 символов')

export const platformSchema = z.enum(['PC', 'PlayStation', 'Xbox', 'Nintendo Switch', 'Mobile'], {
    errorMap: () => ({ message: 'Платформа должна быть одной из: PC, PlayStation, Xbox, Nintendo Switch, Mobile' })
})

export const ratingSchema = z.number()
.min(1, 'Рейтинг должен быть не меньше 1')
.max(10, 'Рейтинг должен быть не больше 10')