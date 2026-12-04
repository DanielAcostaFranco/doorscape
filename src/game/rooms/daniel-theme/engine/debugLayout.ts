import { Box3, Mesh, Vector3, type Material, type Object3D } from 'three';

/**
 * Development helper: lists props that overlap each other (including flat wall decor such as
 * paintings, clocks and pennants) and anything standing in front of the exit door.
 * Run `__doorscapeCheck()` in the browser console.
 *
 * A "prop" is a direct child of an `OnWall` group (labelled `Wall@x,y,z` in that wall's local
 * coordinates, i.e. the `position` written in the room file), a dressing slot (`dress:Wall.slot`),
 * or a free-standing object in the middle of the room (`free@x,y,z`, world coordinates).
 */
export interface LayoutReport {
  overlaps: string[];
  exit: string[];
}

interface Item { box: Box3; prop: string; exit: boolean }

/** The space in front of the exit door, relative to the door's own position. */
const EXIT_ZONE = new Box3(new Vector3(-0.85, 0.05, 0), new Vector3(0.85, 2.3, 1.2));
/** Flat things (pictures, posters) are treated as at least this thick so stacked wall decor is caught. */
const MIN_THICKNESS = 0.06;
/** Touching is fine: boxes must overlap by more than this on every axis. */
const TOLERANCE = 0.025;

const f = (v: number) => v.toFixed(2).replace(/\.?0+$/, '') || '0';

function labelFor(mesh: Object3D): { prop: string; exit: boolean; visible: boolean } {
  const path: Object3D[] = [];
  let exit = false;
  let visible = true;
  for (let node: Object3D | null = mesh; node; node = node.parent) {
    path.push(node);
    if (!node.visible) visible = false;
    if ((node.userData as { exitDoor?: boolean }).exitDoor) exit = true;
  }
  for (const node of path) {
    const dress = (node.userData as { dress?: string }).dress;
    if (dress) return { prop: `dress:${dress}`, exit, visible };
  }
  for (let i = 0; i < path.length - 1; i += 1) {
    const wall = (path[i + 1].userData as { wall?: string }).wall;
    if (wall) {
      const p = path[i].position;
      return { prop: `${wall}@${f(p.x)},${f(p.y)},${f(p.z)}#${path[i + 1].children.indexOf(path[i])}`, exit, visible };
    }
  }
  // Free-standing: the child of the busiest container on the way up (the room's top-level group).
  let container = 1;
  for (let i = 1; i < path.length - 1; i += 1) if (path[i].children.length > path[container].children.length) container = i;
  const root = path[container - 1];
  const w = new Vector3();
  root.getWorldPosition(w);
  return { prop: `free@${f(w.x)},${f(w.y)},${f(w.z)}#${root.id}`, exit, visible };
}

function padded(b: Box3) {
  const c = b.clone();
  for (const axis of ['x', 'y', 'z'] as const) {
    const size = c.max[axis] - c.min[axis];
    if (size < MIN_THICKNESS) {
      const mid = (c.max[axis] + c.min[axis]) / 2;
      c.min[axis] = mid - MIN_THICKNESS / 2;
      c.max[axis] = mid + MIN_THICKNESS / 2;
    }
  }
  return c;
}

function overlapDepth(a: Box3, b: Box3) {
  return Math.min(
    Math.min(a.max.x, b.max.x) - Math.max(a.min.x, b.min.x),
    Math.min(a.max.y, b.max.y) - Math.max(a.min.y, b.min.y),
    Math.min(a.max.z, b.max.z) - Math.max(a.min.z, b.min.z),
  );
}

export function checkLayout(scene: Object3D): LayoutReport {
  scene.updateMatrixWorld(true);
  const items: Item[] = [];
  scene.traverse((o) => {
    if (!(o instanceof Mesh) || !o.geometry || o.type === 'InstancedMesh') return;
    if ((o as { isLineSegments2?: boolean }).isLineSegments2) return; // cables and drawn lines
    const { prop, exit, visible } = labelFor(o);
    const material = (Array.isArray(o.material) ? o.material[0] : o.material) as Material | undefined;
    if (!visible || (material && (!material.visible || (material.transparent && material.opacity < 0.05)))) return;
    if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
    const box = o.geometry.boundingBox!.clone().applyMatrix4(o.matrixWorld);
    const size = [box.max.x - box.min.x, box.max.y - box.min.y, box.max.z - box.min.z];
    const max = Math.max(...size);
    // Rugs, floor and ceiling lie flat (thin in y); walls and full-width trim are caught by the size check below.
    // Big flat signs and banners on a wall are kept, so paintings hung over them are reported.
    if (size[1] < 0.015 && max > 1.5) return;
    if (max > 5.5) return; // full-width trim and rails
    items.push({ box: padded(box), prop, exit });
  });

  const pairs = new Set<string>();
  for (let i = 0; i < items.length; i += 1) {
    for (let j = i + 1; j < items.length; j += 1) {
      const a = items[i];
      const b = items[j];
      if (a.prop === b.prop) continue;
      if (overlapDepth(a.box, b.box) > TOLERANCE) pairs.add([a.prop, b.prop].sort().join('  <->  '));
    }
  }
  let door: Object3D | undefined;
  scene.traverse((o) => { if ((o.userData as { exitDoor?: boolean }).exitDoor) door = o; });
  const zone = EXIT_ZONE.clone();
  if (door) zone.applyMatrix4(door.matrixWorld);
  const exit = door ? [...new Set(items.filter((i) => !i.exit && i.box.intersectsBox(zone)).map((i) => i.prop))] : [];
  return { overlaps: [...pairs], exit };
}
