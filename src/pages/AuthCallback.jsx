import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

export default function AuthCallback() {
  const navigate = useNavigate();

  useEffect(() => {
    const code = new URLSearchParams(window.location.search).get("code");
    if (code) {
      fetch(`http://localhost:5000/auth/github/callback?code=${code}`)
        .then(res => res.json())
        .then(data => {
          localStorage.setItem("githubToken", data.access_token);
          navigate("/dashboard");
        })
        .catch(err => console.error(err));
    }
  }, []);

  return <p>Logging you in...</p>;
}
