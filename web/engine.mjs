export function evaluate(value, limit, direction) {
  if (!Number.isFinite(limit) || !["at_least", "at_most"].includes(direction)) {
    throw new RangeError("Invalid threshold");
  }
  if (value == null) return "missing";
  if (!Number.isFinite(value)) throw new RangeError("Invalid observation");
  const triggered = direction === "at_least" ? value >= limit : value <= limit;
  return triggered ? "triggered" : "clear";
}

export function select(records, rules, { source, from, to, status }) {
  return records
    .filter(row => (!source || row.source === source)
      && (!from || row.date >= from) && (!to || row.date <= to))
    .map(row => {
      const rule = rules[row.metric];
      return { ...row, ...rule, status: evaluate(row.value, rule.limit, rule.direction) };
    })
    .filter(row => !status || row.status === status)
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function exportCsv(rows) {
  const columns = ["date", "source", "kind", "metric", "unit", "value", "direction",
    "limit", "status", "method", "confidence"];
  const quote = value => '"' + String(value ?? "").replaceAll('"', '""') + '"';
  return [columns.join(","), ...rows.map(row => columns.map(key => quote(row[key])).join(","))]
    .join("\r\n") + "\r\n";
}
