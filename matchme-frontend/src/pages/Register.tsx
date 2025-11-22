import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { authService } from "../services/authService";
//import AlienBackground from "../components/alien-background";
import "../styles/crt-effect.css";

function Register() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [username, setUsername] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    // validate da password
    if (password !== confirmPassword) {
      setError("mf da password dont match!");
      setError("");
    }

    if (password.length < 6) {
      setError(
        "Password needs to be at LEAST 6 chars long dawg.. tsk tsk tsk."
      );
      setError("");
    }

    setLoading(true);

    try {
      //register
      await authService.register({ email, password, username });

      //auto login
      const response = await authService.login({ email, password });

      authService.setToken(response.token);

      localStorage.setItem("user", JSON.stringify(response.userId));
      navigate("/dashboard");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white text-black p-8 flex items-end justify-end">
      {/* Bottom-right positioned box */}
      <div className="w-96 border-4 border-black p-6">
        <h1 className="text-2xl mb-4" style={{ fontFamily: "impact" }}>
          REGISTER
        </h1>

        <form onSubmit={handleSubmit}>
          <div className="mb-6">
            <label className="block mb-2" style={{ fontFamily: "impact" }}>
              Username
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              className="w-full bg-black text-white border border-white p-2"
              style={{ fontFamily: "impact" }}
            />
          </div>

          <div className="mb-4">
            <label className="block mb-1" style={{ fontFamily: "impact" }}>
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full bg-black text-white border border-white p-2"
              style={{ fontFamily: "Timpact" }}
            />
          </div>

          <div className="mb-4">
            <label className="block mb-1" style={{ fontFamily: "impact" }}>
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              className="w-full bg-black text-white border border-white p-2"
              style={{ fontFamily: "comic sans" }}
            />
          </div>

          <div className="mb-4">
            <label className="block mb-1" style={{ fontFamily: "impact" }}>
              Confirm Password
            </label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              minLength={6}
              className="w-full bg-black text-white border border-white p-2"
              style={{ fontFamily: "impact" }}
            />
          </div>

          {error && (
            <div
              className="mb-4 border border-white p-2"
              style={{ fontFamily: "impact" }}
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full border border-white p-2 hover:bg-white hover:text-black"
            style={{ fontFamily: "impact" }}
          >
            {loading ? "Creating account..." : "Register"}
          </button>
        </form>

        <p
          className="mt-4 text-center"
          style={{ fontFamily: "impact" }}
        >
          Already have an account?{" "}
          <Link to="/login" className="underline">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}


export default Register;
