// Kleiner Gerätespeicher. Eigene Vorsilbe, weil sich die Seite den Ursprung mit anderem teilt.
const V = 'leopold-os:';
export function lies(name, sonst) {
  try { const t = localStorage.getItem(V + name); return t === null ? sonst : JSON.parse(t); } catch { return sonst; }
}
export function merke(name, wert) {
  try { localStorage.setItem(V + name, JSON.stringify(wert)); } catch { /* privater Modus */ }
}
export function vergiss(name) {
  try { localStorage.removeItem(V + name); } catch { /* privater Modus */ }
}
