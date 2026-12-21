export const petLines = {
  "hello": "Hello! Welcome to our home!",
  "back": "Welcome back! I missed you.",
  "try": "Let's try one together.",
  "proud": "I'm proud of you for trying!",
  "pace": "Take your time. I'm right here.",
  "little": "Little steps count, too!",
  "again": "Want to practise with me?",
  "fun": "It's fun to play with you!"
} as const;

export type PetLine = keyof typeof petLines;
const encouragements: readonly PetLine[] = ["try", "proud", "pace", "little", "again", "fun"];
export const welcomeGap = 10 * 60 * 60 * 1000;

export function nextPetLine(previous: PetLine): PetLine {
  return encouragements[(encouragements.indexOf(previous) + 1) % encouragements.length];
}

export function openingPetLine(lastSeen: number, previous: PetLine, now: number): PetLine {
  if (!Number.isFinite(lastSeen) || lastSeen <= 0 || lastSeen > now) return "hello";
  return now - lastSeen > welcomeGap ? "back" : nextPetLine(previous);
}

export function personalPetLine(line: PetLine, childName: string) {
  if (line === "hello") return `Hello, ${childName}! Welcome to our home!`;
  if (line === "back") return `Welcome back, ${childName}! I missed you.`;
  return petLines[line];
}
