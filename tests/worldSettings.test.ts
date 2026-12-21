import assert from "node:assert/strict";
import test from "node:test";
import { ANIMALS, childWorld, gardenGrowth, WORLDS } from "../src/components/world/worldSettings.ts";
import type { Child, StickerTheme } from "../src/types/child.ts";

test("every saved world selects its own scene and activity station", () => {
  for (const theme of Object.keys(WORLDS) as StickerTheme[]) {
    const world = childWorld({ stickerTheme: theme, favouriteAnimal: "owl", favouriteColor: "#639edc" });
    assert.equal(world.art, WORLDS[theme].art);
    assert.equal(world.station, WORLDS[theme].station);
    assert.equal(world.accent, "#639edc");
    assert.equal(world.companion, "owl");
  }
});

test("dinosaur is a forest variant and remains a companion in other worlds", () => {
  assert.equal(childWorld({ stickerTheme: "forest", favouriteAnimal: "dinosaur" }).art, "dinosaur");
  for (const animal of ANIMALS) {
    const world = childWorld({ stickerTheme: "ocean", favouriteAnimal: animal });
    assert.equal(world.art, "ocean");
    assert.equal(world.companion, animal);
  }
});

test("old or malformed preferences have a usable village fallback", () => {
  const missing = childWorld({});
  const malformed = childWorld({ stickerTheme: "constructor", favouriteAnimal: "dragon",
    favouriteColor: "not-a-colour", gardenStage: "missing" } as unknown as Child);
  assert.deepEqual(malformed, missing);
  assert.equal(missing.art, "village");
  assert.equal(missing.companion, undefined);
  assert.equal(missing.stage, 0);
});

const entry = (level: 1 | 2 | 3 | 4 | 5, id = "a") => ({ level, id, type: "stamp" as const, payload: {}, timestamp: 0 });

test("every collected level grows the garden, including a first Level 5", () => {
  for (const [i, points] of [1, 1, 2, 3, 4].entries()) {
    const level = (i + 1) as 1 | 2 | 3 | 4 | 5;
    const result = childWorld({ stickerSheet: [entry(level)] });
    assert.equal(result.points, points);
    assert.ok(result.stage > 0);
  }
  assert.equal(childWorld({ gardenStage: "fullTree" }).points, 0);
  assert.equal(childWorld({ gardenStage: "fullTree" }).stage, 0);
});

test("history is counted once and older count-only stickers each earn one point", () => {
  const child = { stickerSheet: [entry(3), entry(5, "b")], stickerCount: 2 };
  assert.deepEqual(gardenGrowth(child), { count: 2, points: 6, stage: 2, nextAt: 8 });
  assert.equal(gardenGrowth({ ...child, stickerCount: 4 }).points, 8);
  assert.equal(gardenGrowth({ ...child, stickerCount: 0 }).points, 6);
  assert.deepEqual(gardenGrowth({stickerCount: 26}), { count: 26, points: 26, stage: 6, nextAt: undefined });
});
