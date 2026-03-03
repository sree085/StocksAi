const express = require("express");
const cors = require("cors");
const axios = require("axios");
const { getStockData } = require("./stockService");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/api/stock/:symbol", async (req, res) => {
  try {
    const data = await getStockData(req.params.symbol);
    res.json(data);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: err.message });
  }
});

app.get("/api/predict/:symbol", async (req, res) => {
  try {
    const response = await axios.get(
      `http://localhost:6000/predict/${req.params.symbol}`
    );
    res.json(response.data);
  } catch {
    res.status(500).json({ error: "Prediction service not running" });
  }
});

app.listen(5000, () => {
  console.log("🚀 Server running on port 5000");
});