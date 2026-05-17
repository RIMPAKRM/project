import { User } from "../models/User.js";
import { Session } from "../models/Session.js";
import { generateTokens } from "../urls/generateTokens.js";
import jwt from "jsonwebtoken";

export const refreshToken = async (oldToken, meta = {}) => {
  if (!oldToken) {
    throw new Error("Нет refresh token");
  }

  let payload;
  try {
    payload = jwt.verify(oldToken, process.env.JWT_REFRESH_SECRET);
  } catch {
    throw new Error("Недействительный refresh token");
  }

  const session = await Session.findOne({ refreshToken: oldToken });
  if (!session) {
    await Session.deleteMany({ userId: payload.userId });
    throw new Error("Refresh token уже использован или украден. Все сессии удалены.");
  }

  const user = await User.findById(session.userId);
  if (!user) {
    await Session.deleteMany({ userId: session.userId });
    throw new Error("Пользователь не найден");
  }

  await Session.deleteOne({ _id: session._id });

  const tokens = generateTokens(user._id);
  await Session.create({
    userId: user._id,
    refreshToken: tokens.refreshToken,
    userAgent: meta.userAgent || session.userAgent || null,
    ip: meta.ip || session.ip || null,
  });

  user.refreshToken = tokens.refreshToken;
  await user.save();

  return { user, tokens };
};

export const registerUser = async (userData, meta = {}) => {
  const { email, password, name } = userData;
  const candidate = await User.findOne({ email });
  if (candidate) {
    throw new Error("Пользователь с таким email уже существует");
  }
  const user = await User.create({ name, password, email });
  const tokens = generateTokens(user._id);

  await Session.create({
    userId: user._id,
    refreshToken: tokens.refreshToken,
    userAgent: meta.userAgent || null,
    ip: meta.ip || null,
  });

  user.refreshToken = tokens.refreshToken;
  await user.save();

  return { user, tokens };
};

export const loginUser = async (userData, meta = {}) => {
  const { email, password } = userData;
  const user = await User.findOne({ email });
  if (!user) {
    throw new Error("Пользователь с таким email не найден");
  }

  const isPassValid = await user.comparePassword(password);
  if (!isPassValid) {
    throw new Error("Неверный пароль");
  }

  const tokens = generateTokens(user._id);

  await Session.create({
    userId: user._id,
    refreshToken: tokens.refreshToken,
    userAgent: meta.userAgent || null,
    ip: meta.ip || null,
  });

  user.refreshToken = tokens.refreshToken;
  await user.save();

  return { user, tokens };
};
