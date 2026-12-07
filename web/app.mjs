import { exportCsv, select } from "./engine.mjs";
import { records, rules } from "./demo.mjs";

const messages = {
  es: {
    overview: "Resumen", thresholds: "Umbrales", alerts: "Alertas", demo: "Demo · Datos sintéticos",
    title: "Panel de alerta temprana", intro: "Configura reglas y revisa qué observaciones activan una alerta.",
    configure: "Configurar umbrales", activity: "Actividad de alertas", chartDescription: "Alertas activadas por día según los filtros.",
    triggered: "Activada", clear: "Sin alerta", missing: "Sin dato", evaluated: "Observaciones evaluadas",
    rulesHelp: "El valor límite activa la regla. Los cambios duran hasta recargar la página.",
    temperature: "Temperatura", rainfall: "Precipitación", limit: "Límite", direction: "Condición",
    at_least: "Igual o superior", at_most: "Igual o inferior", apply: "Aplicar umbrales",
    history: "Registro de alertas", historyHelp: "Cada fila muestra la evaluación de una observación de demostración.",
    export: "Exportar CSV", source: "Fuente", from: "Desde", to: "Hasta", status: "Estado", reset: "Limpiar",
    all: "Todas", date: "Fecha", metric: "Métrica", value: "Valor", method: "Método", confidence: "Confianza",
    synthetic: "Ejemplo sintético", none: "Sin estimación", map: "Mapa pendiente de datos geográficos autorizados.",
    empty: "Sin resultados", count: "Resultados", datesInvalid: "La fecha inicial debe preceder a la final.",
    chartEmpty: "Sin fechas para estos filtros.", updated: "Umbrales aplicados.",
  },
  en: {
    overview: "Overview", thresholds: "Thresholds", alerts: "Alerts", demo: "Demo · Synthetic data",
    title: "Early warning dashboard", intro: "Set rules and see which observations trigger an alert.",
    configure: "Configure thresholds", activity: "Alert activity", chartDescription: "Alerts triggered per day for the selected filters.",
    triggered: "Triggered", clear: "Clear", missing: "Missing", evaluated: "Evaluated observations",
    rulesHelp: "The boundary value triggers the rule. Changes last until the page is reloaded.",
    temperature: "Temperature", rainfall: "Rainfall", limit: "Limit", direction: "Condition",
    at_least: "At least", at_most: "At most", apply: "Apply thresholds",
    history: "Alert log", historyHelp: "Each row shows an evaluation of a demonstration observation.",
    export: "Export CSV", source: "Source", from: "From", to: "To", status: "Status", reset: "Clear",
    all: "All", date: "Date", metric: "Metric", value: "Value", method: "Method", confidence: "Confidence",
    synthetic: "Synthetic fixture", none: "Unavailable", map: "Map pending authorized geographic data.",
    empty: "No matches", count: "Results", datesInvalid: "The start date must be on or before the end date.",
    chartEmpty: "No dates match these filters.", updated: "Thresholds applied.",
  },
};

let language = "es";
let visibleRows = [];
const get = id => document.getElementById(id);
const t = key => messages[language][key];
const sourceLabel = source => `${language === "es" ? "Serie demo" : "Demo series"} ${source}`;
const number = value => new Intl.NumberFormat(language, { maximumFractionDigits: 12 }).format(value);
const columns = ["date", "source", "metric", "value", "limit", "status", "method", "confidence"];

function buildRules() {
  const form = get("rules");
  form.replaceChildren();
  for (const [metric, rule] of Object.entries(rules)) {
    const group = document.createElement("div");
    group.className = "rule";
    const unit = records.find(row => row.metric === metric).unit;
    group.innerHTML = `<strong>${t(metric)} · ${unit}</strong>
      <label>${t("direction")}<select name="${metric}-direction"></select></label>
      <label>${t("limit")}<input name="${metric}-limit" type="number" step="any" required></label>`;
    const direction = group.querySelector("select");
    for (const key of ["at_least", "at_most"]) direction.add(new Option(t(key), key));
    direction.value = rule.direction;
    group.querySelector("input").value = rule.limit;
    form.append(group);
  }
  const apply = document.createElement("button");
  apply.textContent = t("apply");
  form.append(apply);
}

function translate() {
  document.documentElement.lang = language;
  get("language").textContent = language === "es" ? "EN" : "ES";
  get("language").setAttribute("aria-label", language === "es" ? "Read in English" : "Leer en español");
  document.querySelectorAll("[data-t]").forEach(el => { el.textContent = t(el.dataset.t); });
  get("columns").innerHTML = columns.map(key => `<th scope="col">${t(key)}</th>`).join("");
  for (const [id, choices, label] of [
    ["source", [...new Set(records.map(row => row.source))], sourceLabel],
    ["status", ["triggered", "clear", "missing"], t],
  ]) {
    const field = get(id);
    const value = field.value;
    field.replaceChildren(new Option(t("all"), ""));
    choices.forEach(choice => field.add(new Option(label(choice), choice)));
    field.value = value;
  }
  buildRules();
  render();
}

function renderChart(rows) {
  const counts = new Map();
  for (const row of [...rows].reverse()) {
    counts.set(row.date, (counts.get(row.date) || 0) + Number(row.status === "triggered"));
  }
  const max = Math.max(1, ...counts.values());
  get("chart").innerHTML = [...counts].map(([date, count]) => `
    <div class="bar-group" aria-label="${date}: ${count}">
      <div class="bar-track"><span class="bar${count ? "" : " zero"}" style="height:${count ? count / max * 90 : 20}%">${count}</span></div><time datetime="${date}">${date.slice(5)}</time>
    </div>`).join("") || `<p>${t("chartEmpty")}</p>`;
}

function render(announcement = "") {
  const filters = Object.fromEntries(new FormData(get("filters")));
  const invalidDates = filters.from && filters.to && filters.from > filters.to;
  visibleRows = invalidDates ? [] : select(records, rules, filters);
  const triggered = visibleRows.filter(row => row.status === "triggered").length;
  const missing = visibleRows.filter(row => row.status === "missing").length;
  get("summary").innerHTML = [
    ["triggered", triggered], ["evaluated", visibleRows.length - missing], ["missing", missing],
  ].map(([label, count]) => `<div class="stat"><span>${t(label)}</span><strong>${count}</strong></div>`).join("");
  renderChart(visibleRows);
  get("results").textContent = invalidDates ? t("datesInvalid")
    : [announcement, `${t("count")} · ${visibleRows.length}`].filter(Boolean).join(" ");
  get("rows").innerHTML = visibleRows.map(row => `
    <tr><td><time datetime="${row.date}">${row.date}</time></td><td>${sourceLabel(row.source)}</td>
    <td>${t(row.metric)}</td><td>${row.value == null ? "—" : `${number(row.value)} ${row.unit}`}</td>
    <td>${row.direction === "at_least" ? "≥" : "≤"} ${number(row.limit)} ${row.unit}</td>
    <td><span class="status ${row.status}">${t(row.status)}</span></td><td>${t("synthetic")}</td><td>${t("none")}</td></tr>`)
    .join("") || `<tr><td colspan="${columns.length}">${t("empty")}</td></tr>`;
  get("export").disabled = !visibleRows.length;
}

get("rules").addEventListener("submit", event => {
  event.preventDefault();
  const fields = event.currentTarget.elements;
  for (const [metric, rule] of Object.entries(rules)) {
    rule.limit = fields.namedItem(`${metric}-limit`).valueAsNumber;
    rule.direction = fields.namedItem(`${metric}-direction`).value;
  }
  render(t("updated"));
});
get("filters").addEventListener("input", () => render());
get("filters").addEventListener("submit", event => event.preventDefault());
get("filters").addEventListener("reset", () => requestAnimationFrame(() => render()));
get("language").addEventListener("click", () => {
  language = language === "es" ? "en" : "es";
  translate();
});
get("export").addEventListener("click", () => {
  const url = URL.createObjectURL(new Blob([exportCsv(visibleRows)], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "deltax-alerts-demo.csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});
translate();
