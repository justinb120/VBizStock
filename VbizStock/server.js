require("dotenv").config();
const path = require("path");
const express = require("express");

const PORT = Number(process.env.PORT) || 3000;
const app = express();

app.use("/api", require("./api"));
app.use(express.static(path.join(__dirname, "public")));
app.get("/", (req, res) => res.redirect("/login.html"));

if (require.main === module) {
  app.listen(PORT, () => console.log(`VBizStock is running at http://localhost:${PORT}`));
}

// Vercel imports the app instead of calling listen().
module.exports = app;
