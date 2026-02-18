const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const apiRoutes = require("./routes/apiRoutes");
const { initDbConnections } = require("./config/db");

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => res.json({ ok: true }));
app.use("/api", apiRoutes);

const PORT = process.env.PORT || 5000;
initDbConnections().finally(() => {
  app.listen(PORT, () => {
    console.log(`Road Sentinel API running on port ${PORT}`);
  });
});
