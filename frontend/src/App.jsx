import { useState } from "react";
import axios from "axios";
import CandlestickChart from "./CandlestickChart";

function App() {
  const [symbol, setSymbol] = useState("RELIANCE.NS");
  const [data, setData] = useState([]);
  const [analysis, setAnalysis] = useState(null);
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchStock = async () => {
    setLoading(true);

    try {
      const res = await axios.get(`https://stocksai-614n.onrender.com/api/stock/${symbol}`);
      setData(res.data.prices);
      setAnalysis(res.data);
    } catch {
      alert("Stock fetch failed");
      setLoading(false);
      return;
    }

    try {
      const pred = await axios.get(`https://stocksai-614n.onrender.com/api/predict/${symbol}`);
      setPrediction(pred.data.predicted_price);
    } catch {
      // Keep dashboard usable even if prediction API is temporarily unavailable.
    }

    setLoading(false);
  };

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <h1 style={styles.title}>NSE AI Quant Dashboard</h1>

        <div style={styles.searchRow}>
          <input
            value={symbol}
            onChange={(e) => setSymbol(e.target.value)}
            style={styles.input}
          />
          <button onClick={fetchStock} style={styles.button}>
            {loading ? "Analyzing..." : "Analyze"}
          </button>
        </div>

        <div style={styles.chartWrapper}>
          <CandlestickChart data={data} />
        </div>

        {analysis && (
          <div style={styles.analysisGrid}>
            <InfoCard title="RSI" value={analysis.indicators.latestRSI?.toFixed(2)} />
            <InfoCard title="MACD" value={analysis.indicators.latestMACD?.MACD?.toFixed(2)} />
            <InfoCard title="Signal" value={analysis.signal} />
            <InfoCard title="Risk Level" value={analysis.risk} />
            <InfoCard title="Volatility" value={analysis.volatility.toFixed(2)} />
            <InfoCard title="News Sentiment" value={analysis.newsSentiment} />
            {prediction && <InfoCard title="Predicted Price" value={`Rs ${prediction.toFixed(2)}`} />}
          </div>
        )}
      </div>
    </div>
  );
}

function InfoCard({ title, value }) {
  return (
    <div style={styles.card}>
      <h4>{title}</h4>
      <p>{value}</p>
    </div>
  );
}

const styles = {
  page: {
    backgroundColor: "#0f172a",
    minHeight: "100vh",
    width: "100%",
    display: "flex",
    justifyContent: "center",
  },
  container: {
    width: "100%",
    maxWidth: "1400px",
    padding: "clamp(16px, 2.5vw, 30px)",
    color: "white",
    boxSizing: "border-box",
  },
  title: {
    marginBottom: "20px",
    fontSize: "clamp(1.8rem, 5vw, 3.2rem)",
    lineHeight: 1.1,
  },
  searchRow: {
    display: "flex",
    flexWrap: "wrap",
    gap: "10px",
    marginBottom: "20px",
    width: "100%",
  },
  input: {
    padding: "10px",
    flex: "1 1 220px",
    minWidth: 0,
    borderRadius: "6px",
    border: "none",
    fontSize: "1rem",
  },
  button: {
    padding: "10px 20px",
    borderRadius: "6px",
    border: "none",
    cursor: "pointer",
    backgroundColor: "#22c55e",
    color: "white",
    fontSize: "1rem",
    whiteSpace: "nowrap",
  },
  chartWrapper: {
    width: "100%",
    marginBottom: "30px",
  },
  analysisGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "15px",
  },
  card: {
    backgroundColor: "#1e293b",
    padding: "15px",
    borderRadius: "10px",
  },
};

export default App;
