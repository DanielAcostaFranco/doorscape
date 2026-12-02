import entrance from '../jenna-theme/rooms/lost-jungle-temple/lost-jungle-temple-wall-1-entrance.png';
import artifact from '../jenna-theme/rooms/lost-jungle-temple/lost-jungle-temple-wall-2-sacred-artifact.png';
import puzzle from '../jenna-theme/rooms/lost-jungle-temple/lost-jungle-temple-wall-3-exploration-puzzle.png';
import treasure from '../jenna-theme/rooms/lost-jungle-temple/lost-jungle-temple-wall-4-treasure-jungle-view.png';
import canopyEntrance from '../jenna-theme/rooms/rainforest-canopy-camp/rainforest-canopy-camp-wall-1-entrance.png';
import canopyObservation from '../jenna-theme/rooms/rainforest-canopy-camp/rainforest-canopy-camp-wall-2-wildlife-observation.png';
import canopyLaboratory from '../jenna-theme/rooms/rainforest-canopy-camp/rainforest-canopy-camp-wall-3-research-laboratory.png';
import canopyHammock from '../jenna-theme/rooms/rainforest-canopy-camp/rainforest-canopy-camp-wall-4-cozy-hammock.png';
import riverEntrance from '../jenna-theme/rooms/river-expedition/river-expedition-wall-1-entrance.png';
import riverWaterfall from '../jenna-theme/rooms/river-expedition/river-expedition-wall-2-waterfall-wildlife.png';
import riverNavigation from '../jenna-theme/rooms/river-expedition/river-expedition-wall-3-navigation-station.png';
import riverFishing from '../jenna-theme/rooms/river-expedition/river-expedition-wall-4-fishing-supplies.png';
import sanctuaryEntrance from '../jenna-theme/rooms/monkey-sanctuary/monkey-sanctuary-wall-1-entrance.png';
import sanctuaryHabitat from '../jenna-theme/rooms/monkey-sanctuary/monkey-sanctuary-wall-2-monkey-habitat.png';
import sanctuaryFeeding from '../jenna-theme/rooms/monkey-sanctuary/monkey-sanctuary-wall-3-feeding-station.png';
import sanctuaryCare from '../jenna-theme/rooms/monkey-sanctuary/monkey-sanctuary-wall-4-animal-care.png';

export type BrynleeWall = {
  id: string;
  name: string;
  image: string;
  aspectRatio: number;
  alt: string;
};

export type BrynleeRoom = {
  id: string;
  name: string;
  subtitle: string;
  walls: readonly [BrynleeWall, BrynleeWall, BrynleeWall, BrynleeWall];
};

type ImageFile = { src: string; width: number; height: number };
const directions = ['North', 'East', 'South', 'West'] as const;

function room(
  id: string,
  name: string,
  subtitle: string,
  images: readonly [ImageFile, ImageFile, ImageFile, ImageFile],
  wallNames: readonly [string, string, string, string],
): BrynleeRoom {
  const wall = (index: 0 | 1 | 2 | 3): BrynleeWall => ({
    id: directions[index].toLowerCase(),
    name: wallNames[index],
    image: images[index].src,
    aspectRatio: images[index].width / images[index].height,
    alt: `${name}: ${wallNames[index]} wall`,
  });

  return { id, name, subtitle, walls: [wall(0), wall(1), wall(2), wall(3)] };
}

export const brynleeRooms = [
  room(
    'lost-jungle-temple',
    'Lost Jungle Temple',
    'Explore a forgotten temple hidden deep within the rainforest.',
    [entrance, artifact, puzzle, treasure],
    ['Temple entrance', 'Sacred artifact', 'Explorer’s discovery area', 'Forgotten treasure and jungle view'],
  ),
  room(
    'rainforest-canopy-camp',
    'Rainforest Canopy Camp',
    'Discover a research camp built high above the jungle floor.',
    [canopyEntrance, canopyObservation, canopyLaboratory, canopyHammock],
    ['Treetop camp entrance', 'Wildlife observation station', 'Rainforest research laboratory', 'Cozy canopy resting area'],
  ),
  room(
    'river-expedition',
    'River Expedition',
    'Explore a jungle river filled with waterfalls, boats, and wildlife.',
    [riverEntrance, riverWaterfall, riverNavigation, riverFishing],
    ['Riverboat boarding entrance', 'Hidden waterfall and wildlife', 'Captain’s navigation station', 'Fishing and expedition supplies'],
  ),
  room(
    'monkey-sanctuary',
    'Monkey Sanctuary',
    'Visit a tropical animal sanctuary surrounded by dense jungle.',
    [sanctuaryEntrance, sanctuaryHabitat, sanctuaryFeeding, sanctuaryCare],
    ['Sanctuary welcome entrance', 'Monkey habitat and jungle playground', 'Monkey feeding station', 'Wildlife rescue and care station'],
  ),
] as const;
