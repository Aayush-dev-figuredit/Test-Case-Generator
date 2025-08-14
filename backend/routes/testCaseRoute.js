const express=require("express")
const askGemini=require("../services/geminiService")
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
    const summaries = await askGemini(prompt);
    res.json({ summaries });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
router.post("/testCase/generate-code", async (req, res) => {
  try {
    const { code="", selectedSummary } = req.body;
    const prompt = `Based on this code:\n\n${code}\n\nGenerate the complete unit test case for the following summary:\n"${selectedSummary}"`;
    const testCaseCode = await askGemini(prompt);
    res.json({ testCaseCode });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});



module.exports= router;