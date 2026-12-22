// Build engraved-map data for a Vox-style scene.
// Usage (one time):  mkdir mapbuild && cd mapbuild && npm init -y && npm i d3-geo topojson-client world-atlas
//                    cp <skill>/scripts/build_map.mjs . && node build_map.mjs map.config.json out.json
//
// map.config.json example:
// {
//   "width": 1920, "height": 1080,          // overview frame = camera zoom 1
//   "center": [35, 8],                        // lon, lat in the middle of the overview
//   "rotate": -170,                           // optional: centre longitude for maps that cross the date line
//                                             // (then "center" is [0, lat]); e.g. Russia + Alaska
//   "scale": 560,                             // d3 mercator scale (bigger = closer)
//   "resolution": "50m",                      // 110m | 50m | 10m
//   "highlight": { "egypt": 818 },            // name -> ISO numeric id (countries-*.json ids)
//   "parts": { "alaska": [840, [-180, 50, -129, 75], [170, 50, 180, 56]] }, // one part of a country:
//                                             // only its polygons whose centre falls in one of the lon/lat boxes
//   "routes": { "cape": [[-0.1,51.5], ...] }, // lon/lat waypoints, smoothed later in React
//   "points": { "london": [-0.1, 51.5] }
// }
// Output: { width, height, land, countries:{name:path}, routes:{name:[[x,y]...]}, points:{name:[x,y]},
//           graticule:{lon:[{x}], lat:[{y}]} } — every coordinate is in overview pixels.
import fs from "node:fs";
import { createRequire } from "node:module";
import { geoMercator, geoPath } from "d3-geo";
import { feature, merge } from "topojson-client";

const require = createRequire(import.meta.url);
const cfg = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const out = process.argv[3] || "map.json";
const res = cfg.resolution || "50m";
const W = cfg.width || 1920, H = cfg.height || 1080;
const pad = cfg.pad ?? 1.6; // keep land this many frames around the overview for camera moves

const proj = geoMercator().rotate([-(cfg.rotate || 0), 0]).center(cfg.center).scale(cfg.scale).translate([W / 2, H / 2])
  .clipExtent([[-W * pad, -H * pad], [W * (1 + pad), H * (1 + pad)]]);
const path = geoPath(proj).digits(1);

const landTopo = require(`world-atlas/land-${res}.json`);
const ctrTopo = require(`world-atlas/countries-${res}.json`);
const land = path(feature(landTopo, landTopo.objects.land));

const countries = {};
for (const [name, id] of Object.entries(cfg.highlight || {})) {
  const geoms = ctrTopo.objects.countries.geometries.filter((g) => Number(g.id) === Number(id));
  if (!geoms.length) { console.warn("no country", name, id); continue; }
  countries[name] = path(merge(ctrTopo, geoms));
}
for (const [name, [id, ...boxes]] of Object.entries(cfg.parts || {})) {
  const geoms = ctrTopo.objects.countries.geometries.filter((g) => Number(g.id) === Number(id));
  const f = feature(ctrTopo, { type: "GeometryCollection", geometries: geoms });
  const polys = f.features.flatMap((ft) => (ft.geometry.type === "Polygon" ? [ft.geometry.coordinates] : ft.geometry.coordinates));
  const keep = polys.filter((poly) => {
    const ring = poly[0];
    const lo = ring.reduce((a, p) => a + p[0], 0) / ring.length, la = ring.reduce((a, p) => a + p[1], 0) / ring.length;
    return boxes.some(([x0, y0, x1, y1]) => lo >= x0 && lo <= x1 && la >= y0 && la <= y1);
  });
  if (!keep.length) { console.warn("no polygons for part", name); continue; }
  countries[name] = path({ type: "MultiPolygon", coordinates: keep });
}
const r1 = (v) => Math.round(v * 10) / 10;
const routes = {};
for (const [name, pts] of Object.entries(cfg.routes || {})) routes[name] = pts.map((p) => proj(p).map(r1));
const points = {};
for (const [name, p] of Object.entries(cfg.points || {})) points[name] = proj(p).map(r1);

// graticule every N degrees, as straight screen lines (mercator keeps them straight)
const step = cfg.graticule || 10;
const lon = [], lat = [];
for (let x = -180; x <= 180; x += step) lon.push(r1(proj([x, 0])[0]));
for (let y = -70; y <= 70; y += step) lat.push(r1(proj([0, y])[1]));

fs.writeFileSync(out, JSON.stringify({ width: W, height: H, land, countries, routes, points, graticule: { lon, lat } }));
console.log("wrote", out, (fs.statSync(out).size / 1024).toFixed(0) + " KB");
