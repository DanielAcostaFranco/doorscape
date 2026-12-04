type FourWalls<T> = readonly [T, T, T, T];
type ImageFile = { src: string; width: number; height: number };

export const wallDirections = ['North', 'East', 'South', 'West'] as const;

export type RoomWall = {
  id: string;
  name: string;
  image: string;
  aspectRatio: number;
  alt: string;
};

export type ThemeRoom = {
  id: string;
  name: string;
  subtitle: string;
  walls: FourWalls<RoomWall>;
};

export function room(
  id: string,
  name: string,
  subtitle: string,
  images: FourWalls<ImageFile>,
  wallNames: FourWalls<string>,
): ThemeRoom {
  const wall = (index: 0 | 1 | 2 | 3): RoomWall => ({
    id: wallDirections[index].toLowerCase(),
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
