import type { FavouriteAnimal } from "../../types/child";
import type { PetLine } from "./petMessages";

type Track = "intro" | "pet" | "message" | "breeze";

// One player owns the dashboard speaker. The scenery can keep moving while a
// greeting interrupts its original soundtrack, and looping the picture is silent.
export function createDashboardAudio(art: string, player: HTMLAudioElement, onBlocked: (blocked: boolean) => void, pet?: FavouriteAnimal | "pip") {
  const sources = {
    intro: "/worlds/audio/" + art + ".m4a",
    pet: "/worlds/audio/pets/" + (pet ?? "pip") + ".wav",
    breeze: "/worlds/audio/weightless-horizon.mp3",
  };
  let track: Track | null = null;
  let active = false;
  let introFinished = false;
  let introPosition = 0;
  let greeting = false;
  let entryGreeting = Boolean(pet);
  let message: PetLine | null = null;
  let breezePosition = 0;
  let breezeFailed = false;
  let pending = false;
  let revision = 0;

  function select(next: Track | null) {
    if (track !== next) {
      if (track === "intro" && !introFinished) introPosition = player.currentTime;
      if (track === "breeze") breezePosition = player.currentTime;
      ++revision;
      pending = false;
      player.pause();
      track = next;
      if (next) {
        player.loop = next === "breeze";
        player.src = next === "message" ? "/worlds/audio/pet-messages/" + (pet ?? "pip") + "/" + message + ".mp3" : sources[next];
        player.currentTime = next === "intro" ? introPosition : next === "breeze" ? breezePosition : 0;
      }
    }
    if (!next || pending || !player.paused) return;
    const attempt = ++revision;
    pending = true;
    void player.play().then(() => {
      if (revision === attempt) onBlocked(false);
    }).catch((error: unknown) => {
      if (revision !== attempt) return;
      if (error instanceof DOMException && error.name === "NotAllowedError") {
        // A blocked hover must never turn into a surprise greeting on a later tap.
        if (track === "pet") greeting = false;
        onBlocked(true);
      }
    }).finally(() => {
      if (revision === attempt) pending = false;
    });
  }

  function sync() {
    if (!active) select(null);
    else if (message) select("message");
    else if (entryGreeting || greeting) select("pet");
    else if (!introFinished) select("intro");
    else select(breezeFailed ? null : "breeze");
  }

  function finished() {
    if (track === "intro") introFinished = true;
    if (track === "pet") { greeting = false; entryGreeting = false; }
    if (track === "message") message = null;
    sync();
  }
  function onEnded() { if (player.ended) finished(); }
  function onError() {
    if (!player.error || !track) return;
    if (track === "breeze") breezeFailed = true;
    finished();
  }
  player.addEventListener("ended", onEnded);
  player.addEventListener("error", onError);

  return {
    setActive(value: boolean) {
      active = value;
      if (!active) {
        if (track === "pet") entryGreeting = false;
        message = null;
        greeting = false;
      }
      sync();
    },
    retry: sync,
    greet() {
      if (!active) return;
      message = null;
      greeting = true;
      sync();
    },
    read(line: PetLine) {
      if (!active) return;
      if (track === "message" && message !== line) select(null);
      entryGreeting = false;
      greeting = false;
      message = line;
      sync();
    },
    scroll() {
      if (!active || introFinished) return;
      // Once the visitor scrolls the opening soundtrack is over for this visit,
      // including when the first scroll happens during Pip's greeting.
      introFinished = true;
      if (track === "pet" && player.paused) { entryGreeting = false; greeting = false; }
      sync();
    },
    dispose() {
      active = false;
      select(null);
      player.removeEventListener("ended", onEnded);
      player.removeEventListener("error", onError);
      player.removeAttribute("src");
      player.load();
    },
  };
}
