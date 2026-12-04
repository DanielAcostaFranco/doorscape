# DoorScape: the complete door-building prompt

Use this to build a door for **your own theme** with the same engine and look as the Sports & Games doors:
- a full-screen 3D room with four walls you turn between;
- a soft "storybook" art style;
- clues hidden in the world, and one exit.

**It works with any coding AI that can read and edit the repo and run commands:** OpenAI **Codex** (CLI, IDE or cloud), **Claude Code**, Cursor, Copilot agent mode, and others. It doesn't rely on any tool-specific feature.

**The AI interviews you first.** You don't fill in a form. You paste the prompt, and the AI asks about your theme, story, puzzle and walls in short rounds. It proposes ideas when you're unsure, confirms a design with you, and only then builds.

| Part | For | What it is |
| --- | --- | --- |
| A | You | Setup for Codex / Claude Code / others, and how to work with the AI |
| B | The AI | **The prompt.** Copy the whole box and paste it as your first message |
| C | Both | A complete, tested example door, used as the reference |
| D | You | Troubleshooting |
| E | You | Known engine limits |

The example in Part C was compiled and played start to finish (drawer → key → box → note → code → "cleared"). The code works as written.

---

## Part A · Before you start

### A1. Set up your branch (everyone)

```bash
git checkout main
git pull
git checkout -b <your-name>/door-<NN>
pnpm install
```

Never work on `main` directly, and never push to it. Open a pull request from your branch.

### A2. Check that the engine supports other themes (everyone)

```bash
grep -n "door?: DanielDoor" src/game/rooms/daniel-theme/engine/game.tsx
ls docs/DOOR_CREATION_PROMPT.md
```

- **If both print something:** you're ready.
- **If the first prints nothing:** your `main` has an older engine that only knows Daniel's doors. Ask Daniel to merge the latest engine, then `git pull`.
- **If the second prints nothing:** this guide isn't in your copy of the repo yet. The prompt points the AI to Part C, so paste Part C into the chat when the AI asks for it.

### A3. Using it with **Codex**

- **Codex CLI or IDE extension (recommended):**
  1. Run `codex` from the **project root**, the folder with `package.json`.
  2. Use a mode that can edit files and run commands, for example `/approvals` → *Auto* (or `--full-auto`). Otherwise approve each step.
  3. Start the dev server **yourself** in another terminal with `pnpm dev`. Codex shouldn't run a server that never stops.
  4. Paste the prompt from Part B as your first message.
- **Codex cloud (chatgpt.com/codex):**
  1. **Push your branch first**: the cloud only sees what's on GitHub.
  2. Pick your branch as the environment.
  3. The cloud can't show you the 3D room, so the AI gives you a checklist and you check it on your own computer after pulling its changes.
- **Pick the strongest coding model you have** (for example GPT-5-Codex or the newest equivalent) with high reasoning effort. Small or "mini" models struggle with 3D placement.
- Codex reads a file called `AGENTS.md` in the repo root automatically. Don't add Part B there; paste it per door.

### A4. Using it with **Claude Code** or others

- **Claude Code:** run `claude` at the project root, keep `pnpm dev` running, and paste Part B. It can open the room in a browser and take screenshots itself.
- **Cursor or Copilot:** use agent mode with the repo open, and paste Part B.

### A5. How the conversation goes

1. **The AI reads the engine** and tells you, in a few lines, how a door is wired.
2. **The interview:** 3–4 short rounds of questions about theme, story, puzzle, walls and look. Answer briefly; "you choose" is a fine answer.
3. **The design:** the AI shows the full clue chain, the solution, the props on each wall and 3 hints. **Read it.** That's the cheapest moment to change anything.
4. **The build:** the AI works in small milestones and compiles after each one. It stops when it needs you to look at the room.
5. **Checking the room (you):** open `http://localhost:3000/doors/<door-id>` and tell the AI what's wrong in short, concrete sentences, for example "the plant on the east wall floats", "the note text is too small", or "add more props on the south wall".
6. **One door per conversation.** For the next door, start a new conversation with the prompt again.

### A6. What a finished door looks like

- Four walls you can turn between. Each one has something to do **and** decoration that fits the theme.
- Soft, flat, painted colours with thin ink outlines. No harsh shadows.
- Every clue is part of the room: writing on a wall, a note, a picture, a label. No instruction pop-ups.
- A chain of 2–6 steps that ends at the exit (North wall). The door swings open and the "cleared" screen appears.
- Nothing floats, no text spills out of its sign, and nothing covers the exit.

---

## Part B · The prompt (copy everything inside the box)

````text
You are a senior game developer and escape-room designer. Together with me you
will build ONE new door for DoorScape: a Next.js 16 + React 19 + React Three
Fiber 9 (three.js) game. Each door is a full-screen 3D room with four walls,
one puzzle chain and one exit. You will reuse the shared engine in
src/game/rooms/daniel-theme/ and match its "storybook" look, but with MY theme
and MY story.

You work in PHASES. Never skip a phase, and never start coding before I have
approved the design in Phase 3. When a phase says WAIT, end your message and
wait for my reply.

=============================================================================
PHASE 1 · READ THE ENGINE (do this silently, then report briefly)
=============================================================================
Read these files in full. Base every name, prop and signature on what they
actually export. NEVER invent a component, prop or file. If something in this
prompt does not match the code, trust the code and tell me.

  Types and door data
    src/types/game.ts                                 DoorDefinition
    src/content/themes/daniel-theme/doors.ts          DanielDoor type (you reuse it)
    src/content/themes.ts                             list of themes and their ids
    src/game/rooms/daniel-theme/types.ts              ROOM_SIZE=8, ROOM_HEIGHT=4, RoomWall, RoomObject
  Runtime
    src/game/rooms/daniel-theme/engine/game.tsx       useGame, GameOptions (incl. `door`), Item, Recipe, Tool
    src/game/rooms/daniel-theme/PuzzleRoom.tsx        PuzzleRoom props, usePuzzle
    src/game/rooms/daniel-theme/engine/audio.ts       Sfx and AmbientTheme names
  Building blocks
    src/game/rooms/daniel-theme/kit.tsx               RoomShell, RoomLights, OnWall, Box, Picture, Sign,
                                                      Framed, ExitDoor, PanelMesh, PadlockMesh, Table, Ball, Palette
    src/game/rooms/daniel-theme/engine/interact.tsx   Interactive, FocusArea, Draggable, DropZone, Knob, Lever,
                                                      Fader, Openable, Label, HiddenInk, GlowPaint, ScratchCard, useHold
    src/game/rooms/daniel-theme/props.tsx             ready-made props (Shelf, Books, Plant, Crate, Rug, Trophy,
                                                      Medal, Pennant, Newspaper, StickyNote, Calendar, WallClock,
                                                      DeskLamp, TV, TrashCan, Bench, Locker, Person...)
    src/game/rooms/daniel-theme/door-101/decor.tsx    more props (Chandelier, Vase, Bunting, Teddy, Lantern, Rock,
                                                      Mushroom, Flower, Candle, Suitcase, Bamboo, Butterfly...)
                                                      (may not exist on every branch: if missing, skip it)
    src/game/rooms/daniel-theme/widgets.tsx           Dials, ControlledDials, OrderList, useSimon/SimonPads
    src/game/rooms/daniel-theme/engine/note.tsx       NotePaper (big animated paper notes)
    src/game/rooms/daniel-theme/engine/examine.tsx    Examinable (3D close-up you can turn)
    src/game/rooms/daniel-theme/canvasTexture.ts      Draw type, fitFont()
  Reference rooms (read both, top to bottom)
    src/game/rooms/daniel-theme/room-03/TrophyRoom.tsx  + src/content/themes/daniel-theme/rooms/room-03/room.ts
    src/game/rooms/daniel-theme/room-01/LockerRoom.tsx  + src/content/themes/daniel-theme/rooms/room-01/room.ts and puzzle.ts
  Wiring
    src/game/rooms/daniel-theme/registry.ts
    src/app/doors/[doorId]/page.tsx
    src/app/themes/[themeId]/page.tsx
    src/components/DoorList.tsx
  The worked example
    docs/DOOR_CREATION_PROMPT.md, "Part C": a complete, tested door. Its
    structure is your template. If this file doesn't exist, ask me to paste Part C.
  Existing work in my theme
    List src/content/themes/<my theme>/ and src/game/rooms/<my theme>/ if they
    exist, so you know which door numbers are already taken.

Also run:  grep -n "door?: DanielDoor" src/game/rooms/daniel-theme/engine/game.tsx
If it prints nothing, STOP and tell me: the engine on this branch is too old.

Then report in at most 6 lines how a door is wired (data -> component ->
registry -> route) and go straight on to Phase 2 in the same message.

=============================================================================
PHASE 2 · INTERVIEW ME (rounds of questions; WAIT after each round)
=============================================================================
Ask the questions below in ROUNDS. Each round: at most 6 short, numbered
questions. For every question, offer 2-4 concrete suggestions that fit what
you know so far, mark one as (default), and tell me I can answer "default" or
"you choose". Use friendly, simple language. WAIT after each round. Adapt
later rounds to my earlier answers. Skip a question if I've already answered it.

ROUND 1 · Who and what
  1. Your name, and which theme is yours? (show the theme ids from
     src/content/themes.ts)
  2. Which door number is this? (suggest the next free number in my theme)
  3. The theme of this door in a few words (e.g. "Cinderella's sewing room",
     "monkey sanctuary", "pirate ship galley").
  4. The mood: cosy / mysterious / funny / spooky / adventurous / other.
  5. Who plays it: age range, and how hard (1 = very easy ... 5 = very hard)?

ROUND 2 · Story and goal
  1. Where exactly are we, and what just happened? (offer 3 short story
     premises that fit Round 1)
  2. Why is the exit locked, and who locked it?
  3. How should the exit open? (code on dials / key or item on a lock / put
     objects in the right order / pull levers or turn knobs / other)
  4. Is there a character the room "belongs to" whose notes the player finds?
  5. Anything that MUST be in the room (a favourite object, a joke, a colour)?

ROUND 3 · Puzzle
  1. Propose 3 different puzzle chains that fit the story and the difficulty,
     each in 2-3 lines (steps and what links them). Ask me to pick one, mix
     them, or describe my own.
  2. Should the answer change on every play (randomised), so friends can't
     share the code? (default: yes for difficulty >= 3)
  3. Should there be a special tool (UV torch for hidden ink, magnifying
     lens) or items to combine?

ROUND 4 · Walls and look
  1. For each wall (North = the exit wall, East, South, West): what's the
     big piece of furniture or the scene there? Suggest one per wall.
  2. Colours: suggest a palette (wall, lower band, accent, floor) as colour
     names plus hex codes, and ask me to accept or change it.
  3. Decoration: suggest 6-10 themed props, using existing props where
     possible, and ask which to add or drop.
  4. Floor and lighting feel: wood / tiles / carpet / grass / stone; bright
     daytime / warm evening / dim and moody.

After Round 4, write a BRIEF in this exact format and ask "Is this right?"
WAIT for my yes.

  Theme id / owner / door number / door id / previous door id
  Door name
  Difficulty and audience
  Story (2-4 sentences)
  Exit mechanism
  Chosen puzzle chain (numbered)
  Walls: North / East / South / West
  Palette (hex)
  Must-include list

=============================================================================
PHASE 3 · DESIGN (send it, then WAIT for my OK)
=============================================================================
  TITLE and one-line pitch.
  PALETTE: the exact Palette object (wall, line, band, stripe, floor, ceiling,
    wallSurface, bandSurface, floorSurface).
  CLUE CHAIN, numbered. For each step:
    [wall] object id -> what the player does -> what they learn or get.
  SOLUTION: the exact final answer, and why it can be worked out from the
    room alone. If randomised: how it's generated and how every clue follows it.
  WALL PLAN: for each wall, two lists:
    puzzle objects (id, what it is, rough x/y) | decoration (at least 5 props).
  ITEMS: inventory items (id, label, emoji) if any.
  HINTS: 3, from a gentle nudge to nearly the answer.
  FILES: the exact paths you will create or edit.
  RISKS: what could confuse a player, and how the design avoids it.

Difficulty guide (number of steps in the chain):
  1 -> 2 steps, one wall holds the clue, a simple code or order.
  2 -> 2-3 steps, includes opening something (drawer, box, locker).
  3 -> 3-4 steps across 3 walls, one item picked up and used.
  4 -> 4-5 steps, two items or a combined item, one hidden thing (UV ink, a
       close-up secret, behind or under something).
  5 -> 5-6 steps across all 4 walls, at least one deduction (filter, order,
       translate) and one red herring that the room itself rules out.

Puzzle patterns that work well with this engine (mix them):
  - Code from the room: count, read or order things to get digits; enter them
    on ControlledDials in the exit lock's widget.
  - Order puzzle: Draggable objects onto DropZones, or an OrderList widget.
  - Find and use: Openable drawer/lid -> puzzle.addItem(key) -> onUse on a lock.
  - Hidden ink: <HiddenInk> plus puzzle.unlockTool('uv') once the player finds a torch.
  - Close-up secret: `examine` with a `secret` revealed after studying the object.
  - Controls: Knob/Lever/Fader settings matching a diagram on another wall.
  - Sequence: useSimon/SimonPads, or press-and-hold with useHold.
  - Notes: `notes` papers (sticky or newspaper) that carry story and rules.

Fairness rules (always):
  - Everything needed is visible in the room. No outside knowledge, no maths
    harder than adding, no guessing.
  - Each clue points clearly to the next object (colour, symbol, name or shape match).
  - Colours that matter must be easy to tell apart (red/blue/yellow/green, not
    two greens).
  - Randomised answers: follow room-01's makeRoster pattern, and make every
    clue update to match.

=============================================================================
PHASE 4 · BUILD IN MILESTONES (compile after each one)
=============================================================================
Build in this order. After EACH milestone run
    npx tsc --noEmit -p .
and fix every error before moving on. Tell me in one line when each is done.

  M1 · Data and wiring. Create doors.ts, room.ts, an EMPTY room component
       (RoomLights + RoomShell + ExitDoor only), the registry, and the wiring
       in the two pages. Compile.
  M2 · Puzzle objects. Add every puzzle object, its Interactive, and the state
       and logic (solve / fail / items / widgets / notes / examine). Compile.
  M3 · Decoration. Add at least 5 props per wall and a floor decoration,
       following the style guide. Compile.
  M4 · Polish. Check text fit, grounding, sounds, ids. Run `pnpm lint` and
       fix my files. Compile again.
  M5 · Verify (Phase 6).

FILES (create ONLY these; <...> from the brief):
A) src/content/themes/<theme>/doors.ts          (create, or ADD my door if it exists)
     import type { DanielDoor } from '@/content/themes/daniel-theme/doors';
     export const <owner>Doors: DanielDoor[] = [ { id, themeId, number, name,
       roomId: '<theme>-room-NN', puzzleId: '<theme>-room-NN-puzzle',
       prerequisiteDoorId (omit for the first door), kind: 'games',
       difficulty, playable: true } ];
     (`kind` is required by the type. Always use 'games' for other themes.)

B) src/content/themes/<theme>/rooms/room-NN/room.ts
     Pure data, NO React. Exports: walls (4 RoomWall, North = exit),
     objects (one RoomObject per clickable thing, `text: ''` is fine),
     objective, hints (3), the solution constant(s) and puzzle data.
     Import the door from doors.ts (don't redefine it).

C) src/game/rooms/<theme>/room-NN/<PascalName>.tsx
     First line 'use client'. Default export, no props. Same structure as Part C:
       - const palette: Palette = {...}
       - const ITEMS: Record<string, Item> = {...}   (if the room has items)
       - small local sub-components for custom props (pure meshes)
       - function Scene({...state, ...callbacks}) {
           <RoomLights/> <RoomShell palette floorDecor/> <ExitDoor solved lock/>
           then four <OnWall dir="North|East|South|West"> blocks }
       - export default function <PascalName>() {
           const puzzle = usePuzzle(door.number, { door, theme: '<AmbientTheme>', items: ITEMS });
           ...useState for puzzle state...
           puzzle.solve() when right; puzzle.fail('') when wrong;
           return <PuzzleRoom puzzle walls objects objective hints successText
                    scene={<Scene .../>} widgets notes examine />; }
     Import engine code ONLY via '@/game/rooms/daniel-theme/...'.

D) src/game/rooms/<theme>/registry.ts            (create, or ADD to it)
     import dynamic from 'next/dynamic';
     import type { ComponentType } from 'react';
     export const <owner>Rooms: Record<string, ComponentType> = {
       '<door-id>': dynamic(() => import('./room-NN/<PascalName>')),
     };

E) Wiring: the ONLY shared files you may edit, minimal additions only:
   src/app/doors/[doorId]/page.tsx
     - import <owner>Rooms and <owner>Doors.
     - Type the map explicitly, or TypeScript fails when indexing by string:
         const rooms: Record<string, ComponentType> = { ...danielRooms, ...<owner>Rooms };
       (import type { ComponentType } from 'react')
     - Add ...<owner>Doors to the `doors` array.
   src/app/themes/[themeId]/page.tsx
     - {theme.id === '<theme>' && <DoorList doors={<owner>Doors} />}
   Leave every other theme's lines exactly as they are.

=============================================================================
PHASE 5 · STYLE GUIDE: THE DOORSCAPE STORYBOOK LOOK (apply during M2-M4)
=============================================================================
The look comes from the engine: PuzzleRoom's art style is 'storybook' (flat
lighting, thin ink outlines, calm colours, no shadows). Don't pass `art`,
don't add your own lights, post-processing, shadows, fog, sparkles or bloom.
Your job is good shapes, good colours and a FULL room.

Palette
  - Colours that say the theme at a glance. Walls light and calm, band (lower
    wall) darker, stripe as an accent, floor mid-tone.
  - Surfaces: 'plaster' walls, 'wood' band and floor work everywhere. Use
    'grass', 'tile', 'carpet', 'brick', 'concrete' only where they fit.
  - Examples:
      cosy nursery ... wall '#f3d9e3' band '#9a4a6a' stripe '#f2d23a' floor '#c9a27a'
      jungle ......... wall '#dfe9d6' band '#3f6b46' stripe '#e8c26a' floor '#8a6a4a'
      ocean .......... wall '#d6e9f2' band '#2d5f8a' stripe '#f2e3b5' floor '#c9b48a'
      spooky attic ... wall '#d8d0e0' band '#4a3a5a' stripe '#8a7fb0' floor '#6b5a4a'
  - Props: saturated but soft colours (#e5484d red, #2d8fd8 blue, #f2d23a
    yellow, #3fae5a green, #9a4ac8 purple, #f08acb pink). Never pure #000 or #fff
    on big surfaces.

Coordinates and scale (metres; inside <OnWall> they are wall-local)
  - x: -4 (left) to 4 (right) as you face the wall. y: 0 = floor, 4 = ceiling.
    z: distance out from the wall into the room.
  - Flat things on a wall: z 0.02-0.05. Furniture against a wall: z about half its depth.
  - Main clues at eye level: y 1.2-2.4. Big signs and banners: y 2.6-3.4.
  - Keep the exit clear: North wall, x -0.8..0.8, y 0..2.3. The lock goes on
    the door through ExitDoor's `lock` prop.
  - Corners (|x| > 3.2) are for plants, crates and tall props.
  - Real-world sizes: table height 0.75-0.8, chair seat 0.45, shelf 0.25 deep,
    door 2.2 tall, a book 0.2 tall, a mug 0.1.

GROUNDING (the most common bug: check every prop with arithmetic)
  - Each object rests on the floor (y = 0), a shelf top, a table top
    (y = table height), a hook, or is flat on the wall.
  - three.js meshes are centred on their middle: a box of height h sits on the
    floor at y = h/2, a sphere of radius r at y = r, a cylinder of height h at y = h/2.
  - Small things on furniture: y = furniture top + half their height.
  - Write a short comment next to any non-obvious y value showing the sum.

Density
  - At least 5 decorative props per wall, plus a rug or floor decoration.
    Fill the corners, upper walls (frames, shelves, banners) and the floor.
  - Decoration never covers or overlaps a puzzle object or its click area.

Text and art
  - All writing lives in the world: <Sign lines>, <Label>, <Picture draw>, notes.
  - In <Picture draw={(ctx, w, h) => ...}>, call fitFont(ctx, text, maxWidth,
    size, family) before EVERY fillText, and pass maxWidth to fillText.
  - Fonts: 'Georgia' for printed or elegant text, Arial for labels; handwriting
    comes from notes.
  - Draw pictures with simple flat shapes. No external images.

Sound
  - Give every Interactive / Draggable a fitting `sound` from the Sfx list
    ('wood', 'metal', 'paper', 'glass', 'plastic', 'leather', ...).
  - Pick the usePuzzle `theme` ambience from the AmbientTheme list: 'lounge'
    (calm), 'library' (quiet), 'arcade', 'gym', 'stadium', 'casino', 'arena', 'locker'.

=============================================================================
ENGINE CHEAT SHEET (confirm against the files you read)
=============================================================================
usePuzzle(door.number, { door, theme, items?, recipes?, startItems?, startTools?,
                         lightsOn?, par? })   -> puzzle
  puzzle.solve()  puzzle.fail('')  puzzle.addItem(id)  puzzle.removeItem(id)
  puzzle.inHand  puzzle.inventory  puzzle.unlockTool('uv'|'lens')
  puzzle.solved  puzzle.lightsOn / toggleLights()
  Item = { id, label, icon (emoji), description? }
  Recipe = { a, b, result, message }  (combine two inventory items)

<PuzzleRoom puzzle walls objects objective hints successText scene
            widgets? examine? notes? intercept? par? />
  widgets[id]  = () => JSX shown in a panel when that object is clicked
                 (ControlledDials, OrderList, buttons...).
  notes[id]    = { text, headline?, kind?: 'sticky'|'newspaper', color?, signature? }
                 -> the paper flies up big and animated.
  examine[id]  = { model: <JSX centred at 0,0,0, about 1 unit>, text?, secret? }
  You can build notes/widgets conditionally (e.g. a note only once a box is open).

Interactive  { id, position, rotation?, scale?, onSelect?, onUse?(itemId)=>bool,
               onDouble?, sound?, disabled?, focus?: [w,h], focusFrom? }
  - focus zooms the camera to frame w x h metres. Use it for anything small.
  - The id must also be listed in `objects`.
FocusArea    { id, center, size:[w,h], from?, children }  zoom on a group first.
Draggable    { id, position, onDrop(zoneId)=>bool, disabled?, sound? } + DropZone { id, position, radius?, accepts? }
Openable     { open, kind: 'hinge'|'drawer'|'lid', amount?, position?, children }
Knob { value, steps, onChange, position, labels? }   Lever { pulled, onPull, position }
Fader { value, onChange, position, steps? }   useHold({ ms, onRelease, onFull })
Label { text, position, size?, color?, width? }   HiddenInk { text, position, size? } (UV only)
Sign  { lines, position, width, height, bg?, fg?, font? }   Framed { position, width, height, color?, children }
Picture { draw, position, width, height, transparent? }   Box { size, position, color, surface?, radius? }
ExitDoor { solved, color?, frame?, lock?: JSX, bar? }  (the lock JSX is placed on the door for you)
Widgets: ControlledDials { values, onChange, onSubmit, max? }  OrderList { items, onSubmit }

=============================================================================
HARD RULES (all phases)
=============================================================================
 1. Do NOT modify anything in src/game/rooms/daniel-theme/ or
    src/content/themes/daniel-theme/. Import from it; never copy engine files
    into my folder. If you truly need an engine change, STOP and explain.
 2. No instructions, tutorials, tooltips or info cards for the player. Clues
    are part of the world. Keep `text: ''` in objects unless it is pure
    flavour. Use puzzle.fail('') with an empty message.
 3. Nothing floats, nothing clips through furniture, no text overflows.
 4. No downloaded images, models, fonts or sounds. Everything is code.
 5. All player-facing text in English.
 6. TypeScript strict: no `any`, no `@ts-ignore`, no unused imports. Follow
    eslint (no writing to refs during render; event handlers must NOT start
    with `use`; keys on every list item).
 7. Stable kebab-case ids, unique in the room, identical in `objects`, in the
    scene and in widgets/notes/examine.
 8. Don't commit, push or open a PR unless I ask. Never touch `main`.
 9. Never start a long-running process you can't stop (like `pnpm dev`) in
    the foreground. Assume I run the dev server myself; ask if you need it.
10. If a command fails because of the sandbox or network (e.g. installing
    packages), tell me the exact command to run myself. Don't work around it.

=============================================================================
PHASE 6 · VERIFY AND REPORT
=============================================================================
 1. npx tsc --noEmit -p .   -> 0 errors
 2. pnpm lint                -> 0 errors in my files
 3. pnpm build               -> succeeds
 4. Visual check:
    - IF you can drive a browser: open http://localhost:3000/doors/<door-id>,
      screenshot all 4 walls, check grounding, text fit, overlap, a clear exit
      and a full room; fix and re-screenshot. Then play from a fresh reload to
      the open door using only in-world clues, try one wrong answer, and click
      the open door to see the "cleared" screen.
    - IF you can't: say so plainly and give me a numbered CHECKLIST of exactly
      what to look at on each wall (each prop and where it should sit) and the
      exact clicks to solve the room. WAIT for my report, then fix what I found.
 5. FINAL REPORT:
    - files created / changed (paths);
    - the solution and clue chain in one paragraph (for the team README);
    - what was verified, and what wasn't, said plainly.

Start now with Phase 1.
````

---

## Part C · Complete tested example: "The Greenhouse"

A difficulty-2 door. The chain:
1. Open the drawer on the South workbench. You get a small key.
2. Use the key on the seed box. It opens.
3. Read the note in the box: "water them in the order on the chalkboard… count the flowers".
4. The West chalkboard shows red, blue, yellow.
5. Count the flowers in those pots on the East shelf: red 4, blue 7, yellow 2.
6. Enter **472** on the exit lock.

To use it as a starting point (or when the AI asks you to paste Part C), replace `example-theme` / `example` with your theme and owner. Then follow Part B step 2.

### `src/content/themes/example-theme/rooms/room-01/room.ts`

```ts
import type { DanielDoor } from '@/content/themes/daniel-theme/doors';
import type { RoomObject, RoomWall } from '@/game/rooms/daniel-theme/types';

export const door: DanielDoor = {
  id: 'example-01',
  themeId: 'example-theme',
  number: 1,
  name: 'The Greenhouse',
  roomId: 'example-theme-room-01',
  puzzleId: 'example-theme-room-01-puzzle',
  kind: 'games',
  difficulty: 2,
  playable: true,
};

/** Pots on the shelf, left to right. The planting guide tells which ones count. */
export const POTS = [
  { id: 'pot-1', color: '#e5484d', flowers: 4 },
  { id: 'pot-2', color: '#f2d23a', flowers: 2 },
  { id: 'pot-3', color: '#2d8fd8', flowers: 7 },
];
/** The guide says: red, then blue, then yellow. */
export const SOLUTION = [4, 7, 2];

export const walls: RoomWall[] = [
  { id: 'north', direction: 'North', name: 'The exit', description: 'A glass door with a three-digit lock.' },
  { id: 'east', direction: 'East', name: 'Potting shelf', description: 'Three pots of flowers.' },
  { id: 'south', direction: 'South', name: 'Workbench', description: 'A bench with a drawer.' },
  { id: 'west', direction: 'West', name: 'Planting guide', description: 'A chalkboard.' },
];

export const objects: RoomObject[] = [
  { id: 'exit-lock', wallId: 'north', label: 'Lock', title: 'Lock', text: '' },
  ...POTS.map((p, i) => ({ id: p.id, wallId: 'east', label: `Pot ${i + 1}`, title: `Pot ${i + 1}`, text: '' })),
  { id: 'drawer', wallId: 'south', label: 'Drawer', title: 'Drawer', text: '' },
  { id: 'seed-box', wallId: 'south', label: 'Seed box', title: 'Seed box', text: '' },
  { id: 'guide', wallId: 'west', label: 'Chalkboard', title: 'Chalkboard', text: '' },
];

export const objective = 'Find the code for the greenhouse door.';
export const hints = [
  'Something in the workbench drawer opens something else on the bench.',
  'The note in the seed box says how to read the chalkboard.',
  'Count the flowers in each pot, in the order of the colours on the chalkboard: red, blue, yellow.',
];
```

> **Note:** in a real theme, put `door` in `src/content/themes/<theme>/doors.ts` and import it here. It sits in `room.ts` here only to keep the example self-contained.

### `src/game/rooms/example-theme/room-01/Greenhouse.tsx`

```tsx
'use client';

import { useState } from 'react';
import { door, hints, objective, objects, POTS, SOLUTION, walls } from '@/content/themes/example-theme/rooms/room-01/room';
import { Interactive, Openable } from '@/game/rooms/daniel-theme/engine/interact';
import { fitFont } from '@/game/rooms/daniel-theme/canvasTexture';
import { Box, ExitDoor, OnWall, PanelMesh, Picture, RoomLights, RoomShell, Table, type Palette } from '@/game/rooms/daniel-theme/kit';
import { Crate, Plant, Rug, Shelf, WallClock } from '@/game/rooms/daniel-theme/props';
import { PuzzleRoom, usePuzzle } from '@/game/rooms/daniel-theme/PuzzleRoom';
import { ControlledDials } from '@/game/rooms/daniel-theme/widgets';
import type { Item } from '@/game/rooms/daniel-theme/engine/game';

const palette: Palette = { wall: '#dfe9d6', line: '#c9d8bd', band: '#3f6b46', stripe: '#e8c26a', floor: '#8a6a4a', ceiling: '#f3f6ee', pattern: 'plain', wallSurface: 'plaster', bandSurface: 'wood' };

const ITEMS: Record<string, Item> = {
  'small-key': { id: 'small-key', label: 'Small key', icon: '🗝️' },
};

/** A pot with N flower heads. Everything rests on the shelf (y = 0 is the shelf top). */
function Pot({ color, flowers }: { color: string; flowers: number }) {
  return (
    <group>
      <mesh position={[0, 0.12, 0]}><cylinderGeometry args={[0.16, 0.12, 0.24, 20]} /><meshStandardMaterial color="#b8643a" /></mesh>
      {Array.from({ length: flowers }, (_, i) => {
        const a = (i / flowers) * Math.PI * 2;
        return (
          <group key={i} position={[Math.cos(a) * 0.08, 0.24, Math.sin(a) * 0.08]}>
            <mesh position={[0, 0.1, 0]}><cylinderGeometry args={[0.008, 0.008, 0.2, 6]} /><meshStandardMaterial color="#3f8a3f" /></mesh>
            <mesh position={[0, 0.21, 0]}><sphereGeometry args={[0.035, 12, 10]} /><meshStandardMaterial color={color} /></mesh>
          </group>
        );
      })}
    </group>
  );
}

function Scene({ solved, drawerOpen, boxOpen, onDrawer, onBox }: { solved: boolean; drawerOpen: boolean; boxOpen: boolean; onDrawer: () => void; onBox: (item: string) => boolean }) {
  return (
    <>
      <RoomLights color="#fffaf0" />
      <RoomShell palette={palette} floorDecor={<Rug position={[0, 0, 0]} size={[3, 2]} color="#6b8a5a" border="#e8c26a" />} />
      <ExitDoor
        solved={solved}
        color="#7aa38a"
        frame="#3f6b46"
        lock={<Interactive id="exit-lock" position={[0, 0, 0]} focus={[0.6, 0.6]}><PanelMesh color="#2f3a33" screen="#e8c26a" /></Interactive>}
      />

      <OnWall dir="North">
        <Plant position={[-2.6, 0, 0.4]} scale={1.3} />
        <Plant position={[2.6, 0, 0.4]} scale={1.1} />
        <WallClock position={[2.4, 2.8, 0.03]} hour={9} minute={0} />
      </OnWall>

      <OnWall dir="East">
        <Shelf position={[0, 1.2, 0]} width={3} />
        {POTS.map((p, i) => (
          <Interactive key={p.id} id={p.id} position={[-1 + i, 1.22, 0.17]} focus={[1.2, 0.8]}>
            <Pot color={p.color} flowers={p.flowers} />
          </Interactive>
        ))}
        <Crate position={[2.6, 0, 0.4]} size={0.6} />
      </OnWall>

      <OnWall dir="South">
        <Table position={[-1, 0, 0.6]} size={[1.8, 0.8]} height={0.8} />
        <Interactive id="drawer" position={[-1, 0.62, 1.0]} onSelect={onDrawer}>
          <Openable open={drawerOpen} kind="drawer">
            <Box size={[0.6, 0.18, 0.5]} position={[0, 0, -0.25]} color="#6b4a2f" surface="wood" radius={0.01} />
          </Openable>
        </Interactive>
        <Interactive id="seed-box" position={[-0.6, 0.8, 0.5]} onUse={onBox} focus={[0.8, 0.6]}>
          <Box size={[0.4, 0.2, 0.3]} position={[0, 0.1, 0]} color="#a8743f" radius={0.02} />
          <Openable open={boxOpen} kind="lid" position={[0, 0.2, -0.15]}>
            <Box size={[0.42, 0.03, 0.32]} position={[0, 0.015, 0.15]} color="#8a5a2f" radius={0.01} />
          </Openable>
        </Interactive>
      </OnWall>

      <OnWall dir="West">
        <Interactive id="guide" position={[0, 2.0, 0.03]} focus={[2.2, 1.4]}>
          <Picture
            position={[0, 0, 0]}
            width={2}
            height={1.2}
            draw={(ctx, w, h) => {
              ctx.fillStyle = '#2f3a33'; ctx.fillRect(0, 0, w, h);
              ctx.fillStyle = '#f4efe0'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
              fitFont(ctx, 'TODAY WE WATER', w * 0.8, h * 0.14, 'Georgia');
              ctx.fillText('TODAY WE WATER', w / 2, h * 0.22, w * 0.9);
              ['#e5484d', '#2d8fd8', '#f2d23a'].forEach((c, i) => {
                ctx.fillStyle = c; ctx.beginPath(); ctx.arc(w * (0.3 + i * 0.2), h * 0.62, h * 0.11, 0, Math.PI * 2); ctx.fill();
              });
            }}
          />
        </Interactive>
        <Plant position={[2.6, 0, 0.4]} />
      </OnWall>
    </>
  );
}

export default function Greenhouse() {
  const puzzle = usePuzzle(door.number, { door, theme: 'lounge', items: ITEMS });
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [boxOpen, setBoxOpen] = useState(false);
  const [code, setCode] = useState([0, 0, 0]);

  function openDrawer() {
    if (drawerOpen) return;
    setDrawerOpen(true);
    puzzle.addItem('small-key');
  }

  function applyToBox(item: string) {
    if (item !== 'small-key' || boxOpen) return false;
    setBoxOpen(true);
    puzzle.removeItem('small-key');
    return true;
  }

  function tryCode() {
    if (code.every((d, i) => d === SOLUTION[i])) puzzle.solve();
    else puzzle.fail('');
  }

  return (
    <PuzzleRoom
      puzzle={puzzle}
      walls={walls}
      objects={objects}
      objective={objective}
      hints={hints}
      successText="Red, blue, yellow: 4, 7, 2. The glass door swings open."
      scene={<Scene solved={puzzle.solved} drawerOpen={drawerOpen} boxOpen={boxOpen} onDrawer={openDrawer} onBox={applyToBox} />}
      notes={boxOpen ? { 'seed-box': { kind: 'sticky', text: 'Water them in the order\non the chalkboard.\nOne number per pot:\ncount the flowers.' } } : {}}
      widgets={{ 'exit-lock': () => <ControlledDials values={code} onChange={setCode} onSubmit={tryCode} /> }}
    />
  );
}
```

### `src/game/rooms/example-theme/registry.ts`

```ts
import dynamic from 'next/dynamic';
import type { ComponentType } from 'react';

export const exampleRooms: Record<string, ComponentType> = {
  'example-01': dynamic(() => import('./room-01/Greenhouse')),
};
```

### Wiring in `src/app/doors/[doorId]/page.tsx`

```tsx
import type { ComponentType } from 'react';
import { exampleRooms } from '@/game/rooms/example-theme/registry';
import { door as exampleDoor } from '@/content/themes/example-theme/rooms/room-01/room';

// Explicit type: without it, TypeScript can't index the merged object by a string id.
const rooms: Record<string, ComponentType> = { ...danielRooms, ...exampleRooms };
const doors = [...danielDoors, finalDoor, exampleDoor];
```

---

## Part D · Troubleshooting

| Symptom | Cause | Tell the AI |
| --- | --- | --- |
| `/doors/<id>` shows 404 | Registry not merged, or the id doesn't match | "Check that my registry is spread into `rooms` in `src/app/doors/[doorId]/page.tsx` and the id matches the door id exactly." |
| `Element implicitly has an 'any' type` in the doors page | The merged `rooms` object isn't typed | "Type it as `Record<string, ComponentType>`." |
| `'door' does not exist in type Partial<GameOptions>` | Old engine on your branch | Part A2: get the latest engine merged, then pull. |
| "Door NN is locked, finish the previous door" | `prerequisiteDoorId` isn't completed | Locks are off in `pnpm dev`. In a build, finish the previous door first. |
| Black screen or the room never loads | A runtime error in your scene | "Read the browser console errors and fix them." |
| Props float or sink | Wrong y (centre vs bottom) | "Go through every prop's y using the GROUNDING rules, then screenshot each wall again." |
| Text spills out of a sign | No fitFont or maxWidth | "Use fitFont and maxWidth on every fillText, or shorten the text." |
| Clicking an object does nothing | Missing Interactive id in `objects`, or another mesh is on top | "Make sure the id is in `objects`, and move decoration away from it." |
| The room looks empty | Not enough decoration | "Add at least 6 more props per wall from props.tsx and door-101/decor.tsx, grounded, away from the puzzle." |
| The look is dark or shiny | Custom lights, metals or `art` override | "Remove custom lights and the `art` prop; keep the storybook defaults." |
| The AI edits `daniel-theme` | It's ignoring rule 1 | "Stop. Revert your changes to daniel-theme and import from it instead." |

---

## Part E · Known engine limits (as of December 2026)

These belong to the shared engine. **Don't patch them in your door.** Tell Daniel instead.

- **"Next door" on the success screen follows Daniel's list.** After clearing `example-01`, it offers "Door 02 · Giant Simon". The "Menu" button goes to Sports & Games.
- **Medals and achievements** are stored with the same progress system as Daniel's doors.
- **`DanielDoor` requires `kind: 'sports' | 'games'`.** Use `'games'` for every other theme; it has no effect on your room.
