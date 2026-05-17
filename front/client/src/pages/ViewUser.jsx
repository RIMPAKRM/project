import { useState, useContext } from "react";
import api from "../api/api";
import { AuthContext } from "../context/AuthContext";

const ViewUser = () => {
  const { user } = useContext(AuthContext);
  const [id, setId] = useState("");
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState(null);

  const handleView = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      const res = await api.get(`/auth/users/${id}`);
      setProfile(res.data.user);
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    }
  };

  return (
    <div style={{ padding: '20px' }}>
      <h2>View user profile</h2>
      <form onSubmit={handleView}>
        <input value={id} onChange={(e) => setId(e.target.value)} placeholder="User id to view" />
        <button type="submit">View</button>
      </form>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      {profile && (
        <div style={{ marginTop: 12 }}>
          <h3>{profile.name}</h3>
          <p>{profile.email}</p>
        </div>
      )}
    </div>
  );
};

export default ViewUser;
