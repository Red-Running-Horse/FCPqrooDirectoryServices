import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { RETAINED_PROPERTIES, optimizeGeoJson } from "../scripts/optimize-geojson.mjs";

const source = readFileSync(new URL("../public/regional-highways.geojson", import.meta.url), "utf8");
const data = JSON.parse(source);

const FEATURE_COUNT = 5114;
const SHARED_ENDPOINTS = 3091;

const LNG_RANGE = [-90, -86];
const LAT_RANGE = [18, 22];

test("keeps the collection shape Leaflet loads", () => {
  assert.equal(data.type, "FeatureCollection");
  assert.equal(data.name, "regional-highways");
  assert.equal(data.crs.properties.name, "urn:ogc:def:crs:OGC:1.3:CRS84");
  assert.ok(Array.isArray(data.features));
});

test("keeps every exported road feature with a drawable LineString", () => {
  assert.equal(data.features.length, FEATURE_COUNT);
  for (const feature of data.features) {
    assert.equal(feature.type, "Feature");
    assert.equal(feature.geometry.type, "LineString");
    assert.ok(feature.geometry.coordinates.length >= 2);
    for (const point of feature.geometry.coordinates) {
      assert.equal(point.length, 2);
      const [lng, lat] = point;
      assert.ok(Number.isFinite(lng) && lng > LNG_RANGE[0] && lng < LNG_RANGE[1], String(lng));
      assert.ok(Number.isFinite(lat) && lat > LAT_RANGE[0] && lat < LAT_RANGE[1], String(lat));
    }
  }
});

// Road labels were removed from the map (user directive — the text read as
// tappable UI), but the export keeps NOMBRE/TIPO_VIAL: they document the
// roads and would feed a future, better label design.
test("keeps only the properties the map reads", () => {
  for (const feature of data.features) {
    assert.deepEqual(Object.keys(feature.properties), RETAINED_PROPERTIES);
    assert.equal(typeof feature.properties.NOMBRE, "string");
    assert.equal(typeof feature.properties.TIPO_VIAL, "string");
  }
});

test("keeps the shared endpoints that join street pieces", () => {
  const key = ([lng, lat]) => `${lng.toFixed(6)},${lat.toFixed(6)}`;
  const ends = new Map();
  for (const { geometry } of data.features) {
    for (const point of [geometry.coordinates[0], geometry.coordinates.at(-1)]) {
      const end = key(point);
      ends.set(end, (ends.get(end) ?? 0) + 1);
    }
  }
  const shared = [...ends.values()].filter((count) => count > 1).length;
  assert.equal(shared, SHARED_ENDPOINTS);
});

test("stays optimized: re-running the optimizer changes nothing", () => {
  assert.equal(JSON.stringify(optimizeGeoJson(data)), source);
});
