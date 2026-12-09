'use client';

import { useEffect, useMemo } from 'react';
import { BufferGeometry, Float32BufferAttribute, IcosahedronGeometry, Vector3 } from 'three';
import type { Vec3 } from './kit';

/** Twelve pentagons and twenty hexagons, curved onto a sphere with inset seams. */
export function createSoccerPanels() {
  const ico = new IcosahedronGeometry(1, 0);
  const source = ico.getAttribute('position');
  const vertices: Vector3[] = [];
  const faces: number[][] = [];
  for (let i = 0; i < source.count; i += 3) {
    const face: number[] = [];
    for (let j = 0; j < 3; j += 1) {
      const v = new Vector3().fromBufferAttribute(source, i + j).normalize();
      let index = vertices.findIndex((p) => p.distanceToSquared(v) < 1e-10);
      if (index < 0) { index = vertices.length; vertices.push(v); }
      face.push(index);
    }
    faces.push(face);
  }
  ico.dispose();
  const neighbors = vertices.map(() => new Set<number>());
  const edge = (a: number, b: number) => vertices[a].clone().multiplyScalar(2).add(vertices[b]).normalize();
  const panels: { points: Vector3[]; black: boolean }[] = [];
  for (const [a, b, c] of faces) {
    neighbors[a].add(b).add(c); neighbors[b].add(a).add(c); neighbors[c].add(a).add(b);
    panels.push({ points: [edge(a, b), edge(b, a), edge(b, c), edge(c, b), edge(c, a), edge(a, c)], black: false });
  }
  vertices.forEach((normal, i) => {
    const points = [...neighbors[i]].map((j) => edge(i, j));
    const u = points[0].clone().addScaledVector(normal, -points[0].dot(normal)).normalize();
    const v = new Vector3().crossVectors(normal, u);
    points.sort((a, b) => Math.atan2(a.dot(v), a.dot(u)) - Math.atan2(b.dot(v), b.dot(u)));
    panels.push({ points, black: true });
  });
  const positions: [number[], number[]] = [[], []];
  const triangle = (a: Vector3, b: Vector3, c: Vector3, depth: number, out: number[]) => {
    if (depth > 0) {
      const ab = a.clone().add(b).normalize();
      const bc = b.clone().add(c).normalize();
      const ca = c.clone().add(a).normalize();
      triangle(a, ab, ca, depth - 1, out); triangle(ab, b, bc, depth - 1, out);
      triangle(ca, bc, c, depth - 1, out); triangle(ab, bc, ca, depth - 1, out);
      return;
    }
    const outward = new Vector3().subVectors(b, a).cross(new Vector3().subVectors(c, a)).dot(a);
    for (const p of outward > 0 ? [a, b, c] : [a, c, b]) out.push(p.x, p.y, p.z);
  };
  for (const { points, black } of panels) {
    const center = points.reduce((sum, p) => sum.add(p), new Vector3()).normalize();
    const inset = points.map((p) => p.clone().lerp(center, 0.025).normalize());
    inset.forEach((p, i) => triangle(center, p, inset[(i + 1) % inset.length], 2, positions[black ? 1 : 0]));
  }
  return positions.map((data) => {
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new Float32BufferAttribute(data, 3));
    geometry.setAttribute('normal', new Float32BufferAttribute(data, 3));
    return geometry;
  });
}

export function SoccerBall({ position, radius = 0.12, color = '#f4f4f4' }: { position: Vec3; radius?: number; color?: string }) {
  const panels = useMemo(() => createSoccerPanels(), []);
  useEffect(() => () => panels.forEach((g) => g.dispose()), [panels]);
  return (
    <group position={position} scale={radius} rotation={[0.2, 0.35, 0.1]}>
      <mesh castShadow receiveShadow><sphereGeometry args={[0.997, 48, 32]} /><meshStandardMaterial color="#615e58" roughness={0.9} /></mesh>
      {panels.map((geometry, i) => (
        <mesh key={i} geometry={geometry} castShadow receiveShadow><meshStandardMaterial color={i === 1 ? '#181919' : color} roughness={0.78} /></mesh>
      ))}
    </group>
  );
}
