import { useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import SummaryList from "./SummaryList";

export default function RepoFiles() {
  const { owner, repo } = useParams();

  const [files, setFiles] = useState([]);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [summaries, setSummaries] = useState([]);
  const [error, setError] = useState("");
  const [q, setQ] = useState("");

  // Fetch files from backend
  const fetchFiles = async () => {
    setLoading(true);
    setError("");
    setSummaries([]);
    try {
      const res = await fetch(
        `http://localhost:5000/github/files?owner=${owner}&repo=${repo}`,
        { method: "GET", credentials: "include" }
      );
      if (!res.ok) throw new Error(`HTTP error ${res.status}`);

      const data = await res.json();
      if (!Array.isArray(data)) throw new Error("Unexpected response format");

      // Filter supported extensions
      const filtered = data.filter(
        (item) =>
          item.type === "blob" &&
          [".py", ".js", ".jsx", ".tsx", ".cpp"].some((ext) =>
            item.path.endsWith(ext)
          )
      );
      setFiles(filtered);
    } catch (e) {
      setError(e.message || "Failed to fetch files");
    } finally {
      setLoading(false);
    }
  };

  // Selection helpers
  const toggleFileSelection = (filePath) => {
    setSelectedFiles((prev) =>
      prev.includes(filePath)
        ? prev.filter((f) => f !== filePath)
        : [...prev, filePath]
    );
  };

  const visibleFiles = useMemo(() => {
    const term = q.trim().toLowerCase();
    return term ? files.filter((f) => f.path.toLowerCase().includes(term)) : files;
  }, [files, q]);

  const allVisibleSelected =
    visibleFiles.length > 0 &&
    visibleFiles.every((f) => selectedFiles.includes(f.path));

  const toggleSelectAllVisible = () => {
    const vis = visibleFiles.map((f) => f.path);
    if (allVisibleSelected) {
      setSelectedFiles((prev) => prev.filter((p) => !vis.includes(p)));
    } else {
      setSelectedFiles((prev) => Array.from(new Set([...prev, ...vis])));
    }
  };

  // Generate summaries
  const handleGenerateTestCases = async () => {
    if (selectedFiles.length === 0) {
      window.alert("Select at least one file");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await fetch("http://localhost:5000/testCase/summarize", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ owner, repo, files: selectedFiles }),
      });
      if (!res.ok) {
        const text = await res.text();
        throw new Error(`Backend error ${res.status}: ${text}`);
      }
      const data = await res.json();
      if (Array.isArray(data.summaries)) setSummaries(data.summaries);
      else throw new Error("Invalid summaries format");
    } catch (e) {
      setError(e.message || "Failed to generate summaries");
    } finally {
      setLoading(false);
    }
  };

  // Small UI bits
  const SkeletonRow = () => (
    <div className="flex items-center gap-3 px-4 py-3">
      <div className="h-4 w-4 rounded bg-gray-200/70" />
      <div className="h-4 w-2/3 rounded bg-gray-200/70" />
    </div>
  );

  const ExtBadge = ({ path }) => {
    const dot = path.lastIndexOf(".");
    const ext = dot >= 0 ? path.slice(dot + 1).toUpperCase() : "FILE";
    return (
      <span className="ml-2 rounded-md border border-gray-200/70 bg-white/80 px-1.5 py-0.5 text-[10px] tracking-wide text-gray-700">
        {ext}
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-cyan-50 text-gray-800">
      {/* Header / controls */}
      <div className="sticky top-0 z-10 bg-white/80 backdrop-blur-lg border-b border-white/20">
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                {owner}/{repo}
              </h1>
              <p className="mt-1 text-gray-600">Pick files and generate AI test case summaries</p>
            </div>

            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center">
              <div className="relative sm:w-80">
                <div className="pointer-events-none absolute inset-y-0 left-0 pl-3 flex items-center">
                  <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search files…"
                  className="block w-full pl-10 pr-3 py-3 border border-gray-200 rounded-xl bg-white/60 backdrop-blur-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                />
              </div>

              <div className="flex gap-2">
                <button
                  onClick={fetchFiles}
                  disabled={loading}
                  className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 px-5 py-3 text-white text-sm font-medium shadow-lg transition hover:shadow-xl disabled:opacity-60"
                >
                  {loading ? "Loading…" : "Load Files"}
                </button>
                <button
                  onClick={toggleSelectAllVisible}
                  disabled={visibleFiles.length === 0}
                  className="rounded-xl border border-gray-200 bg-white/70 px-5 py-3 text-sm hover:bg-white/90 disabled:opacity-50"
                >
                  {allVisibleSelected ? "Unselect Visible" : "Select All Visible"}
                </button>
              </div>
            </div>
          </div>

          <div className="mt-3 text-xs text-gray-600">
            {files.length > 0 && (
              <span>
                Showing <span className="font-medium text-gray-800">{visibleFiles.length}</span> of{" "}
                <span className="font-medium text-gray-800">{files.length}</span> files • Selected{" "}
                <span className="font-medium text-gray-800">{selectedFiles.length}</span>
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Files list */}
      <div className="container mx-auto px-4 py-8 space-y-6">
        <div className="overflow-hidden rounded-2xl border border-white/20 bg-white/70 backdrop-blur-sm shadow-lg">
          <div className="max-h-[28rem] overflow-auto divide-y divide-gray-200/70">
            {loading && Array.from({ length: 10 }).map((_, i) => <SkeletonRow key={i} />)}

            {!loading && visibleFiles.length === 0 && (
              <div className="px-4 py-12 text-center text-gray-500">
                {files.length === 0
                  ? 'No files loaded yet. Click "Load Files".'
                  : "No files match your search."}
              </div>
            )}

            {!loading &&
              visibleFiles.map((file) => {
                const checked = selectedFiles.includes(file.path);
                return (
                  <label
                    key={file.path}
                    className="flex cursor-pointer items-center justify-between gap-3 px-4 py-3 transition hover:bg-white/60"
                  >
                    <div className="min-w-0 flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleFileSelection(file.path)}
                        className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                      />
                      <span className="truncate font-mono text-sm text-gray-800">
                        {file.path}
                        <ExtBadge path={file.path} />
                      </span>
                    </div>
                    {checked && (
                      <span className="rounded-full border border-emerald-200 bg-emerald-100 px-2 py-0.5 text-xs text-emerald-700">
                        selected
                      </span>
                    )}
                  </label>
                );
              })}
          </div>

          <div className="flex flex-col gap-3 border-t border-white/20 p-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-gray-600">
              {selectedFiles.length > 0
                ? `${selectedFiles.length} file(s) selected`
                : "Select one or more files to continue"}
            </p>
            <button
              onClick={handleGenerateTestCases}
              disabled={loading || selectedFiles.length === 0}
              className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 px-5 py-3 text-white text-sm font-medium shadow-lg transition hover:shadow-xl disabled:opacity-50"
            >
              {loading ? "Generating…" : "Generate Test Case Summaries"}
            </button>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm">
            <div className="flex items-start gap-3 text-red-700">
              <svg viewBox="0 0 24 24" className="mt-0.5 h-5 w-5" aria-hidden="true">
                <path
                  fill="currentColor"
                  d="M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z"
                />
              </svg>
              <div>
                <p className="font-medium">Error</p>
                <p>{error}</p>
              </div>
            </div>
          </div>
        )}

        {/* Summaries */}
        {summaries.length > 0 && (
          <div className="rounded-2xl border border-white/20 bg-white/70 backdrop-blur-sm p-4 sm:p-6 shadow-lg">
            <SummaryList summaries={summaries} owner={owner} repo={repo} files={selectedFiles} />
          </div>
        )}
      </div>
    </div>
  );
}
