import { useId } from "react";
import { AnimatePresence, motion, useTransform, type MotionValue } from "framer-motion";
import type { GardenStage } from "../../types/child";
import GardenIllustration from "../ui/GardenIllustration";
import type { gardenSettings } from "./gardenSettings";

type LandscapeProps = {
  settings: ReturnType<typeof gardenSettings>;
  stage: GardenStage;
  progress: MotionValue<number>;
  moving: boolean;
};

export default function GardenLandscape({ settings: s, stage, progress, moving }: LandscapeProps) {
  const id = useId().replace(/:/g, "");
  const far = useTransform(progress, [0, 1], [-5, 5]);
  const near = useTransform(progress, [0, 1], [7, -7]);
  const night = s.theme === "space";
  const coast = s.theme === "ocean";
  const forest = s.theme === "forest";
  const tree = "#" + id + (forest ? "-fir" : "-tree");
  const plant = <svg width="154" height="154" viewBox="0 0 200 200">
    <GardenIllustration stage={stage} className="garden-plant" />
  </svg>;

  return (
    <svg className="garden-landscape" viewBox="0 0 720 300" preserveAspectRatio="xMidYMid slice"
      aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={id + "-sky"} x2="0" y2="1" gradientUnits="objectBoundingBox">
          <stop stopColor={s.sky} /><stop offset="1" stopColor={s.horizon} />
        </linearGradient>
        <g id={id + "-fir"}>
          <path d="M-4 0 -3-76h6L5 0Z" fill="#604e3b" />
          <path d="m0-112-20 36 9-2-18 28 12-2-19 28q36 13 72 0L17-52l12 2-18-28 9 2Z" fill={s.grove} />
          <path d="m0-104 2 77q-11 4-31 2l15-22-8 1 16-27-6 2Z" fill="#233f40" opacity=".21" />
          <path d="m4-77 5 5m-14 6-7 6m17 6 11 8m-23 2-9 5" fill="none" stroke="#e1eace" strokeOpacity=".36" strokeWidth="1.5" strokeLinecap="round" />
        </g>
        <g id={id + "-tree"}>
          <path d="M-30-55q-4-18 8-26 2-26 23-25 17-1 22 17 22 8 17 28 0 21-31 23-31 7-39-17Z" fill={s.grove} />
          <path d="M1 0v-62m0 21-15-14m16 3 13-16" fill="none" stroke="#695941" strokeWidth="4" strokeLinecap="round" />
          <path d="m-18-76 4-3m5-9 4-3m17 9 4 2m3 12 4 1" fill="none" stroke="#d9e1b7" strokeOpacity=".55" strokeWidth="3" strokeLinecap="round" />
        </g>
        <path id={id + "-cloud"} d="M0 8q0-10 13-11 8-21 28-13 7 3 9 10 17-7 24 6 13-1 17 8Z" fill="#fffbed" />
        <g id={id + "-flower"}>
          <path d="M0 0q3-11 1-19m-1 13q-9-1-9-7 7 0 9 7" fill="#557450" stroke="#557450" strokeWidth="2" />
          <path d="M1-18c-12 0-12-10-4-9-3-10 8-11 9-3 9-4 13 7 3 9-1 6-7 7-8 3Z" fill={s.accent} />
          <circle cx="2" cy="-24" r="3" fill="#fff0ae" />
        </g>
        <g id={id + "-ferns"} fill="none" stroke="#c1cf9b" strokeWidth="2" strokeLinecap="round">
          <path d="M0 0q-2-13-14-24M-1-3q4-12 17-18M-4-10q-9-2-13-1m9-7-7-1M4-10l4-8m-1 5 9-2" />
        </g>
        <g id={id + "-cap"}>
          <path d="m-2-2-2 12q3 3 7 0L2-2Z" fill="#f4dfbd" />
          <path d="M-11-2Q-1-23 11-3q-8 6-22 1Z" fill="#c7805d" />
          <path d="m-4-6 2-1m6 2 1 1" stroke="#fff3d5" strokeWidth="2.3" strokeLinecap="round" />
        </g>
      </defs>

      <path d="M0 0h720v300H0z" fill={`url(#${id}-sky)`} />
      <motion.g style={{ y: moving ? far : 0 }}>
        <circle cx="466" cy="63" r="37" fill={night ? "#f5e4c5" : "#ffe3a5"} />
        {!night && <circle cx="466" cy="63" r="43" fill="none" stroke="#fff4d3" strokeOpacity=".63" strokeDasharray="1 7" strokeWidth="2" />}
        {night && <g fill="#fff4d0">
          <ellipse cx="466" cy="63" rx="57" ry="10" fill="none" stroke="#fce9be" strokeWidth="3" transform="rotate(-21 466 63)" />
          <path d="m232 42 2 6 6 2-6 2-2 6-2-6-6-2 6-2Zm143-19 2 5 5 2-5 2-2 5-2-5-5-2 5-2Z" />
          <circle cx="536" cy="35" r="2" /><circle cx="330" cy="60" r="2" />
        </g>}
        <g className="garden-cloud" opacity={night ? .35 : .8}>
          <use href={"#" + id + "-cloud"} transform="translate(155 56) scale(.86)" />
          <use href={"#" + id + "-cloud"} transform="translate(485 85) scale(.67)" />
        </g>
        <path d="M-20 157Q47 139 122 103T270 119q65 23 142-6t142-4q90 27 186 0v117H-20Z" fill={s.ridge} />
        <path d="M-20 169q116-19 191-30t175 15q85 8 168-23t226 5v79H-20Z" fill={s.grove} opacity=".57" />
        <path d="m73 146 8-1m13-4 5 1m81-20 5-2m9 3 8-1m130 26 8 1m101-23 7-2m23-1 5-2m93-2 8 2"
          fill="none" stroke="#edf1d6" strokeWidth="2" strokeLinecap="round" opacity=".5" />
      </motion.g>

      <path d="M0 177q130-34 275-8t252 4q105-22 193-16v143H0Z" fill={s.lawn} />
      {coast ? <g>
        <path d="M0 162q151 7 257 5t241-5 222-9v58q-125-14-271-1t-246-9T0 208Z" fill="#6bb6b5" />
        <path d="m425 181 43-1m-220 4 25 2m217 6 49-2" fill="none" stroke="#e2efda" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M512 159h28l-6 5h-17Zm13-28v25h-16Z" fill="#fff2d4" /><path d="M528 137v19h13Z" fill={s.accent} />
      </g> : <path d="M375 167q-82 19-39 32t-9 36q-38 23-130 65h131q78-39 76-61-1-17-42-29t-4-28l23-15Z" fill="#e3c89a" />}
      <g className="garden-trees">
        <use href={tree} transform="translate(72 202) scale(1.42)" />
        <use href={tree} transform="translate(139 192) scale(.77)" />
        <use href={tree} transform="translate(195 181) scale(.56)" />
        <use href={tree} transform="translate(566 184) scale(.65)" />
        <use href={tree} transform="translate(631 201) scale(1.12)" />
        <use href={tree} transform="translate(696 184) scale(1.38)" />
      </g>
      {s.theme === "flowers" && <g stroke="#875e43" strokeWidth="5" strokeLinecap="round">
        <path d="M188 199h46m-44 7h46m-43 0v10m36-10v10" /><path d="M189 192h45" stroke={s.accent} />
      </g>}
      {!coast && <g fill="#a68e73" opacity=".7">
        <ellipse cx="341" cy="188" rx="6" ry="1.5" /><ellipse cx="363" cy="207" rx="7" ry="2" />
        <ellipse cx="378" cy="230" rx="10" ry="2.3" /><ellipse cx="351" cy="246" rx="13" ry="2.7" />
      </g>}
      <motion.g style={{ y: moving ? near : 0 }}>
        <path d="M-12 268q89-33 187-14t205 14q139-25 221-20 77 0 132 16v56H-12Z" fill={s.grove} />
        {[154, 180, 224, 475, 518, 558].map((x, i) => (
          <use key={x} href={"#" + id + "-flower"} transform={`translate(${x} ${263 + i % 3 * 5}) scale(${i % 2 ? .65 : .88})`} />
        ))}
        {[67, 126, 248, 493, 604, 660].map((x, i) => (
          <use key={x} href={"#" + id + "-ferns"} transform={`translate(${x} ${278 + i % 2 * 7}) scale(${i % 2 ? -.8 : 1} .8)`} opacity=".73" />
        ))}
        {forest && <g><use href={"#" + id + "-cap"} transform="translate(195 264)" />
          <use href={"#" + id + "-cap"} transform="translate(208 268) scale(.65)" /></g>}
      </motion.g>
      <g transform="translate(283 95)">
        {moving ? <AnimatePresence initial={false}>
          <motion.g key={stage} initial={{ opacity: 0, scale: .87 }} animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }} transition={{ duration: .55 }} style={{ transformOrigin: "77px 148px" }}>
            {plant}
          </motion.g>
        </AnimatePresence> : plant}
      </g>
      <g transform="translate(419 132) rotate(-18)">
        <g className="garden-butterfly">
          <path d="M0 0q-18-20-19-6-1 7 13 8-10 1-5 6 7 5 12-6 9 9 14 3 3-5-7-6 14-5 10-12Q11-23 0 0Z" fill={s.accent} stroke="#544733" strokeWidth="1.5" />
          <path d="m-1 4 1-8" stroke="#544733" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      </g>
    </svg>
  );
}
