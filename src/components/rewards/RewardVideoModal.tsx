import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { motion } from "framer-motion";
import "./stampCelebration.css";

interface RewardVideoModalProps {
  videoSrc: string;
  label: string;
  stamp?: boolean;
  onContinue: () => void;
}

const muteKey = "yapaway.stampMuted";
function rememberedMute() {
  try { return localStorage.getItem(muteKey) === "true"; }
  catch { return false; }
}

function StampPoppers() {
  return <div className="stamp-poppers" aria-hidden="true">
    {[-1, 1].map(side => <div key={side} className={side === 1 ? "pop-left" : "pop-right"}>
      {["#ffe396", "#f69e9d", "#9ad6ca", "#b3a1ef", "#fff4d1", "#f4bf76"].map((color, index) =>
        <i key={color} style={{
          "--dx": side * (10 + index * 12) + "px",
          "--dy": -(37 + (index % 3) * 22) + "px",
          "--spin": side * (32 + index * 19) + "deg",
          "--delay": (index % 2) * 75 + (side === 1 ? 0 : 135) + "ms",
          backgroundColor: color,
        } as CSSProperties}/>)}
    </div>)}
  </div>;
}

export default function RewardVideoModal({ videoSrc, label, stamp = false, onContinue }: RewardVideoModalProps) {
  const [muted, setMuted] = useState(() => stamp && rememberedMute());
  const [needsTap, setNeedsTap] = useState(false);
  const mutedRef = useRef(muted);
  const videoRef = useRef<HTMLVideoElement>(null);
  const cheerRef = useRef<HTMLAudioElement>(null);
  const playback = useRef({ generation: 0 }).current;

  const play = useCallback(async (sound: boolean) => {
    const video = videoRef.current;
    const cheer = cheerRef.current;
    if (!video) return;
    const current = ++playback.generation;
    video.muted = !sound;
    video.volume = 1;
    const media = [video.play()];
    if (cheer) {
      cheer.pause();
      if (sound) {
        cheer.currentTime = 0;
        cheer.volume = 0.7;
        media.push(cheer.play());
      }
    }
    const results = await Promise.allSettled(media);
    if (current !== playback.generation) return;
    const blocked = sound && results.some(result => result.status === "rejected" && result.reason?.name === "NotAllowedError");
    setNeedsTap(blocked);
    if (blocked) {
      cheer?.pause();
      video.muted = true;
      void video.play().catch(() => {});
    }
  }, [playback]);

  useEffect(() => {
    const previous = document.body.style.overflow;
    const video = videoRef.current;
    const cheer = cheerRef.current;
    document.body.style.overflow = "hidden";
    // Defer until after React's development-only effect replay. The video can loop independently.
    const timer = window.setTimeout(() => void play(!mutedRef.current), 0);
    return () => {
      window.clearTimeout(timer);
      ++playback.generation;
      video?.pause();
      cheer?.pause();
      document.body.style.overflow = previous;
    };
  }, [videoSrc, play, playback]);

  function toggleSound() {
    const enable = muted || needsTap;
    mutedRef.current = !enable;
    setMuted(!enable);
    if (stamp) {
      try { localStorage.setItem(muteKey, String(!enable)); } catch { /* Private browsing may disable storage. */ }
    }
    void play(enable);
  }

  const soundOff = muted || needsTap;
  return <motion.div className="reward-theatre fixed inset-0 z-[60]"
    initial={{ opacity: .95 }} animate={{ opacity: 1 }} transition={{ duration: .2 }}>
    <header className="theatre-heading"><h2>{label}</h2>
      <button type="button" id="video-mute-toggle" aria-pressed={!soundOff} aria-label="Reward sound" onClick={toggleSound}>
        {needsTap ? "Tap for sound" : soundOff ? "Sound off" : "Sound on"}
      </button>
    </header>
    <div className="reward-film-frame">
      <video ref={videoRef} className="theatre-film" src={videoSrc} loop playsInline aria-label={label}/>
      {stamp && <><StampPoppers/><span className="stamp-caption">Yay!</span>
        <audio ref={cheerRef} src="/rewards/audio/stamp-yay.mp3" preload="auto"
          onPlaying={() => { if (videoRef.current) videoRef.current.volume = .22; }}
          onPause={() => { if (videoRef.current) videoRef.current.volume = 1; }}
          onEnded={() => { if (videoRef.current) videoRef.current.volume = 1; }}/>
      </>}
    </div>
    <button className="gold-button" type="button" id="video-continue-btn" onClick={onContinue}>Continue →</button>
  </motion.div>;
}
