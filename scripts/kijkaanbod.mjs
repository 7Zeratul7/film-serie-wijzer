// Haalt per titel op waar hij in Nederland te kijken is (TMDB, gegevens van JustWatch) en schrijft kijkaanbod.json.
// Draait dagelijks via .github/workflows/kijkaanbod.yml. Nodig: omgevingsvariabele TMDB_KEY (API-sleutel of leestoken).
import {readFileSync, writeFileSync, existsSync} from 'node:fs';

const KEY = process.env.TMDB_KEY, API = process.env.TMDB_API || 'https://api.themoviedb.org/3', OUT = 'kijkaanbod.json';
if (!KEY) { console.error('TMDB_KEY ontbreekt'); process.exit(1); }

// Verzamelingen in de catalogus (het aanbod van het eerste deel) en titels die TMDB onder deze naam niet vindt
const VAST = {'the-lord-of-the-rings-trilogie-2001': 120, 'star-wars-originele-trilogie-1977': 11, 'harry-potter-filmreeks-2001': 671,
  'avengers-infinity-war-endgame-2018': 299536, 'the-fantastic-four-first-steps-2025': 617126};

const html = readFileSync('index.html', 'utf8');
const slug = s => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const titels = html.match(/const RAW=`([\s\S]*?)`/)[1].trim().split('\n').map(l => {
  const [title, year, type] = l.split('|');
  return {id: slug(title) + '-' + year, title: title.replace(/\s*\(.*\)$/, ''), year: +year, soort: type === 'f' ? 'movie' : 'tv'};
});
const POSTERS = JSON.parse(html.match(/^const POSTERS=(\{.*?\});?$/m)[1]);
const oud = existsSync(OUT) ? JSON.parse(readFileSync(OUT, 'utf8')) : {t: {}};

const wacht = ms => new Promise(r => setTimeout(r, ms));
async function get(pad, q = {}) {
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

const norm = s => slug(s || '').replace(/^(the|de|het|een|a|an)-/, '');
async function zoek(c) {
  if (VAST[c.id]) return VAST[c.id];
  const jaarVan = x => +(x.release_date || x.first_air_date || '').slice(0, 4);
  let l = (await get('/search/' + c.soort, {query: c.title, [c.soort === 'movie' ? 'year' : 'first_air_date_year']: c.year})).results;
  if (!l.length) l = (await get('/search/' + c.soort, {query: c.title})).results;
  const poster = l.find(x => x.poster_path && x.poster_path === POSTERS[c.id]);
  if (poster) return poster.id;
  const namen = x => [x.title, x.name, x.original_title, x.original_name].map(norm);
  const zelfde = l.filter(x => Math.abs(jaarVan(x) - c.year) <= 1 && namen(x).includes(norm(c.title)))
    .sort((a, b) => Math.abs(jaarVan(a) - c.year) - Math.abs(jaarVan(b) - c.year) || b.popularity - a.popularity);
  if (zelfde.length) return zelfde[0].id;
  // De catalogus gebruikt soms een vertaalde titel; dan alleen bij precies één treffer uit dat jaar
  const jaar = l.filter(x => jaarVan(x) === c.year);
  if (jaar.length === 1) { console.log(`Nakijken: ${c.title} (${c.year}) = ${jaar[0].title || jaar[0].name}, TMDB ${jaar[0].id}`); return jaar[0].id; }
  return null;
}

const p = {}, t = {}, zonder = [];
let mis = 0;
const ids = (...lijsten) => {
  const alle = [...new Map(lijsten.flat().filter(Boolean).sort((a, b) => a.display_priority - b.display_priority).map(x => [x.provider_id, x])).values()];
  // Dezelfde dienst in een andere vorm is dubbelop, zoals "Netflix Kids" of "HBO Max Amazon Channel" naast "Netflix" en "HBO Max"
  const kaal = x => x.provider_name.replace(/ (standard with ads|with ads|kids|amazon channel)$/i, '').replace(/\s/g, '').toLowerCase();
  const vol = x => x.provider_name.replace(/\s/g, '').toLowerCase();
  return alle.filter(x => kaal(x) === vol(x) || !alle.some(y => y !== x && vol(y) === kaal(x)))
    .map(x => { p[x.provider_id] = [x.provider_name, x.logo_path || '']; return x.provider_id; });
};
async function doe(c) {
  try {
    const i = (oud.t[c.id] && oud.t[c.id].i) || await zoek(c);
    if (!i) { zonder.push(`${c.title} (${c.year})`); return; }
    const nl = (await get(`/${c.soort}/${i}/watch/providers`)).results.NL || {}, r = {i};
    const s = ids(nl.flatrate), g = ids(nl.free, nl.ads).filter(x => !s.includes(x)), k = ids(nl.rent, nl.buy);
    if (s.length) r.s = s; if (g.length) r.g = g; if (k.length) r.k = k;
    t[c.id] = r;
  } catch (e) {
    console.log('Mislukt: ' + c.title + ' · ' + e.message);
    if (e.status !== 404) { mis++; if (oud.t[c.id]) { t[c.id] = oud.t[c.id]; for (const x of ['s', 'g', 'k']) for (const n of t[c.id][x] || []) p[n] = p[n] || oud.p[n]; } }
  }
}
const rij = [...titels];
await Promise.all(Array.from({length: 8}, async () => { while (rij.length) await doe(rij.shift()); }));
if (mis > titels.length / 10) { console.error(`${mis} titels mislukt, het oude bestand blijft staan.`); process.exit(1); }

const regels = titels.filter(c => t[c.id]).map(c => JSON.stringify(c.id) + ':' + JSON.stringify(t[c.id]));
writeFileSync(OUT, `{"at":"${new Date().toISOString().slice(0, 10)}",\n"p":${JSON.stringify(p)},\n"t":{\n${regels.join(',\n')}\n}}\n`);
const met = Object.values(t).filter(x => x.s || x.g).length;
console.log(`${regels.length} van ${titels.length} titels gevonden, ${met} te streamen, ${mis} mislukt.`);
if (zonder.length) console.log('Niet gevonden: ' + zonder.join('; '));
