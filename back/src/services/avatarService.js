import express from 'express'
import multer from 'multer'
import sharp from 'sharp'
import path from 'path'
import fs from 'fs'

const storage = multer.memoryStorage()
export const upload = multer({ storage })

export const processAvatar = async (fileBuffer, userId) => {
  const filename = `${userId}-${Date.now()}.webp`
  const filepath = path.join('uploads', filename)

  if (!fs.existsSync('uploads')) {
    fs.mkdirSync('uploads')
  }

  await sharp(fileBuffer)
    .resize(256, 256)
    .toFormat('webp')
    .toFile(filepath)

  return `/uploads/${filename}`
}