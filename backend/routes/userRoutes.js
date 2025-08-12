const express = require('express');
const router = express.Router();

router.get('/', (req, res) => {
  res.send('User route working');
});

// userRoutes.js


router.get("/github/files", async (req, res) => {
  const { owner, repo } = req.query;
  if(!req.user || !req.user.accessToken){
    return res.status(401).json({error:"Not Authenticated"})
  }
  try {
    const ghRes = await fetch(
      `https://api.github.com/repos/${owner}/${repo}/git/trees/main?recursive=1`,
      {
        headers: {
          Authorization: `token ${req.user.accessToken}`,
          Accept: "application/vnd.github.v3+json",
        },
      }
    );

    if (!ghRes.ok) {
      const errText = await ghRes.text();
      throw new Error(`GitHub API error: ${errText}`);
    }

    const data = await ghRes.json();
    res.json(data.tree || []); // Always send an array
  } catch (err) {
    console.error("Error fetching repo files:", err);
    res.status(500).json({ error: err.message });
  }
});



module.exports = router;
