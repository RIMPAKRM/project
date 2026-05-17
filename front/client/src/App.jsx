import { BrowserRouter as Router, Route, Routes, Link, Navigate } from 'react-router-dom'
import { AuthProvider, AuthContext } from './context/AuthContext';
import { useContext, useEffect } from 'react'
import './App.css'
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import ViewUser from './pages/ViewUser';

const Home = () => {
  const { user, accessToken, logout, externalData, loadExternalData, sessions, loadSessions, logoutSession, notifications } = useContext(AuthContext);

  useEffect(() => {
    loadExternalData().catch(() => {});

    if (user && accessToken) {
      loadSessions().catch(() => {});
    }
  }, [loadExternalData, loadSessions, user, accessToken]);

  return (
    <div style={{ padding: '20px' }}>
      <h2>Home</h2>
      <div style={{ marginBottom: 12 }}>
        <strong>Notifications:</strong> {notifications?.filter(n => !n.isRead).length || 0}
        <div>
          {notifications?.slice(0,5).map(n => (
            <div key={n._id} style={{ borderBottom: '1px solid #eee', padding: '6px 0' }}>
              <small>{new Date(n.createdAt).toLocaleString()}</small>
              <div>{n.message}</div>
            </div>
          ))}
        </div>
      </div>
      {externalData && (
        <p style={{ marginBottom: '12px' }}>
          BTC/KZT: {externalData.data?.bitcoin?.kzt ?? 'n/a'}
        </p>
      )}
      {user ? (
        <>
          <p>Welcome, {user.name}!</p>
          <button onClick={logout}>Logout all sessions</button>
          <div style={{ marginTop: '16px' }}>
            <h3>Sessions</h3>
            {sessions.length > 0 ? (
              <ul>
                {sessions.map((session) => (
                  <li key={session._id} style={{ marginBottom: '8px' }}>
                    <span>{session.userAgent || 'Unknown device'}</span>{' '}
                    <button onClick={() => logoutSession(session._id)}>Logout</button>
                  </li>
                ))}
              </ul>
            ) : (
              <p>No active sessions.</p>
            )}
          </div>
        </>
      ) : (
        <p>Please <Link to="/login">login</Link> or <Link to="/register">register</Link>.</p>
      )}
    </div>
  );
};

function App() {

  return (
    <>
    <AuthProvider>
      <Router>
        <nav style={{ padding: '10px', backgroundColor: '#f0f0f0' }}>
          <Link to="/" style={{ marginRight: '10px' }}>Home</Link>
          <Link to="/login" style={{ marginRight: '10px' }}>Login</Link>
          <Link to="/register" style={{ marginRight: '10px' }}>Register</Link>
          <Link to="/view-user">View user</Link>
        </nav>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />
          <Route path="/view-user" element={<ViewUser />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
    </>
  )
}

export default App