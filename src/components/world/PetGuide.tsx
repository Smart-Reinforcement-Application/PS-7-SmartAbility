import { useEffect, useId, useRef, useState } from "react";
import type { FavouriteAnimal } from "../../types/child";
import { Companion } from "./World";
import { nextPetLine, openingPetLine, personalPetLine, petLines, welcomeGap, type PetLine } from "./petMessages";

interface Props {
  parentId: string;
  childId: string;
  childName: string;
  animal?: FavouriteAnimal;
  petName?: string;
  onGreet: () => void;
  onListen: (line: PetLine) => void;
  soundsEnabled: boolean;
}

function readVisit(key: string): { seen: number; line: PetLine } {
  try {
    const value = JSON.parse(localStorage.getItem(key) ?? "null");
    if (value && Number.isFinite(value.seen) && Object.hasOwn(petLines, value.line)) return value;
  } catch { /* The visible greeting also works without device storage. */ }
  return { seen: 0, line: "hello" };
}

export default function PetGuide({ parentId, childId, childName, animal, petName, onGreet, onListen, soundsEnabled }: Props) {
  const key = "yapaway.petVisit." + encodeURIComponent(parentId) + "/" + encodeURIComponent(childId);
  const [line, setLine] = useState<PetLine>(() => {
    const saved = readVisit(key);
    return openingPetLine(saved.seen, saved.line, Date.now());
  });
  const lastSeen = useRef(Date.now());
  const bubble = useId();
  const name = petName?.trim() || (animal ? animal[0].toUpperCase() + animal.slice(1) : "Pip");

  useEffect(() => {
    function markVisit(force: boolean) {
      if (document.hidden) return;
      const now = Date.now();
      const elapsed = now - lastSeen.current;
      if (!force && elapsed >= 0 && elapsed < 1000) return;
      const current = elapsed > welcomeGap ? "back" : line;
      if (current !== line) setLine(current);
      lastSeen.current = now;
      try { localStorage.setItem(key, JSON.stringify({ seen: now, line: current })); } catch { /* Storage is optional. */ }
    }
    const onActivity = () => markVisit(false);
    markVisit(true);
    window.addEventListener("pointerdown", onActivity, { passive: true });
    window.addEventListener("keydown", onActivity);
    window.addEventListener("scroll", onActivity, { passive: true });
    window.addEventListener("focus", onActivity);
    document.addEventListener("visibilitychange", onActivity);
    return () => {
      window.removeEventListener("pointerdown", onActivity);
      window.removeEventListener("keydown", onActivity);
      window.removeEventListener("scroll", onActivity);
      window.removeEventListener("focus", onActivity);
      document.removeEventListener("visibilitychange", onActivity);
    };
  }, [key, line]);

  return <div className="pet-guide">
    <button type="button" className="pet-button" aria-label={`Talk to ${name}`} aria-controls={bubble}
      onPointerEnter={event => { if (event.pointerType === "mouse") onGreet(); }}
      onClick={() => { onGreet(); setLine(nextPetLine); }}>
      <span className="pet-portrait" aria-hidden="true"><Companion animal={animal}/></span>
    </button>
    <div className="pet-bubble" id={bubble}>
      <strong className="pet-name">{name}</strong>
      <p aria-live="polite" aria-atomic="true">{personalPetLine(line, childName)}</p>
      <button type="button" data-pet-listen disabled={!soundsEnabled}
        title={soundsEnabled ? "Hear this message" : "Turn on dashboard sounds to listen"}
        onClick={() => onListen(line)}><span aria-hidden="true">▷</span> Listen</button>
    </div>
  </div>;
}
