// Vercel serverless entry: every /api/* request is rewritten here (see vercel.json).
const express = require("express");
const app = express();
app.use("/api", require("../server/routes"));
module.exports = app;
