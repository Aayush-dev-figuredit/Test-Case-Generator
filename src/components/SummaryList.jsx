import { useState } from "react";

export default function SummaryList({
  owner,
  repo,
  files,              // repo-relative paths: ["src/App.jsx", ...]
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
        credentials: "include", // important if your API uses session/cookies
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          owner,
          repo,
          files,           // server will fetch file contents and build code
          summary,         // can be string or object; backend handles both
          framework,
          packageJson
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        console.table?.(data.filesReport || []);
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
    <div className="mt-6">
      <h2 className="text-xl font-semibold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent mb-4">
        📝 Test Case Summaries
      </h2>

      {summaries.length === 0 ? (
        <div className="rounded-2xl border border-gray-200 bg-white/70 backdrop-blur-sm p-6 text-gray-600">
          No summaries available. Generate them first.
        </div>
      ) : (
        <ul className="space-y-3">
          {summaries.map((summary, idx) => {
            const text = typeof summary === "string" ? summary : summary.summary;
            const isActive = selectedSummary === summary && loading;
            return (
              <li
                key={idx}
                className={`rounded-2xl border bg-white/70 backdrop-blur-sm p-4 transition
                  border-white/20 hover:bg-white/90
                  ${selectedSummary === summary ? "ring-2 ring-indigo-400/60" : ""}`}
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-sm text-gray-800">{text}</p>

                  <button
                    onClick={() => handleGenerateCode(summary)}
                    disabled={loading && selectedSummary === summary}
                    className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 px-4 py-2 text-sm font-medium text-white shadow-lg transition hover:shadow-xl disabled:opacity-60"
                  >
                    {isActive ? "Generating..." : "Generate Code"}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {error && (
        <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {generatedCode && (
        <div className="mt-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-2">💻 Generated Test Case</h3>
          <div className="rounded-2xl overflow-hidden border border-gray-800/20 shadow-lg">
            <pre className="bg-gray-900 text-gray-100 p-4 text-sm overflow-x-auto">
{generatedCode}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}
