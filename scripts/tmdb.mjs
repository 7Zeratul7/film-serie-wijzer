// Gedeeld door kijkaanbod.mjs en vergelijkbaar.mjs: de titels uit de catalogus en het opvragen van gegevens bij TMDB.
// Nodig: omgevingsvariabele TMDB_KEY (API-sleutel of leestoken).
import {readFileSync} from 'node:fs';

const KEY = process.env.TMDB_KEY, API = process.env.TMDB_API || 'https://api.themoviedb.org/3';
if (!KEY) { console.error('TMDB_KEY ontbreekt'); process.exit(1); }

export const html = readFileSync('index.html', 'utf8');
export const slug = s => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const titels = html.match(/const RAW=`([\s\S]*?)`/)[1].trim().split('\n').map(l => {
  const [title, year, type] = l.split('|');
  return {id: slug(title) + '-' + year, title: title.replace(/\s*\(.*\)$/, ''), year: +year, soort: type === 'f' ? 'movie' : 'tv'};
});

const wacht = ms => new Promise(r => setTimeout(r, ms));
export async function get(pad, q = {}) {
  const u = new URL(API + pad), headers = {accept: 'application/json'};
  for (const k in q) u.searchParams.set(k, q[k]);
  if (KEY.startsWith('eyJ')) headers.authorization = 'Bearer ' + KEY; else u.searchParams.set('api_key', KEY);
  for (let poging = 1; ; poging++) {
    let status = 'geen verbinding';
    try {
      const r = await fetch(u, {headers, signal: AbortSignal.timeout(20000)});
      if (r.ok) return await r.json();
      status = r.status;
    } catch (e) { /* opnieuw proberen */ }
    if (status === 401) { console.error('TMDB weigert de sleutel (401). Controleer het geheim TMDB_KEY.'); process.exit(1); }
    if (status === 404 || poging === 4) throw Object.assign(new Error(`${pad}: ${status}`), {status});
    await wacht(1500 * poging);
  }
}
