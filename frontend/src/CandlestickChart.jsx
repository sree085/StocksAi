import { useEffect, useRef } from "react";
import { createChart, CandlestickSeries } from "lightweight-charts";

function getChartHeight(width) {
  if (width < 480) return 280;
  if (width < 768) return 320;
  return 400;
}

function CandlestickChart({ data }) {
  const chartRef = useRef(null);
  const chartInstanceRef = useRef(null);
  const seriesRef = useRef(null);

  useEffect(() => {
    if (!chartRef.current || chartInstanceRef.current) return;

    const width = chartRef.current.clientWidth || 300;
    const chart = createChart(chartRef.current, {
      layout: {
        background: { color: "#0f172a" },
        textColor: "#ffffff",
      },
      grid: {
        vertLines: { color: "#1e293b" },
        horzLines: { color: "#1e293b" },
      },
      width,
      height: getChartHeight(width),
    });

    chartInstanceRef.current = chart;
    seriesRef.current = chart.addSeries(CandlestickSeries);

    const resizeChart = () => {
      if (!chartRef.current || !chartInstanceRef.current) return;
      const nextWidth = chartRef.current.clientWidth || 300;
      chartInstanceRef.current.applyOptions({
        width: nextWidth,
        height: getChartHeight(nextWidth),
      });
      chartInstanceRef.current.timeScale().fitContent();
    };

    window.addEventListener("resize", resizeChart);
    resizeChart();

    return () => {
      window.removeEventListener("resize", resizeChart);
      chart.remove();
      chartInstanceRef.current = null;
      seriesRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!seriesRef.current) return;
    if (Array.isArray(data) && data.length > 0) {
      seriesRef.current.setData(data);
      chartInstanceRef.current?.timeScale().fitContent();
    } else {
      seriesRef.current.setData([]);
    }
  }, [data]);

  return <div ref={chartRef} style={{ width: "100%" }} />;
}

export default CandlestickChart;
