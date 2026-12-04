import snowWhiteEntrance from './rooms/snow-white/snow-white-wall-1-entrance.png';
import snowWhiteForest from './rooms/snow-white/snow-white-wall-2-forest-window.png';
import snowWhiteCottage from './rooms/snow-white/snow-white-wall-3-cottage.png';
import snowWhiteMirror from './rooms/snow-white/snow-white-wall-4-magic-mirror.png';
import cinderellaDoor from './rooms/cinderella/cinderella-wall-1-door-mouse.png';
import cinderellaWindow from './rooms/cinderella/cinderella-wall-2-window-slipper-mouse.png';
import cinderellaSewing from './rooms/cinderella/cinderella-wall-3-sewing-mouse.png';
import cinderellaBedroom from './rooms/cinderella/cinderella-wall-4-bedroom.png';
import mermaidDoor from './rooms/little-mermaid/little-mermaid-wall-1-door-and-collection.png';
import mermaidWindow from './rooms/little-mermaid/little-mermaid-wall-2-underwater-window.png';
import mermaidTable from './rooms/little-mermaid/little-mermaid-wall-3-salvage-table.png';
import mermaidTreasure from './rooms/little-mermaid/little-mermaid-wall-4-grotto-treasure.png';
import beautyEntrance from './rooms/beauty-beast/beauty-beast-wall-1-entrance.png';
import beautyRose from './rooms/beauty-beast/beauty-beast-wall-2-enchanted-rose.png';
import beautyReading from './rooms/beauty-beast/beauty-beast-wall-3-reading-nook-teapot.png';
import beautyBallroom from './rooms/beauty-beast/beauty-beast-wall-4-ballroom.png';
import sleepingEntrance from './rooms/sleeping-beauty/sleeping-beauty-wall-1-entrance.png';
import sleepingWindow from './rooms/sleeping-beauty/sleeping-beauty-wall-2-window.png';
import sleepingSpinning from './rooms/sleeping-beauty/sleeping-beauty-wall-3-spinning-corner.png';
import sleepingBedroom from './rooms/sleeping-beauty/sleeping-beauty-wall-4-bedroom.png';
import humptyEntrance from './rooms/humpty-dumpty/humpty-dumpty-wall-1-entrance.png';
import humptyWindow from './rooms/humpty-dumpty/humpty-dumpty-wall-2-garden-window.png';
import humptyRepair from './rooms/humpty-dumpty/humpty-dumpty-wall-3-shell-repair.png';
import humptyBedroom from './rooms/humpty-dumpty/humpty-dumpty-wall-4-bedroom-display.png';
import jackEntrance from './rooms/jack-and-jill/jack-and-jill-wall-1-entrance.png';
import jackWindow from './rooms/jack-and-jill/jack-and-jill-wall-2-hill-window.png';
import jackWater from './rooms/jack-and-jill/jack-and-jill-wall-3-water-station.png';
import jackResting from './rooms/jack-and-jill/jack-and-jill-wall-4-resting-bench.png';
import maryEntrance from './rooms/mary-had-a-little-lamb/mary-had-a-little-lamb-wall-1-entrance.png';
import maryWindow from './rooms/mary-had-a-little-lamb/mary-had-a-little-lamb-wall-2-meadow-window.png';
import maryWool from './rooms/mary-had-a-little-lamb/mary-had-a-little-lamb-wall-3-wool-care.png';
import maryReading from './rooms/mary-had-a-little-lamb/mary-had-a-little-lamb-wall-4-reading-nook.png';
import spiderEntrance from './rooms/itsy-bitsy-spider/itsy-bitsy-spider-wall-1-entrance.png';
import spiderWindow from './rooms/itsy-bitsy-spider/itsy-bitsy-spider-wall-2-water-spout-window.png';
import spiderWeather from './rooms/itsy-bitsy-spider/itsy-bitsy-spider-wall-3-weather-station.png';
import spiderChair from './rooms/itsy-bitsy-spider/itsy-bitsy-spider-wall-4-hanging-chair.png';
import farmEntrance from './rooms/old-macdonalds-farm/old-macdonalds-farm-wall-1-entrance.png';
import farmWindow from './rooms/old-macdonalds-farm/old-macdonalds-farm-wall-2-farmyard-window.png';
import farmFeed from './rooms/old-macdonalds-farm/old-macdonalds-farm-wall-3-feed-milk-station.png';
import farmHarvest from './rooms/old-macdonalds-farm/old-macdonalds-farm-wall-4-harvest-bench.png';

export type JennaWall = {
  id: string;
  name: string;
  image: string;
  aspectRatio: number;
  alt: string;
};

export type JennaRoom = {
  id: string;
  name: string;
  subtitle: string;
  walls: readonly [JennaWall, JennaWall, JennaWall, JennaWall];
};

type ImageFile = { src: string; width: number; height: number };
const directions = ['North', 'East', 'South', 'West'] as const;

function room(
  id: string,
  name: string,
  subtitle: string,
  images: readonly [ImageFile, ImageFile, ImageFile, ImageFile],
  wallNames: readonly [string, string, string, string],
): JennaRoom {
  const wall = (index: 0 | 1 | 2 | 3): JennaWall => ({
    id: directions[index].toLowerCase(),
    name: wallNames[index],
    image: images[index].src,
    aspectRatio: images[index].width / images[index].height,
    alt: `${name}: ${wallNames[index]} wall`,
  });
  return {
    id,
    name,
    subtitle,
    walls: [wall(0), wall(1), wall(2), wall(3)],
  };
}

export const jennaRooms = [
  room('snow-white', 'Snow White', 'Explore the forest cottage from the center of the room.',
    [snowWhiteEntrance, snowWhiteForest, snowWhiteCottage, snowWhiteMirror],
    ['Entrance', 'Forest window', 'Cottage', 'Magic mirror']),
  room('cinderella', 'Cinderella', 'Look around Cinderella’s room, one wall at a time.',
    [cinderellaDoor, cinderellaWindow, cinderellaSewing, cinderellaBedroom],
    ['Door and mouse', 'Window and slipper', 'Sewing corner', 'Bedroom']),
  room('little-mermaid', 'The Little Mermaid', 'Turn through four views of the undersea grotto.',
    [mermaidDoor, mermaidWindow, mermaidTable, mermaidTreasure],
    ['Door and collection', 'Underwater window', 'Salvage table', 'Grotto treasure']),
  room('beauty-beast', 'Beauty and the Beast', 'Explore the enchanted castle from its center.',
    [beautyEntrance, beautyRose, beautyReading, beautyBallroom],
    ['Entrance', 'Enchanted rose', 'Reading nook', 'Ballroom']),
  room('sleeping-beauty', 'Sleeping Beauty', 'Turn through four views of the enchanted room.',
    [sleepingEntrance, sleepingWindow, sleepingSpinning, sleepingBedroom],
    ['Entrance', 'Window', 'Spinning corner', 'Bedroom']),
  room('humpty-dumpty', 'Humpty Dumpty', 'Look around Humpty’s storybook room from its center.',
    [humptyEntrance, humptyWindow, humptyRepair, humptyBedroom],
    ['Entrance', 'Garden window', 'Shell repair', 'Bedroom display']),
  room('jack-and-jill', 'Jack and Jill', 'Turn through four views of the hill cottage.',
    [jackEntrance, jackWindow, jackWater, jackResting],
    ['Entrance', 'Hill window', 'Water station', 'Resting bench']),
  room('mary-had-a-little-lamb', 'Mary Had a Little Lamb', 'Explore the meadow schoolhouse from the center.',
    [maryEntrance, maryWindow, maryWool, maryReading],
    ['Entrance', 'Meadow window', 'Wool care', 'Reading nook']),
  room('itsy-bitsy-spider', 'Itsy Bitsy Spider', 'Look around the rain-garden playroom.',
    [spiderEntrance, spiderWindow, spiderWeather, spiderChair],
    ['Entrance', 'Water spout window', 'Weather station', 'Hanging chair']),
  room('old-macdonalds-farm', 'Old MacDonald’s Farm', 'Turn through the four walls of the storybook barn.',
    [farmEntrance, farmWindow, farmFeed, farmHarvest],
    ['Entrance', 'Farmyard window', 'Feed and milk station', 'Harvest bench']),
] as const;
