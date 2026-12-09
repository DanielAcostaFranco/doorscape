# DoorScape cheat sheet: how to clear every door

The game has **21 doors**: the 20 Sports & Games doors (`/doors/1` … `/doors/20`) plus the final door, **Door 21 · The Midnight Fair** (`/doors/21`), which opens after door 20.

> While running `pnpm dev`, door locks are off, so any door can be opened directly. A production build makes you clear them in order.

## Who owns which doors

Each member owns 4 doors: they test them, present them and report bugs on them. Each member's doors live in their folder: `src/doors/<name>/door-NN/`. The split uses snake order by difficulty, so everyone gets a mix of easy and hard doors with the same total difficulty. Door 21 is the finale, and the whole team owns it.

| Member | Doors | Folder | Difficulty mix |
| --- | --- | --- | --- |
| Daniel | 01, 10, 11, 20 | `src/doors/daniel/` | ★1 ★3 ★3 ★5 |
| Jenna | 02, 09, 12, 19 | `src/doors/jenna/` | ★1 ★3 ★3 ★5 |
| Brynlee | 03, 08, 13, 18 | `src/doors/brynlee/` | ★1 ★3 ★4 ★5 |
| Andrew | 04, 07, 14, 17 | `src/doors/andrew/` | ★2 ★2 ★4 ★5 |
| Boston | 05, 06, 15, 16 | `src/doors/boston/` | ★3 ★3 ★5 ★4 |
| Everyone | 21 | `src/doors/team/` | Final door |

## Controls (all doors)

- **Turn:** the ‹ › arrows. **Look up or down:** the ^ ˅ arrows.
- **Click** something to use it or zoom in. **Right-click** to examine it in 3D. **Scroll** to zoom.
- **Inventory** is at the bottom: click an item to hold it, then click where to use it.
- **Opening the exit:** solving a door's puzzle gives you the 🗝️ **exit key**. Tap the padlock on the exit door to open it; the door only counts as cleared then. Doors 01, 06, 19 and 21 have the lock on the door itself, so they open as soon as you solve them.
- **Decoys:** laptops, TVs, lamps, wardrobes, side-table drawers and boxes react when clicked, but they're only decoration. They never hold a clue.

## The doors

| # | Door | Owner | How to clear it |
| --- | --- | --- | --- |
| 01 | The Locker Room | Daniel | Open the **COACH** locker → bag → note. Right-click the jerseys and turn them to see the patches on the front. The code = the numbers of the **▲, ★, ●** jerseys, in the order on the whiteboard (random each visit). |
| 02 | Giant Simon | Jenna | Turn the lights on (glowing switch, West wall), press **START**, repeat the 4 flashes. Read exit code **7394** on the Simon panel or TV, then enter it in the lock beside the North door. |
| 03 | The Trophy Room | Brynlee | Drag only the **champions** onto the podium, oldest first: **Shield 1987, Star 1995, Cup 1998, Boot 2003, Ball 2010**. |
| 04 | The Arcade | Andrew | Find 6 tokens and insert them all:<br>• on top of the racing cabinet (look up);<br>• under the bench (look down);<br>• in the middle drawer;<br>• from the claw machine (release at 70–90%);<br>• from the scratch card → vending machine **B2**;<br>• by beating air hockey. |
| 05 | The Morgue Timeline | Boston | Open the east specimen drawer for the brass key → use it on the brass evidence locker → take the coroner’s lens from the south instrument tray → use it on the autopsy page. Read the three west-wall evidence cards and subtract 20 minutes from the ledger stamp. At the north keypad, enter the tag digits in corrected time order, earliest first. The three possible codes are **427**, **724**, or **274**. |
| 06 | The Last Séance | Boston | Open all four drawers in Lenora’s cabinet and collect the **Crow carving, Brass key, Glass eye, and Silver handbell**. Read Lenora’s randomized calling order. The photographs show **Leo** for Ada, **Cancer** for Hugo, **Gemini** for Iris, and **Virgo** for Silas. Find each guest’s zodiac sign in the black mirror and use the keepsake listed beside it. Fill stands I–IV in journal order, then ring the witness bell. |
| 07 | The Tactics Board | Andrew | Defense **2, 4** · Midfield **5, 7, 8** · Attack **10**. Then draw **4 → 7 → 10** in one stroke. |
| 08 | Retro Console | Brynlee | Plug the cable into the TV, combine controller + batteries, and use them on the console. The cartridges are in the drawer, under the rug, behind a poster corner and on top of the shelf. Insert them in this order: **Rising Sun, Star Quest, Origins, Final Orbit**. |
| 09 | The Referee | Jenna | Take the magnifier from the bag. The 5 differences are top left, top middle, top right, center and bottom middle (**flag, shirt number, missing defender, ball, cone**). |
| 10 | Domino Chain | Daniel | Dominoes stand in a row; neighbours connect when their **tops match or their bottoms match** (tap a tile to flip it). Between **[6\|2]** and **[4\|1]**, stand **[6\|3] [0\|3] [0\|1]**, then push the first domino. |
| 11 | Stadium Lights | Daniel | Pull the breaker lever down, turn the dimmer to 100%, then flip **top-left, center, bottom-right**. |
| 12 | Poker Face | Jenna | Sink the 8-ball → cipher wheel → shift 3. Pick the **3, 5, 6, 7, 9 of hearts**. |
| 13 | Penalty Shootout | Brynlee | Read the scouting report, then shoot **Right, Center, Center, Left, Left**. |
| 14 | The Tilt Maze | Andrew | Tilt carefully to roll the marble to the flag on both levels. Avoid the holes. |
| 15 | The Hidden Archive | Boston | On the East wall, record each box’s first shelf position, turn away, then return and record where each box moved. For every box, inspect the west-wall folio copy on its **new shelf**. Read its stamp order and control setting. If one setting is smudged, queue that copy’s cylinder at the phonograph and play it. The wiring chart maps **Eye → Witness, Thorn → Intake, Bell → Return, Key → Index**. Set the authentic values and latch the four controls in stamp order **I–IV**, then test the archive seal. |
| 16 | The Manor’s Last Witness | Boston | Inspect the East-wall coat and telephone, then the South-wall window and diary. Leave each wall and return to reveal the changed evidence. Take the brass key from the changed coat and use it on the evidence drawer. Match the diary’s signed call sign to the household register, then confirm that person’s portrait as the last witness. Arrange **Key handoff, Telephone call, Storm blackout, Witness entry** by their displayed times, earliest to latest. Set clocks I–III to the first three event times, then release the manor seal. |
| 17 | Jersey Numbers | Andrew | **Alex #11 forward · Blake #3 keeper · Casey #23 defender · Drew #8 midfielder**. |
| 18 | The Color Cube | Brynlee | Drag the painting aside. Turn block 1 **×2**, block 3 **×3**, block 4 **×2** (forward) to match **★ ● ■ ▲** above the door. |
| 19 | Moving Hoop | Jenna | Inspect the **coach’s notes** on the south wall. Set the angle to **55°**, then average the powers for the two distances around each target: **4.5 m → 7.50**, **6.5 m → 8.75**, **5.5 m → 8.15**. Click the ball or inspect the hoop to adjust the sliders and shoot. Three in a row drops a key; collect it and use it on the exit padlock. |
| 20 | The Grand Arena | Daniel | Four locks, in any order:<br>1. **Memory:** hold the whistle (from Door 09 or the bench) and tap Simon, then repeat the 6 flashes.<br>2. **Glory:** enter **4-7-1-9**.<br>3. **Light:** drag the plug into the socket, then flip the first three mirrors the beam hits so they read **/ / \\**.<br>4. **Final shot:** drag from the ball to the rim, a little ahead of the sliding hoop. |

## Door 21 · The Midnight Fair (everyone)

A fair closed for the night: a midway and three booths joined by open tent entrances. The gate takes four golden tickets, and every game gives you what the next one needs.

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
