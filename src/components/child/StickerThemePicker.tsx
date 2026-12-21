import type { StickerTheme } from "../../types/child";
import { WORLDS } from "../world/worldSettings";

interface Props {
  value: StickerTheme | "";
  onChange: (theme: StickerTheme) => void;
}

const themes: StickerTheme[] = ["forest", "ocean", "space", "flowers"];

export default function StickerThemePicker({ value, onChange }: Props) {
  return <div className="world-choices" role="group" aria-label="Pick a world">
    {themes.map(theme => <button type="button" key={theme} aria-pressed={value === theme}
      onClick={() => onChange(theme)}>
      <img src={"/worlds/" + WORLDS[theme].art + "-small.webp"} alt=""/>
      <span>{WORLDS[theme].name}{value === theme && <b aria-hidden="true">✓</b>}</span>
    </button>)}
  </div>;
}
