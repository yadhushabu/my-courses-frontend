import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { login } from "../services/auth";
import { useQueryClient } from "@tanstack/react-query";

function Login() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await login(username, password);
      queryClient.clear();
      navigate("/courses");
    } catch (err) {
      setError("Invalid username or password");
    } finally {
      setLoading(false);
    }
  };

  return (
  <div className="min-h-screen bg-gray-100 flex items-center justify-center pt-32">
    <div className="bg-white w-[450px] p-10 rounded-xl shadow-lg">

      <h1 className="text-3xl font-bold text-center">
        My Courses
      </h1>

      <p className="text-center text-gray-500 mt-2 mb-8">
        Student Learning Portal
      </p>

      <form onSubmit={handleLogin} className="space-y-6">

        {error && (
          <p className="text-red-500 text-sm text-center">
            {error}
          </p>
        )}

        <div>
          <label
            htmlFor="username"
            className="block mb-4 font-semibold text-blue-700"
          >
            Username
          </label>

          <input
            id="username"
            type="text"
            placeholder="Enter username"
            autoComplete="username"
            className="w-full border border-gray-300 rounded-md px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
        </div>

        <div>
          <label
            htmlFor="password"
            className="block mb-2 font-semibold text-blue-700"
          >
            Password
          </label>

          <div className="relative">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="Enter password"
              autoComplete="current-password"
              className="w-full border border-gray-300 rounded-md px-4 py-3 pr-12 focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-3 top-1/2 -translate-y-1/2"
            >
              {/* Eye Icon */}
            </button>
          </div>
        </div>

        <div className="pt-4">
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-700 text-white py-3 rounded-md font-semibold hover:bg-blue-800 transition"
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </div>

      </form>
    </div>
  </div>
);
}

export default Login;