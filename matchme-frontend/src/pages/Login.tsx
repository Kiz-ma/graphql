import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { authService } from "../services/authService";
import AlienBackground from "../components/alien-background";
import "../styles/crt-effect.css";


function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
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
    <>
      <AlienBackground />

      <div className="min-h-screen flex items-end justify-end p-8 relative z-10">
        <div className="w-full max-w-md">
          {/* Header with alien glow */}

          {/* Login Card with CRT effect */}
          <div className="bg-black/70 backdrop-blur-sm rounded-lg shadow-2xl p-8 border-2 border-green-500/30">
            <h2
              className="text-5xl font-bold text-white mb-1 alien-glow vhs-distortion"
              style={{ fontFamily: "Sevastopol Interface" }}
            >
              Match Me Login
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Email Input */}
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

              {/* Password Input */}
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
                  className="w-full px-4 py-3 bg-black/50 border border-green-500/50 rounded text-green-300 placeholder-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent text-lg"
                  placeholder="••••••••"
                  style={{ fontFamily: "Sevastopol Interface" }}
                />
              </div>

              {/* Error Message */}
              {error && (
                <div className="bg-red-900/50 border border-red-500 text-red-300 px-4 py-3 rounded alien-glow text-lg">
                  {error}
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="text-3xl w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-600 text-black font-bold py-3 rounded transition duration-200 transform hover:scale-105 disabled:scale-100 alien-glow"
                style={{ fontFamily: "Sevastopol Interface" }}
              >
                {loading ? "ACCESSING SYSTEM..." : "ENTER"}
              </button>
            </form>

            {/* Register Link */}
            <div className="mt-6 text-center">
              <p
                className="text-2xl text-green-400"
                style={{ fontFamily: "Sevastopol Interface" }}
              >
                New user?{" "}
                <Link
                  to="/register"
                  className="text-2xl text-green-300 hover:text-green-200 font-semibold alien-glow"
                  style={{ fontFamily: "Sevastopol Interface" }}
                >
                  Initialize Account
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default Login;
