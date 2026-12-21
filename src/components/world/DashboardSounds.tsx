import { useLayoutEffect, useRef, useState } from "react";
import type { FavouriteAnimal } from "../../types/child";
import type { PetLine } from "./petMessages";
import { createDashboardAudio } from "./dashboardAudio";

const muteKey = "yapaway.dashboardMuted";

interface SoundOptions {
  pet?: FavouriteAnimal | "pip";
  skipIntroOnScroll?: boolean;
}

export function useDashboardSounds(art: string | undefined, available: boolean, { pet, skipIntroOnScroll = true }: SoundOptions = {}) {
  const [enabled, setEnabled] = useState(() => {
    try { return localStorage.getItem(muteKey) !== "true"; } catch { return true; }
  });
  const [blocked, setBlocked] = useState(false);
  const controller = useRef<ReturnType<typeof createDashboardAudio> | null>(null);

  useLayoutEffect(() => {
    setBlocked(false);
    if (!art) return;
    const audio = createDashboardAudio(art, new Audio(), setBlocked, pet);
    controller.current = audio;
    return () => { controller.current = null; audio.dispose(); };
  }, [art, pet]);

  useLayoutEffect(() => {
    const audio = controller.current;
    if (!audio) return;
    function sync() { audio?.setActive(available && enabled && !document.hidden); }
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => document.removeEventListener("visibilitychange", sync);
  }, [art, pet, available, enabled]);

  useLayoutEffect(() => {
    if (!available || !enabled || !art) return;
    function unlock(event: Event) {
      if (event.target instanceof Element && event.target.closest("[data-greet], .pet-button, [data-pet-listen], [data-dashboard-sound]")) return;
      controller.current?.retry();
    }
    window.addEventListener("pointerup", unlock, { passive: true });
    window.addEventListener("keydown", unlock);
    return () => {
      window.removeEventListener("pointerup", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, [art, available, enabled]);

  useLayoutEffect(() => {
    if (!available || !enabled || !art || !skipIntroOnScroll) return;
    let lastY = window.scrollY;
    let intentUntil = 0;
    let draggingScrollbar = false;
    // Focusing Pip, opening a dialog, or restoring the page can also scroll the
    // window. Only scrolling initiated by the visitor should retire the intro.
    function intendScroll() { intentUntil = performance.now() + 550; }
    function onKey(event: KeyboardEvent) {
      if (["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "].includes(event.key)
        && !(event.target instanceof Element && event.target.closest("input, textarea, select, button, [contenteditable=true]"))) intendScroll();
    }
    function onPointer(event: PointerEvent) {
      draggingScrollbar = event.button === 1 || (event.pointerType === "mouse" && event.clientX >= document.documentElement.clientWidth - 14);
      if (draggingScrollbar) intendScroll();
    }
    function releaseScrollbar() { draggingScrollbar = false; }
    function onLink(event: MouseEvent) {
      if (event.target instanceof Element && event.target.closest('a[href^="#"]')) intendScroll();
    }
    function scroll() {
      const y = window.scrollY;
      if (y !== lastY && (draggingScrollbar || performance.now() < intentUntil)) {
        intendScroll();
        controller.current?.scroll();
      }
      lastY = y;
    }
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("keydown", onKey);
    window.addEventListener("wheel", intendScroll, { passive: true });
    window.addEventListener("touchmove", intendScroll, { passive: true });
    window.addEventListener("pointerdown", onPointer, { passive: true });
    window.addEventListener("pointerup", releaseScrollbar);
    window.addEventListener("pointercancel", releaseScrollbar);
    window.addEventListener("click", onLink);
    return () => {
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("wheel", intendScroll);
      window.removeEventListener("touchmove", intendScroll);
      window.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("pointerup", releaseScrollbar);
      window.removeEventListener("pointercancel", releaseScrollbar);
      window.removeEventListener("click", onLink);
    };
  }, [art, available, enabled, skipIntroOnScroll]);

  function toggle() {
    if (enabled && blocked) {
      setBlocked(false);
      controller.current?.retry();
      return;
    }
    try { localStorage.setItem(muteKey, String(enabled)); } catch { /* Storage is optional. */ }
    setBlocked(false);
    setEnabled(!enabled);
  }
  return { enabled, blocked, toggle, greet: () => controller.current?.greet(), read: (line: PetLine) => controller.current?.read(line) };
}
