# DoorScape cheat sheet: how to clear every door

The game has **21 doors**: the 20 Sports & Games doors (`/doors/daniel-01` … `/doors/daniel-20`) plus the final door, **Door 21 · The House at the End** (`/doors/daniel-21`), which opens after door 20.

> While running `pnpm dev`, door locks are off, so any door can be opened directly. A production build makes you clear them in order.

## Who owns which doors

Each member owns 4 doors: they test them, present them and report bugs on them. Each member's doors live in their folder: `src/doors/<name>/door-NN/`. The split uses snake order by difficulty, so everyone gets a mix of easy and hard doors with the same total difficulty. Door 21 is the finale, and the whole team owns it.

| Member | Doors | Folder | Difficulty mix |
| --- | --- | --- | --- |
| Daniel | 01, 10, 11, 20 | `src/doors/daniel/` | ★1 ★3 ★3 ★5 |
| Jenna | 02, 09, 12, 19 | `src/doors/jenna/` | ★1 ★3 ★3 ★5 |
| Brynlee | 03, 08, 13, 18 | `src/doors/brynlee/` | ★1 ★3 ★4 ★5 |
| Andrew | 04, 07, 14, 17 | `src/doors/andrew/` | ★2 ★2 ★4 ★5 |
| Boston | 05, 06, 15, 16 | `src/doors/boston/` | ★2 ★2 ★4 ★4 |
| Everyone | 21 | `src/doors/team/` | Final door |

## Controls (all doors)

- **Turn:** the ‹ › arrows. **Look up or down:** the ^ ˅ arrows.
- **Click** something to use it or zoom in. **Right-click** to examine it in 3D. **Scroll** to zoom.
- **Inventory** is at the bottom: click an item to hold it, then click where to use it.
- **Decoys:** laptops, TVs, lamps, wardrobes, side-table drawers and boxes react when clicked, but they're only decoration. They never hold a clue.

## The doors

| # | Door | Owner | How to clear it |
| --- | --- | --- | --- |
| 01 | The Locker Room | Daniel | Open the **COACH** locker → bag → note. Right-click the jerseys and turn them to see the patches on the front. The code = the numbers of the **▲, ★, ●** jerseys, in the order on the whiteboard (random each visit). |
| 02 | Giant Simon | Jenna | Turn the lights on (glowing switch, West wall), press **START**, repeat the 4 flashes. Read exit code **7394** on the Simon panel or TV, then enter it in the lock beside the North door. |
| 03 | The Trophy Room | Brynlee | Drag only the **champions** onto the podium, oldest first: **Shield 1987, Star 1995, Cup 1998, Boot 2003, Ball 2010**. |
| 04 | The Arcade | Andrew | Find 6 tokens and insert them all:<br>• on top of the racing cabinet (look up);<br>• under the bench (look down);<br>• in the middle drawer;<br>• from the claw machine (release at 70–90%);<br>• from the scratch card → vending machine **B2**;<br>• by beating air hockey. |
| 05 | The Weight Room | Boston | **CXL = 140 kg**, and the bar weighs 20 (written in the mirror). Load **60 kg per side** (e.g. 25 + 20 + 15), then hold **LIFT** to 100%. |
| 06 | Roll the Dice | Boston | Spin the foosball rods 3× → UV light → read rule 3 on the felt. Shake the cup, lock the dice, and arrange them **6 5 4 3**. |
| 07 | The Tactics Board | Andrew | Defense **2, 4** · Midfield **5, 7, 8** · Attack **10**. Then draw **4 → 7 → 10** in one stroke. |
| 08 | Retro Console | Brynlee | Plug the cable into the TV, combine controller + batteries, and use them on the console. The cartridges are in the drawer, under the rug, behind a poster corner and on top of the shelf. Insert them in this order: **Rising Sun, Star Quest, Origins, Final Orbit**. |
| 09 | The Referee | Jenna | Take the magnifier from the bag. The 5 differences are top left, top middle, top right, center and bottom middle (**flag, shirt number, missing defender, ball, cone**). |
| 10 | Domino Chain | Daniel | Between **[6\|2]** and **[4\|1]**, place **[2\|5] [5\|3] [3\|4]**, then push the first domino. |
| 11 | Stadium Lights | Daniel | Pull the breaker lever down, turn the dimmer to 100%, then flip **top-left, center, bottom-right**. |
| 12 | Poker Face | Jenna | Sink the 8-ball → cipher wheel → shift 3. Pick the **3, 5, 6, 7, 9 of hearts**. |
| 13 | Penalty Shootout | Brynlee | Read the scouting report, then shoot **Right, Center, Center, Left, Left**. |
| 14 | The Tilt Maze | Andrew | Tilt carefully to roll the marble to the flag on both levels. Avoid the holes. |
| 15 | The Boxing Ring | Boston | On the metronome beat: **Jab, Jab, Cross, Hook, Cross, Uppercut, Hook, Cross**. |
| 16 | Checkmate | Boston | Drag **Re2–e8** (check), then **Re1xe8**: checkmate on the back rank. |
| 17 | Jersey Numbers | Andrew | **Alex #11 forward · Blake #3 keeper · Casey #23 defender · Drew #8 midfielder**. |
| 18 | The Color Cube | Brynlee | Drag the painting aside. Turn block 1 **×2**, block 3 **×3**, block 4 **×2** (forward) to match **★ ● ■ ▲** above the door. |
| 19 | Moving Hoop | Jenna | At **55°**, use power **7.5, 8.7, 8.2** on the sliders, or hold the ball and release at the right point on the meter. Three baskets in a row. |
| 20 | The Grand Arena | Daniel | Four steps:<br>1. **Memory:** use the whistle on Simon, then repeat 6 steps.<br>2. **Glory:** enter **4-7-1-9**.<br>3. **Light:** plug in the laser, then set the mirrors **/ / \\**.<br>4. **Final shot:** **55° / 8.5**. |

## Door 21 · The House at the End (everyone)

Six rooms joined by open archways, with one exit in the Hall. Each room gives you something the next one needs.

| Step | Room | What to do | You get |
| --- | --- | --- | --- |
| 1 | Nursery (pink arch) | Put the 4 Humpty Dumpty cards in rhyme order: **wall → fall → horses → broken** | Sheet music, 👑 crown piece |
| 2 | Music room (red arch) | Put the sheet on the piano stand and play the colours **Mi, Fa, Do, Sol, Sol, Si** | UV torch, 🎵 note piece |
| 3 | Game room (green arch) | Shine the UV torch: "Add the darts". **19 + 7 + 11 = 37** → set the locker wheels to **3, 7** | Compass, ⚽ ball piece |
| 4 | Conservatory (through the game room) | Put the compass on the map: map-north points **left**. From the monkey idol go 2 N, 3 E, 1 S → **middle column, second row from the wall**. Hold to dig | Attic key, 🍃 leaf piece |
| 5 | Attic (hatch in the Hall ceiling: look up) | The mirror reads backwards: "The trunk keeps the clock's time". The Hall clock says **8:25** → trunk **8 2 5**. Shine the UV torch under the portraits for the numerals | 👻 ghost piece, final order |
| 6 | Hall | Put the pieces in the exit lock in portrait order: **⚽ → 👑 → 👻 → 🎵 → 🍃** | The way out |

A wrong order in the final lock gives all five pieces back.
