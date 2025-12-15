import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { authService } from "../services/authService";
import AlienBackground from "../components/alien-background";
import "../styles/crt-effect.css";

function Login() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [username, setUsername] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const toggleMode = () => {

    setIsLogin(!isLogin);
    setError("");
    setPassword("");
    setConfirmPassword("");
  };

  const handleSubmit = async (e: React.FormEvent) => {

    e.preventDefault();
    setError("");

    if (!isLogin) {
      if (password !== confirmPassword) {
        setError("Passwords don't match!");
        return;
      }
      if (password.length < 6) {
        setError("Password must be at least 6 characters long.");
        return;
      }
    }

    setLoading(true);

    try {
      if (!isLogin) {
        await authService.register({ email, password, username });
      }

      const response = await authService.login({ email, password });
      authService.setToken(response.token);
      localStorage.setItem("user", JSON.stringify(response.userId));
      navigate("/dashboard");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : `${isLogin ? "Login" : "Registration"} failed. Please try again.`
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    
    <>
      <AlienBackground />

      <div className="min-h-screen flex items-end justify-end p-8 relative z-10">
        <div className="w-full max-w-md">
          <div className="bg-black/70 backdrop-blur-sm rounded-lg shadow-2xl p-8 border-2 border-green-500/30">
            <h2
              className="text-5xl font-bold text-white mb-1 alien-glow vhs-distortion"
              style={{ fontFamily: "Sevastopol Interface" }}
            >
              {isLogin ? "Match Me Login" : "Initialize Account"}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              {!isLogin && (
                <div>
                  <label
                    htmlFor="username"
                    className="text-2xl block font-medium text-green-300 mb-2"
                    style={{ fontFamily: "Sevastopol Interface" }}
                  >
                    Username
                  </label>
                  <input
                    id="username"
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                    className="text-2xl w-full px-4 py-3 bg-black/50 border border-green-500/50 rounded text-green-300 placeholder-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    placeholder="your_username"
                    style={{ fontFamily: "Sevastopol Interface" }}
                  />
                </div>
              )}

              <div>
                <label
                  htmlFor="email"
                  className="text-2xl block font-medium text-green-300 mb-2"
                  style={{ fontFamily: "Sevastopol Interface" }}
                >
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="text-2xl w-full px-4 py-3 bg-black/50 border border-green-500/50 rounded text-green-300 placeholder-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  placeholder="your@email.com"
                  style={{ fontFamily: "Sevastopol Interface" }}
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="text-2xl block font-medium text-green-300 mb-2"
                  style={{ fontFamily: "Sevastopol Interface" }}
                >
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={isLogin ? undefined : 6}
                  className="w-full px-4 py-3 bg-black/50 border border-green-500/50 rounded text-green-300 placeholder-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent text-lg"
                  placeholder="••••••••"
                  style={{ fontFamily: "Sevastopol Interface" }}
                />
              </div>

              {!isLogin && (
                <div>
                  <label
                    htmlFor="confirmPassword"
                    className="text-2xl block font-medium text-green-300 mb-2"
                    style={{ fontFamily: "Sevastopol Interface" }}
                  >
                    Confirm Password
                  </label>
                  <input
                    id="confirmPassword"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    minLength={6}
                    className="w-full px-4 py-3 bg-black/50 border border-green-500/50 rounded text-green-300 placeholder-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent text-lg"
                    placeholder="••••••••"
                    style={{ fontFamily: "Sevastopol Interface" }}
                  />
                </div>
              )}

              {error && (
                <div className="bg-red-900/50 border border-red-500 text-red-300 px-4 py-3 rounded alien-glow text-lg">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="text-3xl w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-600 text-black font-bold py-3 rounded transition duration-200 transform hover:scale-105 disabled:scale-100 alien-glow"
                style={{ fontFamily: "Sevastopol Interface" }}
              >
                {loading
                  ? isLogin
                    ? "ACCESSING SYSTEM..."
                    : "INITIALIZING..."
                  : isLogin
                  ? "ENTER"
                  : "CREATE ACCOUNT"}
              </button>
            </form>

            <div className="mt-6 text-center">
              <p
                className="text-2xl text-green-400"
                style={{ fontFamily: "Sevastopol Interface" }}
              >
                {isLogin ? "New user? " : "Already registered? "}
                <button
                  onClick={toggleMode}
                  className="text-2xl text-green-300 hover:text-green-200 font-semibold alien-glow underline"
                  style={{ fontFamily: "Sevastopol Interface" }}
                >
                  {isLogin ? "Initialize Account" : "Access System"}
                </button>
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default Login;
