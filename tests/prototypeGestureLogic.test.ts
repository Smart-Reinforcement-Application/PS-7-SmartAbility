import assert from "node:assert/strict";
import test from "node:test";

import {
  addPrototypeVote,
  evaluatePrototypeScores,
  PROTOTYPE_GESTURE_LABELS,
  stablePrototypeLevel,
} from "../src/components/rewards/prototypeGestureLogic.ts";
import {
  addVote,
  canTriggerReward,
  evaluateGestureFrame,
  normalizeHandLandmarks,
  GESTURE_LABELS,
  GESTURE_V2_REWARD_LEVELS,
  getStableLevel,
} from "../src/components/rewards/scannerLogic.ts";

test("prototype model indices retain the approved semantic mapping", () => {
  assert.deepEqual(PROTOTYPE_GESTURE_LABELS, ["1", "2", "3", "4", "background"]);
  assert.deepEqual(GESTURE_LABELS, ["1", "2", "3", "4", "background"]);

  for (const [index, label] of PROTOTYPE_GESTURE_LABELS.entries()) {
    const scores = [0.01, 0.01, 0.01, 0.01, 0.01];
    scores[index] = 0.96;
    const result = evaluatePrototypeScores(scores);
    assert.ok(result);
    assert.equal(result.label, label);
    assert.equal(result.candidate, label === "background" ? null : Number(label));
  }
});

test("prototype score filtering rejects weak or ambiguous gesture candidates", () => {
  assert.equal(evaluatePrototypeScores([0.45, 0.43, 0.04, 0.04, 0.04])?.candidate, null);
  assert.equal(evaluatePrototypeScores([0.76, 0.08, 0.06, 0.05, 0.05])?.candidate, null);
  assert.equal(evaluatePrototypeScores([0.9, 0.1, 0.0, 0.0]) , null);
});

test("prototype stability requires nine matching votes and never returns level five", () => {
  let votes: Array<1 | 2 | 3 | 4 | null> = [];
  for (let index = 0; index < 8; index += 1) votes = addPrototypeVote(votes, 3);
  assert.equal(stablePrototypeLevel(votes), null);
  votes = addPrototypeVote(votes, 3);
  assert.equal(stablePrototypeLevel(votes), 3);
  assert.equal(stablePrototypeLevel(Array.from({ length: 12 }, () => null)), null);
});

test("background and missing-hand frames cannot produce a stable reward level", () => {
  assert.equal(evaluatePrototypeScores([0.01, 0.01, 0.01, 0.01, 0.96])?.candidate, null);
  const missingHandVotes = Array.from({ length: 12 }, () => null) as Array<1 | 2 | 3 | 4 | null>;
  assert.equal(getStableLevel(missingHandVotes, GESTURE_V2_REWARD_LEVELS), null);
});

test("the reward guard prevents duplicate and cooldown triggers", () => {
  assert.equal(canTriggerReward(4, false, 0, 100), true);
  assert.equal(canTriggerReward(4, true, 0, 100), false);
  assert.equal(canTriggerReward(4, false, 101, 100), false);
  assert.equal(canTriggerReward(null, false, 0, 100), false);
});

const backgroundScores = [0.01, 0.01, 0.01, 0.01, 0.96];
const openPalm = { categoryName: "Open_Palm", score: 0.68 };

function rightPalm() {
  const xy = [
    [0.50, 0.88],
    [0.60, 0.76], [0.69, 0.68], [0.77, 0.54], [0.85, 0.47],
    [0.65, 0.49], [0.69, 0.32], [0.70, 0.22], [0.71, 0.12],
    [0.52, 0.47], [0.52, 0.29], [0.52, 0.18], [0.52, 0.06],
    [0.41, 0.49], [0.39, 0.31], [0.37, 0.22], [0.36, 0.13],
    [0.32, 0.55], [0.28, 0.42], [0.25, 0.35], [0.22, 0.26],
  ];
  return xy.map(([x, y]) => ({ x, y, z: 0 }));
}

test("a clear full palm on either hand reaches Level 5 after nine matching frames", () => {
  const right = rightPalm();
  const left = right.map(point => ({ ...point, x: 1 - point.x }));
  for (const [side, hand] of [["Right", right], ["Left", left]] as const) {
    const frame = evaluateGestureFrame(backgroundScores, hand, openPalm, side);
    assert.equal(frame.kind, "candidate");
    if (frame.kind !== "candidate") throw new Error("Expected a palm candidate");
    assert.equal(frame.level, 5);
    assert.equal(frame.confidence, openPalm.score);
    let votes: Parameters<typeof addVote>[0] = [];
    for (let i = 0; i < 8; i++) votes = addVote(votes, frame.level);
    assert.equal(getStableLevel(votes), null);
    assert.equal(getStableLevel(addVote(votes, frame.level)), 5);
  }
  assert.equal(getStableLevel([5, 3, 5, 3, 5, 3, 5, 3, 5, 3, 5, 3]), null);
  assert.equal(canTriggerReward(5, true, 0, 4000), false);
  assert.equal(canTriggerReward(5, false, 5000, 4000), false);
});

test("background alone, weak palms, missing hands and invalid input cannot select 5", () => {
  const hand = rightPalm();
  for (const category of [undefined, { categoryName: "None", score: 1 },
    { ...openPalm, score: 0.55 }, { ...openPalm, score: NaN }]) {
    assert.equal(evaluateGestureFrame(backgroundScores, hand, category, "Right").kind, "background");
  }
  assert.equal(evaluateGestureFrame(backgroundScores, [], openPalm, "Right").kind, "background");
  assert.equal(evaluateGestureFrame(backgroundScores, hand, openPalm, undefined).kind, "background");
  assert.equal(evaluateGestureFrame([NaN, 0, 0, 0, 1], hand, openPalm, "Right").kind, "background");
  assert.equal(evaluateGestureFrame([], hand, openPalm, "Right").kind, "background");
  hand[3].z = NaN;
  assert.equal(normalizeHandLandmarks(hand), null);
});

test("the back of a hand, clipped fingers, tucked thumb and OK pinch are rejected as palms", () => {
  const hand = rightPalm();
  assert.equal(evaluateGestureFrame(backgroundScores, hand, openPalm, "Left").kind, "background");
  for (const [index, point] of [[12, { x: 0.5, y: -0.1, z: 0 }], [4, hand[5]], [4, hand[8]], [20, hand[0]]] as const) {
    const partial = rightPalm();
    partial[index] = point;
    assert.equal(evaluateGestureFrame(backgroundScores, partial, openPalm, "Right").kind, "background");
  }
});

test("the four V2 gestures retain their levels and conflicting recognizers never award twice", () => {
  for (const level of GESTURE_V2_REWARD_LEVELS) {
    const scores = GESTURE_LABELS.map(label => label === String(level) ? 0.96 : 0.01);
    const frame = evaluateGestureFrame(scores, rightPalm(), { categoryName: "None", score: 0.9 }, "Right");
    assert.equal(frame.kind === "candidate" && frame.level, level);
    assert.equal(evaluateGestureFrame(scores, rightPalm(), openPalm, "Right").kind, "background");
  }
});
