# Daniel's Theme: Sports & Games

20 rooms, alternating sports (odd doors) and games (even doors). Each room is a
little harder than the one before it.

## How difficulty increases

| Level | Doors | What changes |
| --- | --- | --- |
| ★1 Warm-up | 1–3 | One step, visible clues, few objects, free hints |
| ★2 Easy | 4–7 | More objects, some distractors, clues spread around the room |
| ★3 Medium | 8–12 | Two steps: solving one part reveals the clue for the next |
| ★4 Hard | 13–16 | Precision or timing (always with a non-timed alternative), longer sequences, fewer hints |
| ★5 Expert | 17–20 | Pure logic or physics with several variables; door 20 combines earlier mechanics |

Global rules:

- Each new mechanic first appears in an easy room and comes back harder later
  (for example, Simon on door 2 and boxing combos on door 15).
- Hints cost more as you go: free on ★1, then limited per room.
- Never rely on color alone: always pair it with a symbol, number, or sound.

## Doors

| # | Type | Room | Puzzle | ★ | What makes it harder |
| --- | --- | --- | --- | --- | --- |
| 01 | Sports | Locked locker room | combination | 1 | 3-digit code; the jersey numbers are in plain sight |
| 02 | Games | Giant Simon | sequence + code | 1 | Repeat 4 light and sound steps, then enter the earned code at the exit |
| 03 | Sports | Trophy room | object-placement | 1 | Sort 5 trophies by the year on their plaques |
| 04 | Games | Arcade | hidden-object | 2 | Find 6 tokens, some hidden behind or under objects |
| 05 | Sports | Weight gym | combination | 2 | Load the bar to an exact weight with limited plates (several wrong combinations) |
| 06 | Games | Dice | combination | 2 | Turn 4 dice so the visible faces add up to a target and match a rule |
| 07 | Sports | Tactics board | object-placement | 2 | Place 7 players in the formation described by a coach's note |
| 08 | Games | Retro console | key-lock | 3 | Find cartridges, then insert them in saga order (the order is on a poster) |
| 09 | Sports | Referee | hidden-object | 3 | Find 5 fouls in a frozen play; each one reveals a digit for the exit |
| 10 | Games | Dominoes | object-placement | 3 | Build a chain where the ends match and it reaches the switch |
| 11 | Sports | Dark stadium | switch-logic | 3 | Each switch toggles its neighboring floodlights too ("Lights Out" style) |
| 12 | Games | Poker cards | deduction | 3 | Build the requested hand using clues that rule cards out |
| 13 | Sports | Penalty kicks | sequence | 4 | Read the goalkeeper's pattern and shoot 5 times without a miss |
| 14 | Games | Tilt maze | physics | 4 | Steer a marble around holes; the maze has two levels |
| 15 | Sports | Boxing ring | sequence | 4 | 8-move combo with rhythm (Simon from door 2, harder) |
| 16 | Games | Chess | deduction | 4 | Mate in two |
| 17 | Sports | Jersey numbers | deduction | 5 | Logic grid: work out each player's number and position from 7 notes |
| 18 | Games | Color cube | switch-logic | 5 | Turn faces until they match a pattern (colors plus symbols) |
| 19 | Sports | Moving hoop | physics | 5 | Angle, power, and a moving hoop; three baskets in a row |
| 20 | Games | Final Boss: The Grand Arena | sequence + combination | 5 | Mixes mechanics from earlier doors: a sequence, a combination, and a final shot |

## Status

All 20 rooms are playable at `/doors/daniel-01` … `/doors/daniel-20`.
While running `pnpm dev`, door locks are skipped so any door can be opened
directly. Production builds enforce the order.

Code layout:

- `src/doors/<member>/door-NN/`: each door lives in the folder of the team member
  who owns it (see `src/doors/README.md`). `room.ts` holds walls, objects, clues,
  hints and solution data; the `.tsx` file is the 3D scene and puzzle logic.
- `src/doors/registry.ts`: every door ID → its room component.
- `src/game/rooms/daniel-theme/engine/`: the shared game engine
  - `stage.tsx`: canvas, camera rig (turn, look up/down, zoom, magnifier, shake,
    exit dolly), post-processing (outline, ambient occlusion, bloom, vignette),
    environment reflections, soft shadows, dust, confetti, UV light.
  - `materials.tsx`: procedural PBR textures (wood, brick, felt, leather,
    metal, carpet…) with normal and roughness maps. No downloads.
  - `interact.tsx`: click/double-click/right-click objects, drag & drop with
    drop zones, press-and-hold meters, knobs, levers, faders, drawers/doors,
    scratch cards, invisible ink, glow-in-the-dark paint, labels.
  - `game.tsx`: room state (inventory, combining, tools, lights, journal,
    coach, lockout, timer, stars, medals).
  - `audio.ts`: synthesized sound effects and the shared soundtrack from `public/audio/main_theme_loop.mp3`.
  - `hud.tsx`, `examine.tsx`: inventory, tools, hold meter, coach bubble,
    timer, title card, 3D close-up viewer.
- `props.tsx`: detailed props (lockers, bags, trophies, medals, calendars,
  newspapers, clocks, TVs, vending machine, bleachers, plants…).
- `minigames.tsx`: air hockey and pool.
- Physics (Rapier) is used in doors 10 and 14.

## Answers (for testing)

| # | Answer |
| --- | --- |
| 01 | Open the COACH locker → bag → note. Examine jerseys to see the front patches. Code = numbers of the ▲, ★, ● jerseys (random every visit). |
| 02 | Switch the lights on (glowing switch, west wall), press START, repeat 4 flashes. |
| 03 | Drag only champions onto the podium: Shield, Star, Cup, Boot, Ball. |
| 04 | Tokens: top of racing cabinet (look up), under bench (look down), middle drawer, claw (release at 70–90%), scratch card → vending B2, beat air hockey. Insert all 6. |
| 05 | CXL = 140, bar = 20 (mirror). Load 60 kg per side (e.g. 25 + 20 + 15), hold LIFT to 100%. |
| 06 | Spin the foosball rods 3× → UV light → read rule 3 on the felt. Shake the cup, lock dice, arrange 6 5 4 3. |
| 07 | Defense 2, 4 · Midfield 5, 7, 8 · Attack 10, then draw 4 → 7 → 10 in one stroke. |
| 08 | Plug cable into TV, combine controller + batteries, use on console. Cartridges: drawer, under rug, behind poster corner, top of shelf. Insert Rising Sun, Star Quest, Origins, Final Orbit. |
| 09 | Take the magnifier from the bag. Differences: top left, top middle, top right, center, bottom middle. |
| 10 | [2\|5] [5\|3] [3\|4], push. |
| 11 | Pull the breaker lever down, dimmer to 100%, flip top-left, center, bottom-right. |
| 12 | Sink the 8-ball → cipher wheel → shift 3. Pick 3, 5, 6, 7, 9 of hearts. |
| 13 | Swipe Right, Center, Center, Left, Left. |
| 14 | Physics marble: tilt carefully to the flag on both levels. |
| 15 | Jab, Jab, Cross, Hook, Cross, Uppercut, Hook, Cross, each on the metronome beat. |
| 16 | Drag Re2–e8, then Re1xe8. |
| 17 | Alex 11 FWD · Blake 3 GK · Casey 23 DEF · Drew 8 MID. |
| 18 | Drag the painting aside. Turn block 1 ×2, block 3 ×3, block 4 ×2 (forward). |
| 19 | 55°: power 7.5, 8.7, 8.2 (sliders), or hold the ball and release at the right meter. |
| 20 | Whistle on Simon + 6 steps · Glory 4-7-1-9 · plug laser, mirrors / / \\ · final shot 55° / 8.5. |

## The 100 ideas: where they are

✅ done · ◐ partly · ✗ not yet

| # | Idea | Status |
| --- | --- | --- |
| 1 | Drag and drop | ✅ 03, 05, 06, 07, 08, 10, 16, 17, 18, 20 |
| 2 | Inventory | ✅ 04, 06, 08, 20 |
| 3 | Combine items | ✅ 08 |
| 4 | 3D inspection | ✅ 01, 03, 07, 16 (right-click any object) |
| 5 | Zoom | ✅ scroll wheel everywhere |
| 6 | Hold to charge | ✅ 19, 20 |
| 7 | Hold to lift | ✅ 05, 04 (claw) |
| 8 | Knobs and dials | ✅ 01, 12 |
| 9 | Levers | ✅ 11 |
| 10 | Faders | ✅ 11 |
| 11 | Swipe to throw | ✅ 13 |
| 12 | Draw a path | ✅ 07 |
| 13 | Rhythm | ✅ 15 |
| 14 | Timed release | ✅ 04, 19 |
| 15 | Double click | ✅ 06, 10, 12 |
| 16 | Right-click to examine | ✅ all rooms |
| 17 | Drawers, lockers, boxes | ✅ 01, 04, 06, 08, 12 |
| 18 | Unscrew lids | ✗ |
| 19 | Scratch | ✅ 04 |
| 20 | UV flashlight | ✅ 06 |
| 21 | Magnifier | ✅ 09 |
| 22 | Light switch | ✅ 02 |
| 23 | Real physics | ✅ 10, 14 |
| 24 | Throw objects with physics | ◐ 10 (ball); 13 and 19 use animated arcs |
| 25 | Stacking | ✗ |
| 26 | Pouring | ✗ |
| 27 | Instruments / sounds | ✅ 02, 09, 15 |
| 28 | Physical 3D keypad | ✅ 02 |
| 29 | Cables | ✅ 08, 20 |
| 30 | Jigsaw | ✗ |
| 31 | Laser and mirrors | ✅ 20 |
| 32 | Look up | ✅ everywhere (04, 08, 18 need it) |
| 33 | Look down | ✅ 04, 06, 14, 16 |
| 34 | Secret behind poster/painting | ✅ 08, 18 |
| 35 | Things appear after actions | ✅ 04, 06, 12 |
| 36–53 | Decor and decoys (posters, calendars, photos, scoreboards, clocks, newspapers, named lockers, bags, bottles/towels/shoes, erased boards, fake trophies, game shelves, jerseys, medals, rulebooks, sticky notes) | ✅ across rooms |
| 49 | Tickets with codes | ◐ 04 scratch card |
| 54 | Graffiti | ✗ |
| 55 | Vending machine | ✅ 04 |
| 56 | TV screens | ✅ 02, 08 |
| 57 | Numbered seats | ✅ 11 |
| 58 | Pennants | ✅ many |
| 59 | Stadium map | ◐ 11 (decor only) |
| 60 | Small safes | ✗ |
| 61 | Clues across walls | ✅ 06, 17 |
| 62 | Chained clues | ✅ 08, 12, 20 |
| 63 | Other number systems | ◐ Roman numerals (05); no binary/braille/morse yet |
| 64 | Perspective clues | ✗ |
| 65 | Color + symbol legends | ✅ 02, 18 |
| 66 | Sound clues | ✗ |
| 67 | Mirror writing | ✅ 05, 16 |
| 68 | Clues that need the lights off | ✅ 02 |
| 69 | Shadow clues | ✗ |
| 70 | Balance scale | ✗ |
| 71 | Statistics | ✗ |
| 72 | Schedules / patterns | ◐ 13 scouting report |
| 73 | Caesar cipher | ✅ 12 |
| 74 | Coordinates | ✗ |
| 75 | Gears | ✅ 18 |
| 76 | Sudoku | ◐ 17 is a logic grid instead |
| 77 | Multi-rule sorting | ✅ 03 |
| 78 | Liar clue | ✅ 17 |
| 79 | Items carried between doors | ✅ 20 (whistle from 09) |
| 80 | Random codes | ✅ 01 |
| 81 | Timer and medals | ✅ all |
| 82 | Lockout after misses | ✅ all |
| 83 | Clues revealed by studying | ✅ 07, 16 |
| 84 | One key out of ten | ✗ |
| 85 | Ramps | ✅ 10 |
| 86 | Pool | ✅ 12 |
| 87 | Foosball | ◐ 06 (spin the rods) |
| 88 | Air hockey | ✅ 04 |
| 89 | Darts | ◐ 06 (clue, not playable) |
| 90 | Bowling | ✅ 10 |
| 91–98 | Material sounds, music, door animation, shake/confetti, coach, journal, achievements, stars | ✅ all |
| 99 | Corridor transition | ◐ title card + white fade |
| 100 | Photo mode | ✅ completion dialog |

## Door 21 · The Midnight Fair (final door)

Route: `/doors/daniel-21`. It opens after door 20. A fair closed for the night: the midway plus three
booths (balloons and milk bottles, duck pond, shooting gallery). Code: `src/doors/team/door-21/`
(`Fair.tsx` is the scene and the puzzle logic, `fair-data.ts` holds every answer, `fair-props.tsx` the fair props).

| Step | Where | What to do | You get |
| --- | --- | --- | --- |
| 1 | Midway (East wall) | Click the **popcorn cart 3 times** to shake it. A coin falls out | 🪙 Coin |
| 2 | Balloon booth (East arch) | Put the coin in the **coin slot**; a cup of darts appears. The kid's drawing on the ticket booth (midway, North wall) shows three balloons: pop **red → yellow → blue**. **Aim with the mouse** (the sight sways), **hold to build power and let go**: about three-quarters power flies straight; too soft drops low, too hard flies high. A wrong colour brings the balloons back | 🔨 Mallet |
| 3 | Midway (North wall) | Use the mallet on the **strongman** pad, then click the pad and **hammer the Space key as fast as you can** for 3 seconds (clicking the pad fast works too). Reach the top and the bell rings, and the light board shows **♥ ★ ☾** | 🎟️ Ticket 1, 🪝 hook |
| 4 | Duck pond (South arch) | Click the pond to look from above. Use the hook on the pond to tie it to the **fishing rod**. Move the hook over the water and **click to drop it when a duck passes under it**; the symbol is on its belly. Catch **♥ → ★ → ☾** in that order (other ducks just go back; a right duck in the wrong order resets) | 🎟️ Ticket 2, 🍾 corks |
| 5 | Shooting gallery (West arch) | Load the corks into the **cork gun**. **Aim with the sight and click to fire**: the cork takes a moment to arrive, so aim a little ahead of the moving target. Only the **gold stars** count; hitting a tin duck resets the streak. Three in a row | 🎟️ Ticket 3, ⚾ softball |
| 6 | Balloon booth (East wall) | Put the softball on the **milk bottle stand**. **Aim at the pyramid, hold to build power and let go**. A firm throw low in the middle knocks them all down; a hit on one side only takes those bottles (and whatever stood on them), so throw again | 🎟️ Ticket 4 |
| 7 | Midway (North wall) | Feed the **4 golden tickets** to the turnstile on the gate | The way out |

**Decoys:** the prize, dart, duck and cork boxes, the side tables, the fortune machine and the lucky wheel all react, but they hold nothing.
