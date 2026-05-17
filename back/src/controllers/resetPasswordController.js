import crypto from "crypto";
import nodemailer from "nodemailer";
import { User } from "../models/User.js";
import { resetPasswordSchema } from "../urls/resetPassword.js";

export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ error: "Пользователь с таким email не найден" });
    }
    const resetToken = crypto.randomBytes(32).toString("hex");
    const hashedToken = crypto.createHash("sha256").update(resetToken).digest("hex");
    user.passwordResetToken = hashedToken;
    user.passwordResetExpires = Date.now() + 15 * 60 * 1000;
    await user.save();

    const smtpHost = process.env.SMTP_HOST
    const smtpPort = Number(process.env.SMTP_PORT)
    const smtpUser = process.env.SMTP_USER
    const smtpPass = process.env.SMTP_PASS

    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });

    const resetUrl = `http://localhost:5173/reset-password/${resetToken}`;
    await transporter.sendMail({
      from: smtpUser,
      to: user.email,
      subject: "Сброс пароля",
      text: `Вы запросили сброс Подарочков. Перейдите по ссылке: ${resetUrl}`,
      html: `<p>Вы запросили сброс пароля.</p>
             <p>Перейдите по ссылке: <a href="${resetUrl}">${resetUrl}</a></p>`,
    });

    return res.status(200).json({ message: "Письмо для сброса пароля отправлено" });
  } catch (error) {
    console.error("Ошибка получения пароля:", error.message, error.code || "");
    return res.status(500).json({ error: error.message });
  }
};

export const resetPassword = async (req, res) => {
  try {
    const { token, newPassword } = resetPasswordSchema.parse(req.body);
    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

    const user = await User.findOne({
      passwordResetToken: hashedToken,
      passwordResetExpires: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({ error: "Токен недействителен или устарел" });
    }

    user.password = newPassword;
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    await user.save();

    return res.status(200).json({ message: "Пароль успешно изменён" });
  } catch (error) {
    console.error(error.message);
    if (error.errors) {
      return res.status(400).json({ error: error.errors, message: error.message });
    }
    return res.status(500).json({ error: "Ошибка при сбросе пароля" });
  }
};
