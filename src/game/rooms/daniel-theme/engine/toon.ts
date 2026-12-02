import { BlendFunction, Effect, EffectAttribute } from 'postprocessing';
import { Uniform, Vector3 } from 'three';

/**
 * Storybook look as a single screen pass:
 * - thick dark ink lines around silhouettes (where depth jumps), never around printed text,
 * - cel shading: light is snapped to a few bands while hue is kept,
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

  // Silhouettes from depth (relative, so near and far objects get similar lines).
  float z = viewZAt(uv);
  float dzx = abs(viewZAt(uv + vec2(t.x, 0.0)) - viewZAt(uv - vec2(t.x, 0.0)));
  float dzy = abs(viewZAt(uv + vec2(0.0, t.y)) - viewZAt(uv - vec2(0.0, t.y)));
  float dzd = abs(viewZAt(uv + t) - viewZAt(uv - t)) + abs(viewZAt(uv + vec2(t.x, -t.y)) - viewZAt(uv + vec2(-t.x, t.y)));
  float edgeDepth = smoothstep(0.02, 0.05, (dzx + dzy + dzd * 0.5) / max(abs(z), 0.6));


  // Cel shading: quantise brightness, keep the colour.
  vec3 c = inputColor.rgb;
  float l = luma(c);
  float q = floor(l * bands + 0.5) / bands;
  q = mix(l, q, 0.5);
  c *= (q + 0.03) / (l + 0.03);
  c = mix(vec3(luma(c)), c, saturation);

  float e = clamp(edgeDepth, 0.0, 1.0) * 0.8;
  outputColor = vec4(mix(c, ink, e), inputColor.a);
}
`;

export class ToonEffect extends Effect {
  constructor({ thickness = 1.0, bands = 4, saturation = 1.3 }: { thickness?: number; bands?: number; saturation?: number } = {}) {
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
