import { useEffect, useRef, useState } from "react";

export default function SceneVideo({ art, playing }: { art: string; playing: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [failed, setFailed] = useState(false);
  const poster = "/worlds/" + art + "-small.webp";
  useEffect(() => {
    const video = ref.current;
    if (!video || failed) return;
    let active = true;
    function sync() {
      if (!video) return;
      if (playing && !document.hidden) {
        video.muted = true;
        void video.play().catch((error: DOMException) => {
          if (active && error.name !== "AbortError") setFailed(true);
        });
      } else video.pause();
    }
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => {
      active = false;
      document.removeEventListener("visibilitychange", sync);
      video.pause();
    };
  }, [playing, failed]);

  if (failed) return <img alt="" className="scene-art" src={poster}/>;
  return <video ref={ref} className="scene-art" aria-hidden="true" tabIndex={-1} muted loop playsInline
    disablePictureInPicture preload="none" poster={poster} src={"/worlds/video/" + art + ".mp4"}
    onError={() => setFailed(true)}/>;
}
