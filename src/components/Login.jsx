import { useNavigate } from "react-router-dom";

function Login() {
  const navigate = useNavigate();

  const loginWithGitHub = () => {
    // Redirect to backend GitHub auth route
    window.location.href = "http://localhost:5000/auth/github";
  };

  // This effect will run after returning from GitHub if your backend
  // redirects back to the frontend with a success flag in the URL
  // Example: http://localhost:5173/login?success=true
  // You can also store auth state in localStorage/sessionStorage here
  React.useEffect(() => {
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
