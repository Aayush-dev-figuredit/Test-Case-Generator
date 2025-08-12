import { useState } from "react";
import { useParams } from "react-router-dom";

export default function RepoFiles() {
    const { owner, repo }=useParams();
  const [files, setFiles] = useState([]);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [loading, setLoading] = useState(false);

  

  const fetchFiles = async () => {
    setLoading(true);
    try {
      const res = await fetch(
        `http://localhost:5000/github/files?owner=${owner}&repo=${repo}`,{
            method:"GET",
            credentials:"include"
        }
      );
      const data = await res.json();

      if (Array.isArray(data)) {
        const filtered = data.filter(item =>item.type === "blob");
        setFiles(filtered);
      } else {
        console.error("Unexpected data format:", data);
      }      

      // Filter out directories and only keep file blobs
      const onlyFiles = data.filter(item => item.type === "blob");
      const filteredFiles = onlyFiles.filter(item => 
        [".py", ".js", ".jsx", ".tsx", ".cpp"].some(ext => item.path.endsWith(ext))
      );

      setFiles(filteredFiles);
    } catch (error) {
      console.error("Error fetching files:", error);
    } finally {
      setLoading(false);
    }
  };

  const toggleFileSelection = (filePath) => {
    setSelectedFiles(prev =>
      prev.includes(filePath)
        ? prev.filter(f => f !== filePath)
        : [...prev, filePath]
    );
  };

  return (
    <div>
      <button onClick={fetchFiles} disabled={loading}>
        {loading ? "Loading..." : "Load Files"}
      </button>

      <ul>
        {files.map(file => (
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

      {selectedFiles.length > 0 && (
        <p>
          <strong>Selected files:</strong> {selectedFiles.join(", ")}
        </p>
      )}
    </div>
  );
}
