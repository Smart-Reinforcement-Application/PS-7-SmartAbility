import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { ANIMALS } from "../src/components/world/worldSettings.ts";
import { petLines, openingPetLine, nextPetLine, welcomeGap } from "../src/components/world/petMessages.ts";
import { createDashboardAudio } from "../src/components/world/dashboardAudio.ts";

class TestPlayer extends EventTarget {
  src = "";
  currentTime = 0;
  paused = true;
  ended = false;
  volume = 1;
  loop = false;
  plays = 0;
  play() { this.plays++; this.ended = false; this.paused = false; return Promise.resolve(); }
  pause() { this.paused = true; }
  finish() { this.ended = true; this.paused = true; this.dispatchEvent(new Event("ended")); }
  removeAttribute() { this.src = ""; }
  load() {}
}

function visit(pet?: "owl" | "cat" | "dog" | "pip") {
  const player = new TestPlayer();
  const audio = createDashboardAudio("village", player as unknown as HTMLAudioElement, () => {}, pet);
  audio.setActive(true);
  return { player, audio };
}

test("Pip interrupts once and resumes the original soundtrack at its previous position", () => {
  const { player, audio } = visit();
  assert.match(player.src, /village\.m4a$/);
  player.currentTime = 3.25;
  audio.greet();
  audio.greet();
  assert.match(player.src, /pip\.wav$/);
  assert.equal(player.plays, 2);
  player.finish();
  assert.match(player.src, /village\.m4a$/);
  assert.equal(player.currentTime, 3.25);
  player.finish();
  audio.retry();
  assert.match(player.src, /weightless-horizon\.mp3$/);
  assert.equal(player.loop, true);
  assert.equal(player.paused, false);
  audio.dispose();
});

test("early scroll retires the intro and the breeze keeps playing when scrolling stops", t => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const { player, audio } = visit();
  audio.greet();
  audio.scroll();
  assert.match(player.src, /pip\.wav$/);
  player.finish();
  assert.match(player.src, /weightless-horizon\.mp3$/);
  assert.equal(player.loop, true);
  const plays = player.plays;
  player.currentTime = 7;
  audio.scroll();
  t.mock.timers.tick(60000);
  assert.equal(player.paused, false);
  assert.equal(player.currentTime, 7);
  assert.equal(player.plays, plays);
  audio.dispose();
});

test("Pip, spoken messages, and mute each yield back to the same breeze position", () => {
  const { player, audio } = visit();
  player.finish();
  player.currentTime = 11;
  audio.greet();
  assert.match(player.src, /pip\.wav$/);
  player.finish();
  assert.equal(player.currentTime, 11);
  audio.read("proud");
  assert.match(player.src, /proud\.mp3$/);
  player.finish();
  assert.match(player.src, /weightless-horizon\.mp3$/);
  assert.equal(player.currentTime, 11);
  audio.setActive(false);
  assert.equal(player.paused, true);
  audio.setActive(true);
  assert.equal(player.paused, false);
  assert.equal(player.loop, true);
  assert.equal(player.currentTime, 11);
  audio.dispose();
});

test("covered dashboards and navigation silence audio", () => {
  const { player, audio } = visit();
  player.currentTime = 1.75;
  audio.setActive(false);
  audio.scroll();
  audio.greet();
  assert.equal(player.paused, true);
  audio.setActive(true);
  assert.equal(player.currentTime, 1.75);
  audio.scroll();
  assert.match(player.src, /weightless-horizon\.mp3$/);
  audio.dispose();
  assert.equal(player.paused, true);
  assert.equal(player.src, "");
});

test("the chosen pet greets once on entry and its spoken message yields to the scene", () => {
  const { player, audio } = visit("owl");
  assert.match(player.src, /pets\/owl\.wav$/);
  player.finish();
  assert.match(player.src, /village\.m4a$/);
  player.currentTime = 2.5;
  audio.read("proud");
  assert.match(player.src, /pet-messages\/owl\/proud\.mp3$/);
  player.finish();
  assert.match(player.src, /village\.m4a$/);
  assert.equal(player.currentTime, 2.5);
  audio.greet();
  assert.match(player.src, /pets\/owl\.wav$/);
  audio.setActive(false);
  audio.setActive(true);
  assert.match(player.src, /village\.m4a$/);
  audio.dispose();
});

test("the first visit and over-ten-hour return get welcomes; active visits rotate encouragement", () => {
  const previous = 1000;
  assert.equal(openingPetLine(0, "hello", previous), "hello");
  assert.equal(openingPetLine(previous, "hello", previous + welcomeGap), "try");
  assert.equal(openingPetLine(previous, "proud", previous + welcomeGap + 1), "back");
  assert.equal(nextPetLine("back"), "try");
  assert.equal(nextPetLine("try"), "proud");
  assert.equal(nextPetLine("fun"), "try");
});

test("cat, dog and fallback Pip each select their own call and speaking voice", () => {
  for (const pet of ["cat", "dog", "pip"] as const) {
    const { player, audio } = visit(pet);
    assert.equal(player.src, "/worlds/audio/pets/" + pet + ".wav");
    audio.read("hello");
    assert.equal(player.src, "/worlds/audio/pet-messages/" + pet + "/hello.mp3");
    player.finish();
    assert.match(player.src, /village\.m4a$/);
    audio.dispose();
  }
});

test("every companion ships a two-second greeting and all eight readable messages", () => {
  for (const pet of [...ANIMALS, "pip"]) {
    const asset = (path: string) => readFileSync(new URL("../public/worlds/audio/" + path, import.meta.url));
    const greeting = asset("pets/" + pet + ".wav");
    assert.equal(greeting.toString("ascii", 0, 4), "RIFF", pet);
    assert.equal(greeting.toString("ascii", 8, 12), "WAVE", pet);
    const data = greeting.indexOf("data");
    assert.ok(data >= 0, pet);
    const bytesPerSecond = greeting.readUInt32LE(28);
    assert.equal(greeting.readUInt32LE(data + 4) / bytesPerSecond, 2, pet);
    for (const line of Object.keys(petLines)) {
      const recording = asset("pet-messages/" + pet + "/" + line + ".mp3");
      assert.ok(recording.length > 1024, pet + "/" + line);
    }
  }
});
