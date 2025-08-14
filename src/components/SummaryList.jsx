import { useState } from "react";

export default function SummaryList({
  owner,
  repo,
  files,              // <-- pass repo-relative paths: ["src/App.jsx", ...]
  summaries = [],
  framework = "auto",
  packageJson = ""
}) {
  const [selectedSummary, setSelectedSummary] = useState(null);
  const [generatedCode, setGeneratedCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleGenerateCode(summary) {
    setLoading(true);
    setError("");
    setGeneratedCode("");
    setSelectedSummary(summary);

    try {
      const res = await fetch("http://localhost:5000/testCase/generate", {
        method: "POST",
        credentials: "include",            // <-- important if your API uses session/cookies
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          owner,
          repo,
          files,                           // <-- server will fetch file contents and build code
          summary,                         // can be string or object; backend handles both
          framework,
          packageJson
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        console.table?.(data.filesReport || []); // shows which file failed to load
        throw new Error(data.error || `Server error: ${res.status}`);
      }

      setGeneratedCode(data.test?.code || "⚠️ No code generated");
    } catch (err) {
      console.error("Generate code error:", err);
      setError(
        "Failed to generate test code. Check file paths are repo-relative and you are authenticated."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ marginTop: 20 }}>
      <h2>📝 Test Case Summaries</h2>

      {summaries.length === 0 ? (
        <p>No summaries available. Generate them first.</p>
      ) : (
        <ul style={{ listStyle: "none", padding: 0 }}>
          {summaries.map((summary, idx) => (
            <li key={idx} style={{ marginBottom: 10, padding: 8, border: "1px solid #ccc", borderRadius: 6 }}>
              <strong>{typeof summary === "string" ? summary : summary.summary}</strong>
              <br />
              <button
                onClick={() => handleGenerateCode(summary)}
                disabled={loading && selectedSummary === summary}
              >
                {loading && selectedSummary === summary ? "Generating..." : "Generate Code"}
              </button>
            </li>
          ))}
        </ul>
      )}

      {error && <p style={{ color: "red" }}>{error}</p>}

      {generatedCode && (
        <div style={{ marginTop: 20 }}>
          <h3>💻 Generated Test Case</h3>
          <pre style={{ background: "#f4f4f4", padding: 10, borderRadius: 6, overflowX: "auto" }}>
            {generatedCode}
          </pre>
        </div>
      )}
    </div>
  );
}
