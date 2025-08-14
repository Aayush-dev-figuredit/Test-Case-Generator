import { useState } from "react";

export default function SummaryList({ code, summaries = [] }) {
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
      const res = await fetch("http://localhost:5000/testCase/generate-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, selectedSummary: summary }),
      });

      if (!res.ok) {
        throw new Error(`Server error: ${res.status}`);
      }

      const data = await res.json();
      setGeneratedCode(data.testCaseCode || "⚠️ No code generated");
    } catch (err) {
      console.error("Error:", err);
      setError("Failed to generate test case. Please try again.");
    }

    setLoading(false);
  }

  return (
    <div style={{ marginTop: "20px" }}>
      <h2>📝 Test Case Summaries</h2>

      {summaries.length === 0 ? (
        <p>No summaries available. Generate them first.</p>
      ) : (
        <ul style={{ listStyle: "none", padding: 0 }}>
          {summaries.map((summary, idx) => (
            <li
              key={idx}
              style={{
                marginBottom: "10px",
                padding: "8px",
                border: "1px solid #ccc",
                borderRadius: "6px",
              }}
            >
              <strong>{summary}</strong>
              <br />
              <button
                onClick={() => handleGenerateCode(summary)}
                disabled={loading && selectedSummary === summary}
              >
                {loading && selectedSummary === summary
                  ? "Generating..."
                  : "Generate Code"}
              </button>
            </li>
          ))}
        </ul>
      )}

      {error && <p style={{ color: "red" }}>{error}</p>}

      {generatedCode && (
        <div style={{ marginTop: "20px" }}>
          <h3>💻 Generated Test Case</h3>
          <pre
            style={{
              background: "#f4f4f4",
              padding: "10px",
              borderRadius: "6px",
              overflowX: "auto",
            }}
          >
            {generatedCode}
          </pre>
        </div>
      )}
    </div>
  );
}
