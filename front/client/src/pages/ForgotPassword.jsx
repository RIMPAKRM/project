import { useState, useContext } from "react";
import { Link } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

const ForgotPassword = () => {
  const { forgotPassword } = useContext(AuthContext);
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await forgotPassword(email);
      setMessage(response.message || "Reset link sent");
    } catch (error) {
      setMessage(error.response?.data?.message || error.response?.data?.error || "Failed to send reset link");
    }
  };

  return (
    <div style={{ padding: '20px' }}>
      <h2>Forgot password</h2>
      <form onSubmit={handleSubmit}>
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <button type="submit">Send reset link</button>
      </form>
      {message && <p>{message}</p>}
      <p><Link to="/login">Back to login</Link></p>
    </div>
  );
};

export default ForgotPassword;