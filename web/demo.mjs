export const rules = {
  temperature: { limit: 35, direction: "at_least" },
  rainfall: { limit: 2, direction: "at_most" },
};

export const records = [
  ["2026-12-06", "A", "temperature", 36.4],
  ["2026-12-06", "B", "rainfall", 1.2],
  ["2026-12-05", "A", "temperature", 35],
  ["2026-12-05", "B", "rainfall", 4.6],
  ["2026-12-04", "A", "temperature", 31.8],
  ["2026-12-04", "B", "rainfall", null],
  ["2026-12-03", "A", "temperature", 33.1],
  ["2026-12-03", "B", "rainfall", 2],
].map(([date, source, metric, value]) => ({
  date, source, metric, value,
  unit: metric === "temperature" ? "°C" : "mm",
  kind: "demo",
  method: "synthetic_fixture",
  confidence: null,
}));
