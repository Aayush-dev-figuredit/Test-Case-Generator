import { useState } from "react";
import SummaryList from "./SummaryList";

export default function TestCaseGenerator() {
  const [code, setCode] = useState("");
  const [summaries, setSummaries] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleGenerateSummaries() {
    if (!code.trim()) {
      setError("Please paste some code before generating test cases.");
      return;
    }
    setError("");
    setLoading(true);

    try {
      const res = await fetch("http://localhost:5000/testCase/summarize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });

      if (!res.ok) {
        throw new Error(`Server error: ${res.status}`);
      }

      const data = await res.json();
      setSummaries(data.summaries || []);
    } catch (err) {
      console.error("Error generating summaries:", err);
      setError("Failed to generate summaries. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ padding: "20px", fontFamily: "sans-serif" }}>
      <h1>AI Test Case Generator</h1>

      <textarea
        placeholder="Paste your code here..."
        value={code}
        onChange={(e) => setCode(e.target.value)}
        rows={10}
        cols={60}
        style={{ width: "100%", marginBottom: "10px", padding: "10px" }}
      />

      <br />

      <button
        onClick={handleGenerateSummaries}
        disabled={loading}
        style={{
          padding: "10px 20px",
          backgroundColor: "#007bff",
          color: "#fff",
          border: "none",
          cursor: "pointer",
        }}
      >
        {loading ? "Generating..." : "Get Test Case Summaries"}
      </button>

      {error && <p style={{ color: "red" }}>{error}</p>}

      {summaries.length > 0 && (
        <SummaryList code={code} summaries={summaries} />
      )}
    </div>
  );
}
