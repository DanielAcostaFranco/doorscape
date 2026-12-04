import { BlendFunction, Effect, EffectAttribute } from 'postprocessing';
import { Uniform, Vector3 } from 'three';

/**
 * Storybook look as a single screen pass:
 * - thick dark ink lines around silhouettes (where depth jumps), never around printed text,
 * - a little extra saturation, like painted cartoon art.
 */
const fragment = /* glsl */ `
uniform float thickness;
uniform float bands;
uniform float saturation;
uniform vec3 ink;

float luma(vec3 c) { return dot(c, vec3(0.299, 0.587, 0.114)); }
float viewZAt(vec2 p) { return getViewZ(readDepth(p)); }

void mainImage(const in vec4 inputColor, const in vec2 uv, const in float depth, out vec4 outputColor) {
  vec2 t = texelSize * thickness;

  // Silhouettes from depth. Second derivative: flat surfaces (even a floor seen at a grazing
  // angle) change depth smoothly and give ~0; real edges give a spike.
  float z = viewZAt(uv);
  float zl = viewZAt(uv - vec2(t.x, 0.0));
  float zr = viewZAt(uv + vec2(t.x, 0.0));
  float zd = viewZAt(uv - vec2(0.0, t.y));
  float zu = viewZAt(uv + vec2(0.0, t.y));
  float lap = abs(zl + zr - 2.0 * z) + abs(zd + zu - 2.0 * z);
  float edgeDepth = smoothstep(0.012, 0.03, lap / max(abs(z), 0.6));

  // Flat colour: the lighting is already even, so no banding (it made blotchy islands on walls and floors).
  vec3 c = inputColor.rgb;
  c = mix(vec3(luma(c)), c, saturation);

  float e = clamp(edgeDepth, 0.0, 1.0) * 0.8;
  outputColor = vec4(mix(c, ink, e), inputColor.a);
}
`;

export class ToonEffect extends Effect {
  constructor({ thickness = 1.0, bands = 4, saturation = 1.1 }: { thickness?: number; bands?: number; saturation?: number } = {}) {
    super('ToonEffect', fragment, {
      blendFunction: BlendFunction.NORMAL,
      attributes: EffectAttribute.DEPTH,
      uniforms: new Map<string, Uniform>([
        ['thickness', new Uniform(thickness)],
        ['bands', new Uniform(bands)],
        ['saturation', new Uniform(saturation)],
        ['ink', new Uniform(new Vector3(0.07, 0.06, 0.06))],
      ]),
    });
  }
}
