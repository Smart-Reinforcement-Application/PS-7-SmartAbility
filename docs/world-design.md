# YapAway world design

The village is the shared entry point. Selecting a profile opens the child's saved world. All controls are ordinary links, buttons, form controls, and dialogs, so visiting a location works with a keyboard or touch.

## Screen architecture

| Location | Composition | Source of state |
| --- | --- | --- |
| Welcome | Cottage entrance, Pip, sign in and create account | Shared village |
| Parent cottage | Sign in, register, and reset password in a cottage ledger | Existing authentication components |
| Family cottage | Child profiles, add and edit forms | Authenticated parent's children snapshot |
| Child world | Landscape, companion, garden diorama, reward trail, camera station, sticker book | Selected child snapshot |
| Reward | Video theatre, balloon clearing, character theatre, rhyme book, or cake activity, with a brief themed chest opening | Existing level and reward components |

`World.tsx` supplies the masthead, scene, motion preference, Pip, companion, plant, and reward reveal. `worldSettings.ts` derives the destination from the existing Firestore fields. Forest, ocean, space, and flowers each have original scenery, an activity location, a palette, and a keepsake. Forest plus dinosaur opens Dinosaur Grove. Other themes retain their own scenery alongside the chosen animal. Older profiles use the village and Pip as fallbacks. Favourite colour is an accent on frames and wayfinding. Cultural interests appear as the child's own words. The seven plant images follow points derived from collected rewards.

The public landing loads separately from account and scanner code. Parent and child dashboards loop MP4 scenery with the original AAC tracks preserved from `public/worlds/video/`. The parent and Forest use `village.mp4`, Forest with a dinosaur uses `dinosaur.mp4`, and Ocean, Space, and Flowers use their matching filenames. The corresponding WebP is the loading, reduced-motion, paused-motion, and playback-error view. Video pauses offscreen, in a hidden tab, and behind the profile and reward dialogs. One dashboard audio player plays the matching original AAC soundtrack once on entry or reload, independently of visual motion. Clicking, tapping, or hovering over Pip pauses the opening track for a two-second squirrel chatter, then resumes it from the same position. On the parent and child dashboards, the first intentional scroll ends the opening track for that visit. Once the opening track finishes or an intentional scroll ends it early, Weightless Horizon loops at its quieter mix (14 dB lower), including while the page is still. Pip, pet calls, and spoken messages interrupt the breeze, then it resumes from the same position. Covered dashboards and hidden tabs suspend their audio. A device-local mute and a Play sound action support browser autoplay restrictions. The public welcome page uses the village video and its original ten-second soundtrack. Scrolling on this page lets the opening finish before Weightless Horizon loops. The sign-in page uses still scenery.

Responsive WebP scenery has 720- and 1600-pixel versions. The mascot is one reusable cutout. Two small sprite sheets contain the ten animals and seven visible growth stages. Motion uses the existing Framer Motion package and CSS transforms. Scenery motion pauses outside the viewport and responds to reduced motion and the masthead control.

All five rewards are available immediately. The scanner selects the activity. Level 5 is available to the reward system from the start. Only collecting the reward adds its sticker to the existing claim log. Levels 1 through 5 contribute 1, 1, 2, 3 and 4 points respectively. The seven garden stages begin at 0, 1, 4, 8, 13, 19 and 26 points. A historical sticker without level detail earns one point. The legacy manually assigned stage is left in storage. Editing a profile writes only explicitly changed profile fields. Showing or exploring scenery performs no write. The visual reveal is decorative, has no pointer events, and unmounts after 2.2 seconds.

## Gesture rewards

The standard gesture profile uses [MediaPipe Gesture Recognizer](https://developers.google.com/edge/mediapipe/solutions/vision/gesture_recognizer?tab=Web) with the [version 1 task](https://storage.googleapis.com/mediapipe-models/gesture_recognizer/gesture_recognizer/float16/1/gesture_recognizer.task). One camera pass returns the hand landmarks for the existing V2 classifier and a separate gesture label. V2 still maps thumbs up, V, OK and fist to Levels 1–4. Its fifth output is background. The separate written-digit model accepts 1–5.

For Level 5, hold one hand upright and face the palm toward the camera with all fingers open. MediaPipe must select `Open_Palm` with at least 0.58 confidence. The initial cutoff reflects lower scores on upright palm sample images. Only the top gesture is exposed, so the remaining probability is used as an upper bound on the runner-up. The margin must be at least 0.12. Visible fingertips, palm orientation and thumb clearance guard against partial poses. Conflicts with a confident V2 level are rejected. V2 keeps its 0.80 threshold. Every gesture still needs nine matching votes in the last twelve frames, including a matching current frame. Missing or multiple hands clear the votes. A successful scan closes the camera and starts a two-second cooldown. These thresholds are provisional pending live user testing.

## Child pets

The favourite animal can have an optional name in the existing child profile. Each companion has a two-second greeting made from a licensed recording. The rabbit thumps, the butterfly flutters, and the turtle uses a recorded underwater chirp. The unicorn uses a horse whinny and the dinosaur uses an alligator bellow. On entry, the pet calls before its world soundtrack begins. The portrait also responds to hover, tap and keyboard activation. An older profile without an animal gets Pip.

The first visit and returns after more than ten hours of inactivity show a named welcome. Visits in between cycle through short encouraging lines. The last activity time and message are kept per parent and child on this device. Listen plays a locally rendered character voice for the chosen pet, with a brief, quiet animal cue beside the words. The recordings and their licenses are listed in [Pet audio credits](../public/worlds/audio/pets/CREDITS.txt). The child's name appears in the text, and spoken welcomes use a generic greeting. The dashboard player coordinates the voice, pet calls, breeze, and clip sound with the existing mute and reward controls.

## Artwork

Original artwork generated for YapAway with the built-in ImageGen tool. The supplied pictures guided the subject and mood. The production WebPs live in `public/worlds/`. The four landscape choices appear in the child profile form. Stamp reveals use a locally bundled recording of a group saying “Yay!” mixed with two short pops. [Original recording and CC0 dedication](https://freesound.org/people/Stevedrums/sounds/393402/).

<details><summary>Scene and mascot generation prompts</summary>

Each scene and the squirrel used the common direction “Use case: stylized-concept. Original polished three-dimensional storybook game art, realistic light transport and contact shadows. No writing, no logos, no UI.”

- **village** — Wide landscape 16:9 establishing shot. A welcoming grand Tudor woodland cottage with high moss-covered thatch roof, crooked brick chimney, warm lanterns and round amber windows sits slightly RIGHT of center at the end of a winding cobblestone path leading up from lower middle. Left third shadowed forest foliage and atmospheric deep teal woodland for white headline overlay, right oak branches framing scene. Small rope bridge over a stream, a few red mushrooms and tiny treehouses, fern foreground, distant soft evergreens, morning rays from upper right. Cozy, richly modeled sunlit miniature set. No people or animals. Hero illustration for a premium children's woodland adventure game.
- **squirrel** — Single full-body mascot on transparent background. An original cinnamon red squirrel, fluffy oversized question-mark tail on viewer's right, upright in 3/4 view facing slightly left, one paw waving. Cream chest, green linen neckerchief with a little brass acorn clasp, expressive amber eyes, soft natural proportions. Finely groomed dimensional fur, warm side light, all fur and feet within frame, no props, typography or ground. Readable silhouette at 130px.
- **ocean** — Wide landscape 16:9 underwater storybook reef village. Turquoise dappled shafts of light, a dolphin family swimming above a shell-roof cottage and anemone garden on the right, foreground colorful coral framing a sandy winding path, quieter darker left. Tactile beautifully rendered handcrafted miniature, luminous water, charm and depth.
- **flowers** — Wide landscape 16:9 tranquil enchanted flower village. A blossom-covered cottage with a round amber window on the right, immense pink cherry tree, lush moss, winding path, a small distant fairy in the blossom garden, quieter shaded left. Realistic materials, warm backlight, a lush immersive miniature world.
- **space** — Wide landscape 16:9 dimensional children's moon garden. Cozy little brass observatory with round glowing windows on the right, small planted domes, winding moonstone path, velvety indigo sky and a luminous ringed planet, blue and violet rim lights. Quiet shadowed left. Welcoming intricately crafted miniature.
- **dinosaur** — Wide landscape 16:9 cheerful prehistoric forest park, friendly young teal long-neck dinosaur on the right near a small carved wooden shelter, giant ferns and golden sun through birches, colorful plants, stone path. Quiet left. Soft richly sculpted miniature, cinematic lighting, expressive lovable dinosaur.
- **Companions** — A two-row, five-column collection of front-facing sculpted woodland and fantasy animals with consistent framing. Ordered rabbit, fox, owl, butterfly, turtle, bird, cat, dog, unicorn, dinosaur.
- **Garden growth** — A four-column, two-row atlas of mossy terrarium mounds with a seed, two-leaf sprout, sapling, small tree, chrysalis, visiting butterfly and fruiting tree. The spare empty mound is unused.

</details>

## Verification

Run `npm test`, `npx tsc -b --pretty false`, and `npm run build` at the repository root. Test real authentication, writes and live-camera rewards with an authorized test profile. The browser fixture checks use in-memory records.
