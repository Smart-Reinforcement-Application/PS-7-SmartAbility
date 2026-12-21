import type { FavouriteAnimal, GardenStage, StickerTheme } from "../../types/child";

export const GARDENS = {
  forest:  { title: "Fernwood Hollow", sky: "#a9d6ce", horizon: "#f6efd4", ridge: "#83aaa0", grove: "#3d7365", lawn: "#92ae73" },
  flowers: { title: "Clover Park", sky: "#c8e1e7", horizon: "#fff0d9", ridge: "#b2bd9c", grove: "#648976", lawn: "#aec68b" },
  ocean:   { title: "Tidepool Walk", sky: "#acdae6", horizon: "#fbf1d6", ridge: "#81abae", grove: "#357e85", lawn: "#a5c6a0" },
  space:   { title: "Moonflower Park", sky: "#34365c", horizon: "#ada1c4", ridge: "#8886ab", grove: "#555879", lawn: "#8e9f98" },
} satisfies Record<StickerTheme, Record<"title" | "sky" | "horizon" | "ridge" | "grove" | "lawn", string>>;

const GUIDES = {
  rabbit: "🐰", fox: "🦊", owl: "🦉", butterfly: "🦋", turtle: "🐢",
  bird: "🐦", cat: "🐱", dog: "🐶", unicorn: "🦄", dinosaur: "🦕",
} satisfies Record<FavouriteAnimal, string>;

export const CHAPTERS = {
  seed: "Your seed is in the soil.",
  sprout: "Look! Two new leaves.",
  sapling: "Your little tree is growing.",
  smallTree: "Your tree has fruit!",
  cocoon: "Can you see the cocoon?",
  butterfly: "A butterfly came to visit!",
  fullTree: "Your tree is full of fruit and flowers!",
} satisfies Record<GardenStage, string>;

export function gardenSettings(theme?: StickerTheme, color?: string, animal?: FavouriteAnimal) {
  const place = theme && Object.hasOwn(GARDENS, theme) ? theme : "forest";
  const guide = animal && Object.hasOwn(GUIDES, animal) ? animal : "rabbit";
  return { theme: place, ...GARDENS[place], guide, face: GUIDES[guide],
    accent: color && /^#[0-9a-f]{6}$/i.test(color) ? color : "#e9aa67" };
}
