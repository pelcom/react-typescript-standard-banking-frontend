export function isValidMoneyAmount(input: string) {
  const v = input.trim();
  if (!v) return false;
  if (!/^\d+(\.\d{1,2})?$/.test(v)) return false;
  const num = Number(v);
  return Number.isFinite(num) && num > 0;
}

export function fmtMoney(amount: string, currency: string) {
  // backend already returns 2dp strings
  const sym = currency === "USD" ? "$" : currency === "EUR" ? "€" : "";
  return `${sym}${amount} ${currency}`.trim();
}

export function shortId(id: string) {
  if (!id) return "";
  return id.slice(0, 8);
}
