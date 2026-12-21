import type { RewardLevel } from "../../types/reward";

export const SCANNER_CONFIG = {
  minConfidence: 0.8,
  minMargin: 0.12,
  windowSize: 12,
  minVoteRatio: 0.75,
  cooldownMs: 2000,
  writtenInputSize: 64,
  guideInsetRatio: 0.12,
} as const;

/** V2 stays five-way. Its last output is background, never the Level 5 reward. */
export const GESTURE_LABELS = ["1", "2", "3", "4", "background"] as const;
/** Retained only for the explicit legacy-model rollback profile. */
export const LEGACY_GESTURE_LABELS = ["1", "2", "3", "4", "5", "background"] as const;
export const GESTURE_V2_REWARD_LEVELS = [1, 2, 3, 4] as const;
export const ALL_REWARD_LEVELS = [1, 2, 3, 4, 5] as const;
export const WRITTEN_DIGIT_LABELS = ["1", "2", "3", "4", "5", "background", "unclear"] as const;
export const MNIST_WRITTEN_DIGIT_LABELS = ["1", "2", "3", "4", "5"] as const;

export const MNIST_WRITTEN_SCORE_CONFIG = {
  minConfidence: 0.7,
  minMargin: SCANNER_CONFIG.minMargin,
} as const;

export type ScannerMode = "gesture" | "written";
export type FrameDecision =
  | { kind: "candidate"; level: RewardLevel; confidence: number; margin: number }
  | { kind: "background" }
  | { kind: "unclear" }
  | { kind: "uncertain"; confidence: number; margin: number };

type ScoreThresholds = {
  minConfidence: number;
  minMargin: number;
};

/** Converts a custom model's ordered output scores into a safe scanner decision. */
export function evaluateScores(
  labels: readonly string[],
  scores: readonly number[],
  thresholds: ScoreThresholds = SCANNER_CONFIG,
): FrameDecision {
  const ranked = scores
    .map((probability, index) => ({ label: labels[index] ?? "unknown", probability }))
    .sort((first, second) => second.probability - first.probability);
  const top = ranked[0];
  const runnerUp = ranked[1];

  if (!top || !Number.isFinite(top.probability)) {
    return { kind: "uncertain", confidence: 0, margin: 0 };
  }

  if (top.label === "background") return { kind: "background" };
  if (top.label === "unclear") return { kind: "unclear" };

  const level = Number(top.label);
  const margin = top.probability - (runnerUp?.probability ?? 0);
  if (
    !Number.isInteger(level) ||
    level < 1 ||
    level > 5 ||
    top.probability < thresholds.minConfidence ||
    margin < thresholds.minMargin
  ) {
    return { kind: "uncertain", confidence: top.probability, margin };
  }

  return { kind: "candidate", level: level as RewardLevel, confidence: top.probability, margin };
}

type HandPoint = { x: number; y: number; z: number };
type GestureCategory = { categoryName: string; score: number };

const PALM_CONFIG = {
  minConfidence: 0.58,
  minThumbClearance: 0.4,
  minTipSeparation: 0.55,
} as const;

function isVisibleOpenPalm(hand: readonly HandPoint[], handedness?: string): boolean {
  if (hand.some(({ x, y }) => !(x >= 0 && x <= 1 && y >= 0 && y <= 1))) return false;

  const wrist = hand[0];
  const thumb = hand[4];
  const indexBase = hand[5];
  const littleBase = hand[17];
  // On the unmirrored frame, the winding of the knuckles reverses for the back of a hand.
  const cross = (indexBase.x - wrist.x) * (littleBase.y - wrist.y)
    - (indexBase.y - wrist.y) * (littleBase.x - wrist.x);
  const facing = handedness === "Left" ? cross > 0 : handedness === "Right" && cross < 0;
  const distance = (a: HandPoint, b: HandPoint) => Math.hypot(a.x - b.x, a.y - b.y);
  const palmWidth = distance(indexBase, littleBase);
  // Only validate a model-proposed palm. Reject a folded finger or a pinched OK sign.
  const folded = [8, 12, 16, 20].some(tip => distance(wrist, hand[tip]) <= distance(wrist, hand[tip - 2]));
  if (folded) return false;
  return facing && palmWidth > 0
    && distance(thumb, indexBase) >= PALM_CONFIG.minThumbClearance * palmWidth
    && distance(thumb, hand[8]) >= PALM_CONFIG.minTipSeparation * palmWidth;
}

/** MediaPipe supplies one top gesture alongside the landmarks classified by V2. */
export function evaluateGestureFrame(
  scores: readonly number[],
  hand: readonly HandPoint[],
  gesture: GestureCategory | undefined,
  handedness: string | undefined,
): FrameDecision {
  if (hand.length !== 21 || scores.length !== GESTURE_LABELS.length
    || scores.some(score => !Number.isFinite(score) || score < 0 || score > 1)) {
    return { kind: "background" };
  }
  const v2 = evaluateScores(GESTURE_LABELS, scores);
  if (gesture?.categoryName !== "Open_Palm") return v2;

  const confidence = gesture.score;
  // The remaining probability bounds the runner-up even when only the top label is exposed.
  const margin = confidence - (1 - confidence);
  if (!Number.isFinite(confidence) || confidence > 1 || confidence < PALM_CONFIG.minConfidence
    || margin < SCANNER_CONFIG.minMargin || v2.kind === "candidate" || !isVisibleOpenPalm(hand, handedness)) {
    return { kind: "background" };
  }
  return { kind: "candidate", level: 5, confidence, margin };
}

export function addVote(window: Array<RewardLevel | null>, vote: RewardLevel | null): Array<RewardLevel | null> {
  return [...window, vote].slice(-SCANNER_CONFIG.windowSize);
}

export function getStableLevel(
  window: Array<RewardLevel | null>,
  supportedLevels: readonly RewardLevel[] = ALL_REWARD_LEVELS,
): RewardLevel | null {
  const minimumVotes = Math.ceil(SCANNER_CONFIG.windowSize * SCANNER_CONFIG.minVoteRatio);
  if (window.length < minimumVotes) return null;

  for (const level of supportedLevels) {
    const votes = window.filter((vote) => vote === level).length;
    if (votes >= minimumVotes && votes / window.length >= SCANNER_CONFIG.minVoteRatio) return level;
  }

  return null;
}

/** Shared duplicate/cooldown guard used before invoking a reward callback. */
export function canTriggerReward(
  stableLevel: RewardLevel | null,
  hasAlreadyTriggered: boolean,
  cooldownUntil: number,
  now: number,
): stableLevel is RewardLevel {
  return stableLevel !== null && !hasAlreadyTriggered && now >= cooldownUntil;
}

/** Normalizes 21 MediaPipe landmarks around the wrist and palm size. */
export function normalizeHandLandmarks(landmarks: readonly HandPoint[]): number[] | null {
  if (landmarks.length !== 21 || landmarks.some(({ x, y, z }) => !Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z))) return null;

  const wrist = landmarks[0];
  const middleMcp = landmarks[9];
  const scale = Math.hypot(middleMcp.x - wrist.x, middleMcp.y - wrist.y, middleMcp.z - wrist.z);
  if (!Number.isFinite(scale) || scale < 0.0001) return null;

  return landmarks.flatMap((landmark) => [
    (landmark.x - wrist.x) / scale,
    (landmark.y - wrist.y) / scale,
    (landmark.z - wrist.z) / scale,
  ]);
}
