// Local API server for development: `npm run dev` runs this next to Vite.
require("dotenv").config();
const express = require("express");
const app = express();
app.use("/api", require("./routes"));
const PORT = Number(process.env.PORT) || 3000;
app.listen(PORT, () => console.log(`VBizStock API running at http://localhost:${PORT}`));
