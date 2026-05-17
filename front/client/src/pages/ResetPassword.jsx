import { useState, useContext } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

const ResetPassword = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const { resetPassword } = useContext(AuthContext);
  const [newPassword, setNewPassword] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await resetPassword(token, newPassword);
      setMessage(response.message || "Password changed");
      navigate("/login");
    } catch (error) {
      setMessage(error.response?.data?.message || error.response?.data?.error || "Failed to reset password");
    }
  };

  return (
    <div style={{ padding: '20px' }}>
      <h2>Reset password</h2>
      <form onSubmit={handleSubmit}>
        <input
          type="password"
          placeholder="New password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
        />
        <button type="submit">Update password</button>
      </form>
      {message && <p>{message}</p>}
      <p><Link to="/login">Back to login</Link></p>
    </div>
  );
};

export default ResetPassword;