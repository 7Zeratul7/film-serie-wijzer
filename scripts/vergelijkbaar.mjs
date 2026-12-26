// Zoekt per titel welke andere titels uit de catalogus erop lijken, voor "Meer zoals dit", en schrijft vergelijkbaar.json.
// Bron: de aanbevelingen en trefwoorden van TMDB. Aanbevelingen blijven binnen films of binnen series; via de trefwoorden
// vinden films en series elkaar. Draait na kijkaanbod.mjs, want de TMDB-nummers komen uit kijkaanbod.json.
import {readFileSync, writeFileSync, existsSync} from 'node:fs';
import {titels, get} from './tmdb.mjs';

const OUT = 'vergelijkbaar.json', BLADEN = 3, MAX = 50, MIN = 8;
const nummers = JSON.parse(readFileSync('kijkaanbod.json', 'utf8')).t;
const lijst = titels.filter(c => nummers[c.id]).map(c => ({...c, i: nummers[c.id].i}));
const plek = new Map(lijst.map((c, n) => [c.soort + c.i, n]));

let mis = 0;
async function doe(c) {
  c.tips = []; c.woorden = [];
  try {
    const d = await get(`/${c.soort}/${c.i}`, {append_to_response: 'recommendations,keywords'});
    c.woorden = (d.keywords.keywords || d.keywords.results || []).map(k => k.id);
    const r = d.recommendations, alle = [...r.results];
    for (let page = 2; page <= Math.min(BLADEN, r.total_pages); page++) alle.push(...(await get(`/${c.soort}/${c.i}/recommendations`, {page})).results);
    c.tips = alle.map(x => x.id);
  } catch (e) { mis++; console.log('Mislukt: ' + c.title + ' · ' + e.message); }
}
const rij = [...lijst];
await Promise.all(Array.from({length: 8}, async () => { while (rij.length) await doe(rij.shift()); }));
if (mis > lijst.length / 10) { console.error(`${mis} titels mislukt, ${existsSync(OUT) ? 'het oude bestand blijft staan' : 'er is geen bestand gemaakt'}.`); process.exit(1); }

// Aanbevelingen tellen in beide richtingen; hoger in de lijst weegt zwaarder
const tip = lijst.map(() => new Map());
lijst.forEach((c, a) => c.tips.forEach((i, rang) => {
  const b = plek.get(c.soort + i); if (b === undefined || b === a) return;
  const w = 1 - rang / (BLADEN * 20) * .6;
  tip[a].set(b, (tip[a].get(b) || 0) + w); tip[b].set(a, (tip[b].get(a) || 0) + w * .6);
}));
// Trefwoorden: een zeldzaam gedeeld woord zegt meer dan een algemeen woord
const df = {};
for (const c of lijst) for (const k of c.woorden) df[k] = (df[k] || 0) + 1;
const gewicht = k => Math.log(lijst.length / df[k]) ** 2;
const lengte = lijst.map(c => Math.sqrt(c.woorden.reduce((s, k) => s + gewicht(k), 0)) + 4);
const woord = (a, b) => { const B = new Set(lijst[b].woorden); return lijst[a].woorden.reduce((s, k) => s + (B.has(k) ? gewicht(k) : 0), 0) / (lengte[a] * lengte[b]); };

// Per titel om en om: plaats in de lijst n, sterkte van 1 tot 99
const t = lijst.map((c, a) => lijst.map((_, b) => a === b ? [b, 0] : [b, Math.min(99, Math.round((tip[a].get(b) || 0) * 45 + woord(a, b) * 60))])
  .filter(x => x[1] >= MIN).sort((x, y) => y[1] - x[1]).slice(0, MAX).flat());
writeFileSync(OUT, `{"n":${JSON.stringify(lijst.map(c => c.id))},\n"t":[\n${t.map(x => JSON.stringify(x)).join(',\n')}\n]}\n`);
const aantal = t.map(x => x.length / 2).sort((a, b) => a - b);
console.log(`Vergelijkbaar: ${lijst.length} titels, meestal ${aantal[aantal.length >> 1]} per titel, ${aantal.filter(x => x < 5).length} met minder dan 5, ${mis} mislukt.`);
