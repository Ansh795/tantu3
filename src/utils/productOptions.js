export function uniqueCommaSeparatedValues(values) {
  const options = Array.isArray(values) ? values : (values || "").split(",");
  const seen = new Set();

  return options
    .map((value) => (typeof value === "string" ? value.trim() : ""))
    .filter((value) => {
      const key = value.toLowerCase();
      if (!value || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
}
