import React from "react";
import { useNavigate } from "react-router-dom";
import { useEffect } from "react";
function Login() {
  const navigate = useNavigate();

  const loginWithGitHub = () => {
    // Redirect to backend GitHub auth route
    window.location.href = "http://localhost:5000/auth/github";
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("success") === "true") {
      navigate("/repos");
    }
  }, [navigate]);

  return (
    <button onClick={loginWithGitHub}>
      Login with GitHub
    </button>
  );
}

export default Login;
