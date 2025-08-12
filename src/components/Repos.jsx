import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Repos() {
  const [repos, setRepos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetch("http://localhost:5000/auth/github/repos", {
      credentials: "include", // include cookies/session
    })
      .then((res) => {
        if (!res.ok) throw new Error("Not authenticated or failed to fetch repos");
        return res.json();
      })
      .then((data) => {
        setRepos(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  if (loading) return <p>Loading repositories...</p>;
  if (error) return <p style={{ color: "red" }}>Error: {error}</p>;

  return (
    <div>
      <h2>My GitHub Repositories</h2>
      <ul>
        {repos.map((repo) => (
          <li key={repo.id}>
            <span
              style={{ cursor: "pointer", color: "blue", textDecoration: "underline" }}
              onClick={() => navigate(`/repos/${repo.owner.login}/${repo.name}`)}
            >
              {repo.name}
            </span>{" "}
            — {repo.description || "No description"}
          </li>
        ))}
      </ul>
    </div>
  );
}
