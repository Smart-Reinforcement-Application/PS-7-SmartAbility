import type { Child, FavouriteAnimal, GardenStage, StickerTheme } from "../../types/child";

export const WORLDS = {
  forest: { name: "Forest", art: "village", station: "The lantern lodge", treasure: "acorn", tint: "#315542" },
  ocean: { name: "Ocean", art: "ocean", station: "The shell grotto", treasure: "pearl", tint: "#175766" },
  space: { name: "Space", art: "space", station: "The observatory", treasure: "moonstone", tint: "#41385e" },
  flowers: { name: "Flowers", art: "flowers", station: "The blossom bower", treasure: "blossom", tint: "#784853" },
} as const satisfies Record<StickerTheme, object>;

export const ANIMALS: FavouriteAnimal[] = ["rabbit", "fox", "owl", "butterfly", "turtle", "bird", "cat", "dog", "unicorn", "dinosaur"];
export const GROWTH: GardenStage[] = ["seed", "sprout", "sapling", "smallTree", "cocoon", "butterfly", "fullTree"];
export const STAGE_NAMES = ["Seed", "Sprout", "Sapling", "Little tree", "Cocoon", "Butterfly", "Full garden"];

// A collected sticker is the durable growth event. Reading the same snapshot twice
// (or opening it on another device) never adds growth a second time.
export const GROWTH_POINTS = { 1: 1, 2: 1, 3: 2, 4: 3, 5: 4 } as const;
const STAGE_MINIMUMS = [0, 1, 4, 8, 13, 19, 26] as const;

export function gardenGrowth(child: Partial<Pick<Child, "stickerCount" | "stickerSheet">>) {
  const sheet = child.stickerSheet ?? [];
  // A few older profiles may only have the total, with no saved level per sticker.
  const recordedCount = Number.isSafeInteger(child.stickerCount) ? child.stickerCount! : 0;
  const count = Math.max(sheet.length, recordedCount);
  let points = count - sheet.length;
  for (const entry of sheet) points += GROWTH_POINTS[entry.level] ?? 1;
  const stage = STAGE_MINIMUMS.findLastIndex(minimum => points >= minimum);
  return { count, points, stage, nextAt: STAGE_MINIMUMS[stage + 1] };
}

export function childWorld(child: Partial<Child>) {
  const theme = child.stickerTheme && Object.hasOwn(WORLDS, child.stickerTheme) ? child.stickerTheme : "forest";
  const companion = ANIMALS.find(animal => animal === child.favouriteAnimal);
  const dinosaurGrove = theme === "forest" && companion === "dinosaur";
  const base = WORLDS[theme];
  const growth = gardenGrowth(child);
  return {
    ...base, theme, ...growth, companion, art: dinosaurGrove ? "dinosaur" : base.art,
    name: dinosaurGrove ? "Dinosaur Forest" : base.name,
    accent: /^#[0-9a-f]{6}$/i.test(child.favouriteColor ?? "") ? child.favouriteColor! : "#e9bd77",
  };
}
