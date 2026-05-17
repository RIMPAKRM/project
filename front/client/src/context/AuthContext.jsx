import { createContext, useCallback, useEffect, useState } from "react";
import api from "../api/api";
import { connectSocket, disconnectSocket, onNewNotification, offNewNotification } from "../services/socketClient";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [accessToken, setAccessToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const [externalData, setExternalData] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [notifications, setNotifications] = useState([]);

  const setAuthData = useCallback((nextUser, nextAccessToken) => {
    setUser(nextUser);
    setAccessToken(nextAccessToken);

    if (nextUser) {
      localStorage.setItem("user", JSON.stringify(nextUser));
    } else {
      localStorage.removeItem("user");
    }

    if (nextAccessToken) {
      localStorage.setItem("accessToken", nextAccessToken);
    } else {
      localStorage.removeItem("accessToken");
    }
  }, []);

  const login = useCallback(async (email, password) => {
    const response = await api.post("/auth/login", { email, password });
    setAuthData(response.data.user, response.data.accessToken);
  }, [setAuthData]);

  const register = useCallback(async (name, email, password) => {
    const response = await api.post("/auth/register", { name, email, password });
    setAuthData(response.data.user, response.data.accessToken);
  }, [setAuthData]);

  const logout = useCallback(async () => {
    try {
      await api.post("/auth/logout-all");
    } catch (err) {
      const status = err?.response?.status;
      if (status === 401) {
        // попробуем обновить accessToken через refresh cookie и повторить
        try {
          const resp = await api.post('/auth/refresh');
          setAuthData(resp.data.user, resp.data.accessToken);
          await api.post('/auth/logout-all');
        } catch (e) {
          // если обновление не удалось — просто продолжим очистку
        }
      }
    } finally {
      setAuthData(null, null);
      setSessions([]);
      setNotifications([]);
      disconnectSocket();
    }
  }, [setAuthData]);

  const forgotPassword = useCallback(async (email) => {
    const response = await api.post("/auth/forgot-password", { email });
    return response.data;
  }, []);

  const resetPassword = useCallback(async (token, newPassword) => {
    const response = await api.post("/auth/reset-password", { token, newPassword });
    return response.data;
  }, []);

  const loadExternalData = useCallback(async () => {
    const response = await api.get("/external-data");
    setExternalData(response.data);
    return response.data;
  }, []);

  const loadNotifications = useCallback(async () => {
    const response = await api.get('/auth/notifications');
    setNotifications(response.data.notifications || []);
    return response.data.notifications || [];
  }, []);

  const loadSessions = useCallback(async () => {
    const response = await api.get("/auth/sessions");
    setSessions(response.data.sessions || []);
    return response.data.sessions || [];
  }, []);

  const logoutSession = useCallback(async (sessionId) => {
    const response = await api.delete(`/auth/sessions/${sessionId}`);
    await loadSessions();
    return response.data;
  }, [loadSessions]);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    const storedAccessToken = localStorage.getItem("accessToken");

    const init = async () => {
      if (storedAccessToken) {
        setAccessToken(storedAccessToken);
      }

      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }

      // Если есть сохранённый пользователь, но нет accessToken — попробуем обновить через cookie refreshToken
      if (storedUser && !storedAccessToken) {
        try {
          const response = await api.post('/auth/refresh');
          setAuthData(response.data.user, response.data.accessToken);
        } catch (e) {
          // ignore — пользователь останется в localStorage, но без токена
        }
      }

      setLoading(false);
    };

    init();
  }, []);

  useEffect(() => {
    if (!accessToken) return;
    const socket = connectSocket(accessToken);
    const handler = (notification) => {
      setNotifications((prev) => [notification, ...prev]);
    };
    onNewNotification(handler);
    // load existing notifications
    loadNotifications().catch(() => {});

    return () => {
      offNewNotification(handler);
      disconnectSocket();
    };
  }, [accessToken, loadNotifications]);


  return (
    <AuthContext.Provider value={{
      user,
      accessToken,
      loading,
      setLoading,
      externalData,
      sessions,
      notifications,
      logout,
      login,
      register,
      forgotPassword,
      resetPassword,
      loadExternalData,
      loadSessions,
      loadNotifications,
      logoutSession,
    }}>
      {children}
    </AuthContext.Provider>
  );
};