// Descarga la predicción municipal de AEMET para los tres embalses y escribe prevision.json
// Uso: node scripts/actualizar-prevision.mjs   (Node 18 o superior, sin dependencias ni clave)
// Fuente: XML público de AEMET (https://www.aemet.es/xml/municipios/localidad_XXXXX.xml)
// "Información elaborada por la Agencia Estatal de Meteorología"
import { writeFile, readFile } from "node:fs/promises";

const EMBALSES = {
  cubillas: { id: "18003", nombre: "Albolote" },
  colomera: { id: "18051", nombre: "Colomera" },
  beznar:   { id: "18910", nombre: "El Pinar" },
};
const SALIDA = new URL("../prevision.json", import.meta.url);
const GUARDAR_DIAS = 60;

const attr = (tag, name) => (tag.match(new RegExp(`${name}="([^"]*)"`)) || [])[1] ?? "";
const num = s => { const n = parseFloat(String(s).replace(",", ".")); return Number.isFinite(n) ? n : null; };
const all = (xml, tag) => [...xml.matchAll(new RegExp(`<${tag}\\b([^>]*)>([\\s\\S]*?)</${tag}>`, "g"))].map(m => ({ attrs: m[1], body: m[2] }));
const inner = (xml, tag) => (xml.match(new RegExp(`<${tag}\\b[^>]*>([\\s\\S]*?)</${tag}>`)) || [])[1]?.trim() ?? "";
const DIR = { N: "N", NE: "NE", E: "E", SE: "SE", S: "S", SO: "SO", O: "O", NO: "NO", C: "Calma" };

export function parseDia(d) {
  const fecha = attr(d.attrs, "fecha");
  // viento: el máximo de todos los periodos
  let windMax = null, windDir = "";
  for (const v of all(d.body, "viento")) {
    const vel = num(inner(v.body, "velocidad")), dir = inner(v.body, "direccion");
    if (vel != null && (windMax == null || vel > windMax)) { windMax = vel; windDir = DIR[dir] ?? dir; }
  }
  if (windMax === 0) windDir = "Calma";
  const rachas = all(d.body, "racha_max").map(r => num(r.body)).filter(v => v != null);
  const lluvia = all(d.body, "prob_precipitacion").map(r => num(r.body)).filter(v => v != null);
  // cielo: el periodo más largo que tenga descripción (00-24, luego 00-12/12-24…)
  const cielos = all(d.body, "estado_cielo").map(c => ({ p: attr(c.attrs, "periodo"), t: attr(c.attrs, "descripcion") })).filter(c => c.t);
  const orden = p => (p ? (p === "00-24" ? 0 : p.length === 5 && ["00-12", "12-24"].includes(p) ? 1 : 2) : 0);
  cielos.sort((a, b) => orden(a.p) - orden(b.p));
  const temp = (d.body.match(/<temperatura>([\s\S]*?)<\/temperatura>/) || [])[1] || "";
  const out = {
    tmin: num(inner(temp, "minima")), tmax: num(inner(temp, "maxima")),
    windMax, windDir, sky: cielos[0]?.t ?? "", rain: lluvia.length ? Math.max(...lluvia) : null,
  };
  if (rachas.length) out.gust = Math.max(...rachas);
  return [fecha, out];
}

async function bajar(id) {
  const r = await fetch(`https://www.aemet.es/xml/municipios/localidad_${id}.xml`, { headers: { "User-Agent": "calendario-pesca (uso personal)" } });
  if (!r.ok) throw new Error(`AEMET ${id}: HTTP ${r.status}`);
  const buf = await r.arrayBuffer();
  let txt; try { txt = new TextDecoder("iso-8859-15").decode(buf); } catch { txt = new TextDecoder("latin1").decode(buf); }
  return txt;
}

async function main() {
  let previo = {};
  try { previo = JSON.parse(await readFile(SALIDA, "utf8")); } catch {}
  const madrid = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Madrid", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }).format(new Date()).replace(" ", "T");
  const res = { updated: madrid, fuente: "Información elaborada por la Agencia Estatal de Meteorología (AEMET)" };
  let fallos = 0;
  for (const [clave, { id, nombre }] of Object.entries(EMBALSES)) {
    const dias = { ...(previo[clave] || {}) }; // conserva días pasados (los usa el diario)
    try {
      const xml = await bajar(id);
      for (const d of all(xml, "dia")) { const [f, v] = parseDia(d); if (/^\d{4}-\d{2}-\d{2}$/.test(f)) dias[f] = { ...v, source: `AEMET ${nombre}` }; }
      console.log(`${clave}: ${all(xml, "dia").length} días`);
    } catch (e) { fallos++; console.error(`${clave}: ${e.message} (se mantienen los datos anteriores)`); }
    const fechas = Object.keys(dias).sort();
    for (const f of fechas.slice(0, Math.max(0, fechas.length - GUARDAR_DIAS))) delete dias[f];
    res[clave] = dias;
  }
  await writeFile(SALIDA, JSON.stringify(res, null, 1) + "\n");
  if (fallos === Object.keys(EMBALSES).length) process.exit(1);
}

if (import.meta.url === `file://${process.argv[1]}`) main();
