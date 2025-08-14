const express=require("express")
const {askGeminiText, askGeminiSummaries}=require("../services/geminiService")
const router = express.Router();

router.post("/testCase/summarize", async (req, res) => {
  try {
    const { owner="", repo="", files=[], code="" } = req.body;    
    if(!owner || !repo){
      return res.status(400).json({ error: "Missing 'owner' or 'repo'." });
    }
    if (!code && files.length === 0) {
      return res.status(400).json({
        error: "Provide 'code' or at least one file in 'files'."
      });
    }
    const prompt = `You are a senior JavaScript QA engineer.
     Analyze the provided React/JavaScript source files and propose high-value tests.
      First phase is summaries only (no code).
     Prefer realistic, minimal tests that maximize defect discovery and coverage.:\n\n${code}`;
    const summaries = await askGeminiSummaries(prompt);
    res.json({ summaries });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


if (typeof askGeminiText !== "function") {
  throw new Error("askGeminiText/askGemini not found in geminiService");
}

// ---- helpers to pull file contents from GitHub ----
async function getDefaultBranch({ owner, repo, token }) {
  const r = await fetch(`https://api.github.com/repos/${owner}/${repo}`, {
    headers: { Authorization: `token ${token}`, "User-Agent": "tc-helper" },
  });
  if (!r.ok) throw new Error(`Repo lookup failed: ${r.status}`);
  const j = await r.json();
  return j.default_branch || "main";
}

async function fetchFile({ owner, repo, path, token, ref }) {
  const url = `https://api.github.com/repos/${owner}/${repo}/contents/${encodeURIComponent(
    path
  )}${ref ? `?ref=${encodeURIComponent(ref)}` : ""}`;

  const r = await fetch(url, {
    headers: { Authorization: `token ${token}`, "User-Agent": "tc-helper" },
  });
  if (!r.ok) throw new Error(`contents API ${r.status} for ${path}`);
  const j = await r.json();

  if (j?.content && j?.encoding === "base64") {
    return Buffer.from(j.content, "base64").toString("utf8");
  }
  if (j?.download_url) {
    const raw = await fetch(j.download_url);
    if (!raw.ok) throw new Error(`raw download ${raw.status} for ${path}`);
    return await raw.text();
  }
  throw new Error(`Unsupported content type for ${path} (type=${j?.type})`);
}

async function buildCodeFromGitHub({ owner, repo, files, token, branch }) {
  const ref = branch || (await getDefaultBranch({ owner, repo, token }));
  const paths = (files || [])
    .map((f) => (typeof f === "string" ? f : f?.path))
    .filter(Boolean);

  const items = [];
  for (const p of paths) {
    try {
      const content = await fetchFile({ owner, repo, path: p, token, ref });
      const bytes = Buffer.byteLength(content || "", "utf8");
      items.push({ path: p, ok: true, bytes, error: null, content });
    } catch (e) {
      items.push({ path: p, ok: false, bytes: 0, error: e.message, content: "" });
    }
  }

  const bundle = items
    .map(
      (i) =>
        `/* ==== ${i.ok ? "OK" : "ERROR"} File: ${i.path} (ref:${ref}) ${
          i.ok ? `bytes:${i.bytes}` : `msg:${i.error}`
        } ==== */\n${i.content}\n`
    )
    .join("\n");

  return { ref, items, bundle };
}

// ---- generate route that uses code OR rebuilds from GitHub ----
router.post("/testCase/generate", express.json(), async (req, res) => {
  try {
    const {
      code = "",
      selectedSummary,          // old name
      summary,                  // new name (either is fine)
      owner,
      repo,
      files = [],
      branch,
      framework = "auto",
      packageJson = "",
    } = req.body || {};

    const chosenSummary = summary ?? selectedSummary;
    if (!chosenSummary) {
      return res.status(400).json({ error: "Missing 'summary' (or 'selectedSummary')." });
    }

    // If code not provided, rebuild from GitHub
    let codeBundle = (code || "").trim();
    if (!codeBundle) {
      const token = req.user?.accessToken || req.session?.accessToken;
      if (!token) {
        return res.status(401).json({
          error: "Not authenticated with GitHub. Login first.",
        });
      }
      if (!owner || !repo || !Array.isArray(files) || files.length === 0) {
        return res.status(400).json({
          error:
            "Provide 'owner', 'repo', and non-empty 'files' (repo-relative paths) when 'code' is empty.",
        });
      }

      const { ref, items, bundle } = await buildCodeFromGitHub({
        owner,
        repo,
        files,
        token,
        branch,
      });

      const totalBytes = items.reduce((s, i) => s + (i.bytes || 0), 0);
      if (totalBytes < 20) {
        return res.status(400).json({
          error:
            "Could not load code for the selected files. Check repo-relative paths and permissions.",
          ref,
          filesReport: items,
        });
      }
      codeBundle = bundle;
    }

    const prompt = `
You are a senior JS test engineer. Implement ONE test file that satisfies the summary.
Framework: ${framework}
package.json:
${packageJson}

SOURCE CODE (subset):
${codeBundle}

Summary:
"${typeof chosenSummary === "string" ? chosenSummary : chosenSummary.summary || chosenSummary.title || ""}"

Rules:
- Use Jest + @testing-library/react for components by default (Vitest acceptable).
- Include necessary mocks (fetch/localStorage/timers) inline.
- No explanations, no markdown, no backticks.
- Output STRICT JSON ONLY:
{"framework":"...", "testPath":"tests/generated.test.jsx", "code":"<entire test file content>"}
`;

    const text = await askGeminiText(prompt);
    let payload;
    try {
      payload = JSON.parse(text); // ideal case: model returns JSON
    } catch {
      payload = { framework, testPath: "tests/generated.test.jsx", code: text };
    }

    return res.json({ test: payload });
  } catch (err) {
    console.error("generate error:", err);
    return res.status(500).json({ error: err.message || "Server error" });
  }
});


module.exports= router;