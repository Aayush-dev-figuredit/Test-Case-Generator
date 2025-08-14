import { useState } from "react";
import { useParams } from "react-router-dom";
import SummaryList from "./SummaryList";

export default function RepoFiles() {
  const { owner, repo } = useParams();

  const [files, setFiles] = useState([]);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [summaries, setSummaries] = useState([]);

  // Fetch files from backend
  const fetchFiles = async () => {
    setLoading(true);
    try {
      const res = await fetch(
        `http://localhost:5000/github/files?owner=${owner}&repo=${repo}`,
        {
          method: "GET",
          credentials: "include",
        }
      );
      if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);

      const data = await res.json();

      if (!Array.isArray(data)) {
        console.error("Unexpected data format:", data);
        return;
      }

      // Filter only supported extensions
      const filteredFiles = data.filter(
        (item) =>
          item.type === "blob" &&
          [".py", ".js", ".jsx", ".tsx", ".cpp"].some((ext) =>
            item.path.endsWith(ext)
          )
      );

      setFiles(filteredFiles);
    } catch (error) {
      console.error("Error fetching files:", error);
    } finally {
      setLoading(false);
    }
  };

  // Select/Deselect files
  const toggleFileSelection = (filePath) => {
    setSelectedFiles((prev) =>
      prev.includes(filePath)
        ? prev.filter((f) => f !== filePath)
        : [...prev, filePath]
    );
  };

  // Call backend to generate test case summaries
  const handleGenerateTestCases = async () => {
    if (selectedFiles.length === 0) return alert("Select at least one file");

    setLoading(true);
    try {
      const res = await fetch("http://localhost:5000/testCase/summarize", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          owner,
          repo,
          files: selectedFiles,
        }),
      });

      if (!res.ok) {
        const text = await res.text(); // read as text to avoid JSON parse error
        throw new Error(`Backend error: ${res.status} ${text}`);
      }


      const data = await res.json();
      // console.log(data);
      

      if (Array.isArray(data.summaries)) {
        setSummaries(data.summaries);
      } else {
        console.error("Invalid summaries format:", data);
      }
    } catch (error) {
      console.error("Error generating test cases:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      {/* Load Files Button */}
      <button onClick={fetchFiles} disabled={loading}>
        {loading ? "Loading..." : "Load Files"}
      </button>

      {/* File Selection List */}
      <ul>
        {files.map((file) => (
          <li key={file.path}>
            <label>
              <input
                type="checkbox"
                checked={selectedFiles.includes(file.path)}
                onChange={() => toggleFileSelection(file.path)}
              />
              {file.path}
            </label>
          </li>
        ))}
      </ul>

      {/* Selected Files Display */}
      {selectedFiles.length > 0 && (
        <>
          <p>
            <strong>Selected files:</strong> {selectedFiles.join(", ")}
          </p>
          <button onClick={handleGenerateTestCases} disabled={loading}>
            {loading ? "Generating..." : "Generate Test Cases"}
          </button>
        </>
      )}

      {/* Summaries List */}
      {summaries.length > 0 && (
        <SummaryList
          summaries={summaries}
          owner={owner}
          repo={repo}
          files={selectedFiles}
        />
      )}
    </div>
  );
}
