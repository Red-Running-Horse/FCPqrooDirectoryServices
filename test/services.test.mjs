import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import services, { TRADES } from "../app/services.mjs";

const TRADE_IDS = new Set(TRADES.map((trade) => trade.id));

test("services data validates: contact-first, bilingual, slug ids, optional location", () => {
  const ids = new Set();
  for (const service of services) {
    assert.match(service.id, /^[a-z0-9][a-z0-9-]*$/, `${service.id}: slug`);
    assert.ok(!ids.has(service.id), `${service.id}: duplicate`);
    ids.add(service.id);
    assert.ok(TRADE_IDS.has(service.trade), `${service.id}: unknown trade ${service.trade}`);
    for (const language of ["es", "en"]) {
      assert.ok(service.title?.[language]?.trim(), `${service.id}: title.${language}`);
      assert.ok(service.description?.[language]?.trim(), `${service.id}: description.${language}`);
    }
    assert.ok(service.phone || service.email, `${service.id}: phone or email required`);
    if (service.phone) assert.match(service.phone, /^\+?[0-9 ()-]+$/, `${service.id}: phone shape`);
    if (service.sourceUrl) assert.ok(service.sourceUrl.startsWith("https://"), `${service.id}: sourceUrl https`);
    if (service.location?.placeId) assert.ok(typeof service.location.placeId === "string");
    if (service.location?.latitude !== undefined) {
      assert.ok(Number.isFinite(service.location.latitude) && Number.isFinite(service.location.longitude), `${service.id}: coords finite`);
    }
    if (service.image) {
      assert.match(service.image.url, /^\/img\/servicios\/[a-z0-9][a-z0-9-]*\.webp$/, `${service.id}: image url`);
      for (const language of ["es", "en"]) assert.ok(service.image.alt?.[language]?.trim(), `${service.id}: image alt ${language}`);
    }
    assert.ok(["verified", "unverified"].includes(service.status), `${service.id}: status`);
    assert.ok(typeof service.lastUpdated === "string", `${service.id}: lastUpdated`);
    assert.ok(!service.contactNote?.includes("</"), `${service.id}: contactNote is internal text only`);
  }
});

test("the /servicios page renders every service with direct contact actions", () => {
  const page = readFileSync(new URL("../app/servicios/page.js", import.meta.url), "utf8");
  assert.match(page, /import services, \{ TRADES \} from "\.\.\/services\.mjs";/, "data-driven from services.mjs");
  assert.match(page, /href=\{`tel:\$\{digits\(service\.phone\)\}`\}/, "call action");
  assert.match(page, /https:\/\/wa\.me\/\$\{wa\}/, "WhatsApp action");
  assert.match(page, /mailto:\$\{service\.email\}/, "email action");
  assert.match(page, /"@type":\s*"Service"/, "schema.org Service JSON-LD");
  assert.match(page, /className="services-list"/, "card list renders");
});
