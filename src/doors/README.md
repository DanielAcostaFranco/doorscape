# Doors

The game has 21 doors. Each team member owns 4 of them, and door 21, the final door, belongs to the whole team. A door's folder holds everything that belongs only to that door:

- `room.ts`: walls, clickable objects, hints and the solution data;
- the `.tsx` file: the 3D room and its puzzle logic.

| Folder | Owner | Doors |
| --- | --- | --- |
| `daniel/` | Daniel | 01 The Locker Room · 10 Domino Chain · 11 Stadium Lights · 20 The Grand Arena |
| `jenna/` | Jenna | 02 Giant Simon · 09 The Referee · 12 Poker Face · 19 Moving Hoop |
| `brynlee/` | Brynlee | 03 The Trophy Room · 08 Retro Console · 13 Penalty Shootout · 18 The Color Cube |
| `andrew/` | Andrew | 04 The Arcade · 07 The Tactics Board · 14 The Tilt Maze · 17 Jersey Numbers |
| `boston/` | Boston | 05 The Weight Room · 06 Roll the Dice · 15 The Boxing Ring · 16 Checkmate |
| `team/` | Everyone | 21 The House at the End (final door) |

- **`registry.ts`** maps each door ID (`/doors/<id>`) to its room.
- **Shared engine:** `src/game/rooms/daniel-theme/` holds the camera, the interactions, the props and the furniture. Import from it; don't copy it.
- **Door order and names:** these live in `src/content/themes/daniel-theme/doors.ts`.
- **Solutions:** see `docs/CHEAT_SHEET.md`.
