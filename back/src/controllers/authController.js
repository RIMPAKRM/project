import jwt from 'jsonwebtoken';
import * as authService from '../services/authService.js';
import { registerSchema, loginSchema, refreshTokenSchema } from '../urls/authSchema.js';
import { User } from '../models/User.js';
import { Session } from '../models/Session.js';

const refreshCookieOptions = {
  maxAge: 7 * 24 * 60 * 60 * 1000,
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict',
};

export const register = async (req, res) => {
  try {
    const userData = registerSchema.parse(req.body);
    const data = await authService.registerUser(userData, {
      userAgent: req.get('user-agent'),
      ip: req.ip,
    });
    res.cookie('refreshToken', data.tokens.refreshToken, refreshCookieOptions);
    return res.status(201).json({
      user: data.user,
      accessToken: data.tokens.accessToken,
    });
  } catch (error) {
    console.error('Register error:', error.message);
    if (error.message.includes('email уже существует')) {
      return res.status(409).json({ error: error.message, message: error.message });
    }
    if (error.errors) {
      return res.status(400).json({ error: error.errors, message: error.message });
    }
    return res.status(400).json({ error: error.message, message: error.message });
  }
};

export const login = async (req, res) => {
  try {
    const userData = loginSchema.parse(req.body);
    const data = await authService.loginUser(userData, {
      userAgent: req.get('user-agent'),
      ip: req.ip,
    });
    res.cookie('refreshToken', data.tokens.refreshToken, refreshCookieOptions);
    return res.status(200).json({ user: data.user, accessToken: data.tokens.accessToken });
  } catch (error) {
    console.error('Login error:', error.message);
    if (error.errors) {
      return res.status(400).json({ error: error.errors, message: error.message });
    }
    return res.status(401).json({ error: error.message, message: error.message });
  }
};

export const refreshToken = async (req, res) => {
  try {
    const refreshTokenValue = req.cookies?.refreshToken;
    refreshTokenSchema.parse({ refreshToken: refreshTokenValue });
    const data = await authService.refreshToken(refreshTokenValue, {
      userAgent: req.get('user-agent'),
      ip: req.ip,
    });
    res.cookie('refreshToken', data.tokens.refreshToken, refreshCookieOptions);
    return res.status(200).json({ user: data.user, accessToken: data.tokens.accessToken });
  } catch (error) {
    console.error('Refresh token error:', error.message);
    if (error.errors) {
      return res.status(400).json({ error: error.errors, message: error.message });
    }
    return res.status(401).json({ error: error.message, message: error.message });
  }
};

export const logoutAll = async (req, res) => {
  if (!req.user) {
    return res.status(401).json({ error: 'не авторизирован' });
  }
  try {
    await Session.deleteMany({ userId: req.user._id });
    const user = await User.findById(req.user._id);
    if (user) {
      user.refreshToken = null;
      await user.save();
    }
    return res.status(200).json({ message: 'Все сессии удалены' });
  } catch (error) {
    console.error('LogoutAll error:', error);
    return res.status(500).json({ error: error.message || 'Server error', message: error.message || 'Server error' });
  }
};

export const getSessions = async (req, res) => {
  if (!req.user) {
    return res.status(401).json({ error: 'не авторизирован' });
  }
  try {
    const sessions = await Session.find({ userId: req.user._id });
    return res.status(200).json({ sessions });
  } catch (error) {
    console.error('GetSessions error:', error);
    return res.status(500).json({ error: error.message || 'Server error', message: error.message || 'Server error' });
  }
};

export const logoutSession = async (req, res) => {
  if (!req.user) {
    return res.status(401).json({ error: 'не авторизирован' });
  }
  try {
    const sessionId = req.params.id;
    await Session.findByIdAndDelete(sessionId);
    return res.status(200).json({ message: 'Сессия удалена' });
  } catch (error) {
    console.error('LogoutSession error:', error);
    return res.status(500).json({ error: error.message || 'Server error', message: error.message || 'Server error' });
  }
};