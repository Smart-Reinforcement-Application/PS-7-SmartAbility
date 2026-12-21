// Reward videos and celebrations share the existing reward persistence flow.
import { useRef, useState } from "react";
import { doc, updateDoc, arrayUnion, increment } from "firebase/firestore";
import { db } from "../../firebase";
import { useAuth } from "../../contexts/AuthContext";
import { useNonRepeatingPick } from "../../hooks/useNonRepeatingPick";
import rewardManifest from "../../constants/rewardManifest.json";
import { RHYME_POOL } from "../../constants/rhymes";
import type { Child } from "../../types/child";
import type { RewardLevel, StickerEntry } from "../../types/reward";
import RewardVideoModal from "./RewardVideoModal";
import RewardVideoPlayer from "./RewardVideoPlayer";
import ConfettiBalloons from "./ConfettiBalloons";
import RhymeOverlay from "./RhymeOverlay";
import CakeCuttingParty from "./CakeCuttingParty";

interface RewardEngineProps {
  level: RewardLevel;
  child: Child;
  onComplete: () => void;
}

export default function RewardEngine({ level, child, onComplete }: RewardEngineProps) {
  const { user } = useAuth();
  const pool = (rewardManifest as Record<string, string[]>)["level" + level] || [];
  const { pick, loading } = useNonRepeatingPick(pool, user?.uid ?? "", child.id, level);
  const [celebrating, setCelebrating] = useState(false);
  const [rhyme] = useState(() => RHYME_POOL[Math.floor(Math.random() * RHYME_POOL.length)]);
  const [saveError, setSaveError] = useState(false);
  const hasFiredRef = useRef(false);

  async function claimReward() {
    if (!user || !child.id || !pick || hasFiredRef.current) return;
    hasFiredRef.current = true;
    setSaveError(false);
    try {
      const entry: StickerEntry = {
        id: crypto.randomUUID(),
        level,
        type: "video",
        payload: { level, videoSrc: pick },
        timestamp: Date.now(),
      };
      await updateDoc(doc(db, "parents", user.uid, "children", child.id), {
        stickerSheet: arrayUnion(entry),
        stickerCount: increment(1),
      });
      onComplete();
    } catch (error) {
      console.error("[RewardEngine] Firestore write error:", error);
      hasFiredRef.current = false;
      setSaveError(true);
    }
  }

  function continueFromVideo() {
    if (level === 2 || level === 4 || level === 5) setCelebrating(true);
    else void claimReward();
  }

  if (loading || !pick) {
    return <div className="fixed inset-0 z-50 flex items-center justify-center bg-cream-bg/95" role="status">
      <div className="w-12 h-12 border-4 border-forest-green border-t-transparent rounded-full animate-spin" />
    </div>;
  }

  let presentation;
  if (celebrating && level === 2) {
    presentation = <ConfettiBalloons color={child.favouriteColor} active onContinue={() => void claimReward()} />;
  } else if (celebrating && level === 4 && rhyme) {
    presentation = <RhymeOverlay rhyme={rhyme} onContinue={() => void claimReward()} />;
  } else if (celebrating && level === 5) {
    presentation = <CakeCuttingParty child={child} onComplete={() => void claimReward()} />;
  } else if (level === 1) {
    presentation = <RewardVideoModal videoSrc={pick} label="Level 1 Reward" stamp onContinue={continueFromVideo} />;
  } else {
    presentation = <RewardVideoPlayer src={pick} loop label={"Level " + level + " Reward"} onContinue={continueFromVideo} />;
  }

  return <>{presentation}
    {saveError && <p role="alert" className="fixed bottom-4 left-4 z-[100] rounded-xl bg-white p-4 text-red-800">
      Your reward could not be saved. Please try again.
    </p>}
  </>;
}
