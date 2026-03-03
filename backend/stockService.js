const axios = require("axios");
const { SMA, RSI, MACD } = require("technicalindicators");
const Sentiment = require("sentiment");

const sentiment = new Sentiment();

/* ---------------- SIGNAL ENGINE ---------------- */

function generateSignal(rsiValue, macdValue) {
  if (!rsiValue || !macdValue) return "HOLD";
  if (rsiValue < 30) return "BUY (Oversold)";
  if (rsiValue > 70) return "SELL (Overbought)";
  if (macdValue.histogram > 0) return "Bullish Momentum";
  return "HOLD";
}

/* ---------------- VOLATILITY ---------------- */

function calculateVolatility(prices) {
  const mean = prices.reduce((a, b) => a + b, 0) / prices.length;
  const variance =
    prices.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / prices.length;
  return Math.sqrt(variance);
}

/* ---------------- NEWS ---------------- */

async function getNewsSentiment(symbol) {
  try {
    const name = symbol.split(".")[0];
    const url = `https://newsapi.org/v2/everything?q=${name}&apiKey=5960a0458ac44b50940b3c9c4c5015ba`;

    const response = await axios.get(url);
    const articles = response.data.articles?.slice(0, 5) || [];

    let score = 0;
    articles.forEach((a) => {
      const result = sentiment.analyze(a.title || "");
      score += result.score;
    });

    if (score > 0) return "Positive";
    if (score < 0) return "Negative";
    return "Neutral";
  } catch {
    return "Unavailable";
  }
}

/* ---------------- MAIN FUNCTION ---------------- */

async function getStockData(symbol) {
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${symbol}?range=6mo&interval=1d`;

  const response = await axios.get(url);

  if (!response.data.chart.result) {
    throw new Error("Invalid stock symbol");
  }

  const result = response.data.chart.result[0];
  const timestamps = result.timestamp;
  const quote = result.indicators.quote[0];

  const opens = quote.open;
  const highs = quote.high;
  const lows = quote.low;
  const closes = quote.close;

  /* SAFE CANDLESTICK FORMAT */
  const candles = [];

  for (let i = 0; i < timestamps.length; i++) {
    if (
      opens[i] == null ||
      highs[i] == null ||
      lows[i] == null ||
      closes[i] == null
    ) {
      continue;
    }

    candles.push({
      time: timestamps[i], // UNIX seconds (IMPORTANT)
      open: Number(opens[i]),
      high: Number(highs[i]),
      low: Number(lows[i]),
      close: Number(closes[i]),
    });
  }

  const cleanCloses = candles.map((c) => c.close);

  if (cleanCloses.length < 50) {
    throw new Error("Not enough data");
  }

  const sma = SMA.calculate({ period: 20, values: cleanCloses });
  const rsi = RSI.calculate({ period: 14, values: cleanCloses });
  const macd = MACD.calculate({
    values: cleanCloses,
    fastPeriod: 12,
    slowPeriod: 26,
    signalPeriod: 9,
    SimpleMAOscillator: false,
    SimpleMASignal: false,
  });

  const latestRSI = rsi[rsi.length - 1];
  const latestMACD = macd[macd.length - 1];
  const volatility = calculateVolatility(cleanCloses);
  const signal = generateSignal(latestRSI, latestMACD);
  const newsSentiment = await getNewsSentiment(symbol);

  return {
    prices: candles,
    indicators: {
      latestRSI,
      latestMACD,
      latestSMA: sma[sma.length - 1],
    },
    signal,
    volatility,
    newsSentiment,
  };
}

module.exports = { getStockData };