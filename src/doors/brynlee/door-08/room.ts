import type { RoomObject, RoomWall } from '@/game/rooms/daniel-theme/types';
import type { Shape } from '@/game/rooms/daniel-theme/types';

export interface Cartridge { id: string; title: string; shape: Shape; color: string }

export const cartridges: Cartridge[] = [
  { id: 'orbit', title: 'Final Orbit', shape: 'square', color: '#2d63c8' },
  { id: 'origins', title: 'Origins', shape: 'star', color: '#c8433b' },
  { id: 'quest', title: 'Star Quest', shape: 'triangle', color: '#2f8f57' },
  { id: 'rising', title: 'Rising Sun', shape: 'circle', color: '#d39a1f' },
];

/** Story order from the timeline poster: ● 2100, ▲ 2140, ★ 2155, ■ 2190. */
export const timeline: { shape: Shape; year: number }[] = [
  { shape: 'circle', year: 2100 },
  { shape: 'triangle', year: 2140 },
  { shape: 'star', year: 2155 },
  { shape: 'square', year: 2190 },
];

export const solution = timeline.map((t) => cartridges.find((c) => c.shape === t.shape)!.id);

export const walls: RoomWall[] = [
  { id: 'north', direction: 'North', name: 'The exit', description: 'The door is wired to the console. A bookshelf stands beside it.' },
  { id: 'east', direction: 'East', name: 'Saga poster', description: 'A big poster of the Star Quest saga, slightly peeling at one corner.' },
  { id: 'south', direction: 'South', name: 'TV and console', description: 'An old CRT TV on a stand, a console and a loose AV cable.' },
  { id: 'west', direction: 'West', name: 'Gamer corner', description: 'A bean bag on a small rug and a framed timeline.' },
];

export const objects: RoomObject[] = [
  { id: 'console', wallId: 'south', label: 'Console', title: 'The console', text: 'Four cartridge slots, filled left to right. It needs power from a working controller and a cable to the TV. Hold a cartridge or the controller and click the console.' },
  { id: 'tv', wallId: 'south', label: 'TV', title: 'CRT TV', text: 'An AV port on the side. The cable from the console is lying loose: drag its plug to the port.' },
  { id: 'drawer', wallId: 'south', label: 'TV stand drawer', title: 'TV stand drawer', text: '' },
  { id: 'poster', wallId: 'east', label: 'Saga poster', title: 'Star Quest: story timeline', text: 'Four label shapes on a timeline: ● 2100, ▲ 2140, ★ 2155, ■ 2190. One corner is peeling.' },
  { id: 'rug', wallId: 'west', label: 'Rug', title: 'Rug', text: 'Something makes a lump under it.' },
  { id: 'shelf', wallId: 'north', label: 'Bookshelf', title: 'Bookshelf', text: 'Strategy guides and comics. The top is out of reach of your eyes… try looking up.' },
  { id: 'sticker', wallId: 'south', label: 'Console sticker', title: 'Sticker', text: '"Play the saga in STORY order, not release order."' },
];

export const objective = 'Power up the retro console and dock the 4 Star Quest cartridges in story order.';

export const hints = [
  'You need: the cable plugged into the TV, a controller with batteries (combine them in your inventory), and all four cartridges.',
  'Cartridges hide in the TV stand drawer, under the rug, behind the peeling poster corner, and on top of the bookshelf (look up).',
  'Story order is ● Rising Sun, ▲ Star Quest, ★ Origins, ■ Final Orbit. "Origins" is not first!',
];
