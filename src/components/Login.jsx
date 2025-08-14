import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";

function Login() {
  const navigate = useNavigate();

  const loginWithGitHub = () => {
    window.location.href = "http://localhost:5000/auth/github";
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("success") === "true") {
      navigate("/repos");
    }
  }, [navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-pastel-purple-200 to-pastel-pink-300 px-4">
      <div className="bg-white rounded-2xl shadow-md p-8 w-full max-w-sm text-center">
        <h1 className="text-2xl font-semibold text-gray-800 mb-4">
          Welcome!
        </h1>
        <p className="text-gray-600 mb-6">
          Login with GitHub to continue.
        </p>
        <button
          onClick={loginWithGitHub}
          className="w-full py-3 rounded-lg bg-purple-400 hover:bg-purple-500 text-white font-medium transition-colors"
        >
          Login with GitHub
        </button>
      </div>
    </div>
  );
}

export default Login;
