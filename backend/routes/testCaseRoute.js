const express=require("express")
const askGemini=require("../services/geminiService")
const router = express.Router();

router.post("/testCase/summarize", async (req, res) => {
  try {
    const { owner, repo, files, code } = req.body;    
    const prompt = `Analyze the following code and list 
    multiple possible unit test cases in summary form.
     Provide each summary in a short, clear sentence:\n\n${code}`;
    const summaries = await askGemini(prompt);
    res.json({ summaries:"something" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
router.post("/testCase/generate-code", async (req, res) => {
  try {
    const { code, selectedSummary } = req.body;
    const prompt = `Based on this code:\n\n${code}\n\nGenerate the complete unit test case for the following summary:\n"${selectedSummary}"`;
    const testCaseCode = await askGemini(prompt);
    res.json({ testCaseCode });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});



module.exports= router;