const express = require("express");
const session = require("express-session");
const passport = require("passport");
const GitHubStrategy = require("passport-github2").Strategy;
const cors = require("cors");
const testCaseRoute= require("./routes/testCaseRoute")
require("dotenv").config();
console.log("GEMINI_API_KEY length:", (process.env.GEMINI_API_KEY || "").trim().length);


console.log("GitHub Client ID:", process.env.GITHUB_CLIENT_ID);
console.log("GitHub Client Secret:", process.env.GITHUB_CLIENT_SECRET ? "Loaded" : "Missing");


// const repoRoutes = require("./routes/userRoutes");
const userRoutes = require('./routes/userRoutes');

const app = express();
app.use(express.json());
app.use(cors({ origin: "http://localhost:5173", credentials: true }));

// Session setup
app.use(
  session({
    secret: process.env.SESSION_SECRET, // change in production
    resave: false,
    saveUninitialized: false,
    cookie:{
      secure:false,
      httpOnly:true,
      sameSite:"lax"
    }
  })
);

app.use(passport.initialize());
app.use(passport.session());

// Passport config
passport.use(
  new GitHubStrategy(
    {
      clientID: process.env.GITHUB_CLIENT_ID,
      clientSecret: process.env.GITHUB_CLIENT_SECRET,
      callbackURL: "http://localhost:5000/auth/github/callback",
    },
    function (accessToken, refreshToken, profile, done) {
      profile.accessToken = accessToken; // store token in profile
      return done(null, profile);
    }
  )
);

passport.serializeUser((user, done) => done(null, user));
passport.deserializeUser((obj, done) => done(null, obj));

// Auth routes
app.get("/auth/github", passport.authenticate("github", { scope: ["repo"] }));

app.get(
  "/auth/github/callback",
  passport.authenticate("github", { failureRedirect: "/" }),
  (req, res) => {
    req.session.accessToken = req.user.accessToken; 
    // Return user data and token instead of redirecting
    res.redirect("http://localhost:5173/repos")
  }
);

// Check authentication status
app.get("/auth/status", (req, res) => {
  if (req.isAuthenticated()) {
    res.json({ authenticated: true, user: req.user });
  } else {
    res.json({ authenticated: false });
  }
});

// Use repo routes
app.get("/auth/github/repos", async (req, res) => {
  if (!req.user || !req.user.accessToken) {
    return res.status(401).json({ error: "Not authenticated" });
  }

  try {
    const response = await fetch("https://api.github.com/user/repos", {
      headers: {
        Authorization: `token ${req.user.accessToken}`,
      },
    });

    const repos = await response.json();
    res.json(repos);
  } catch (error) {
    console.error("Error fetching repos:", error);
    res.status(500).json({ error: "Failed to fetch repos" });
  }
});
// app.use("/api/repos", repoRoutes);
app.use('/', userRoutes);
app.use("/", testCaseRoute)


app.listen(5000, () => console.log("✅ Server running on port 5000"));
