/** The empty border around the picture, as a share of it, so that waving cloth is not cut off. */
export const MARGIN = 0.05;

/** One triangle that covers the canvas. `place` is a point of the picture, from its upper left corner. */
export const VERTEX_SHADER = `#version 300 es
out vec2 place;
void main() {
  vec2 corner = vec2(gl_VertexID == 1 ? 2.0 : 0.0, gl_VertexID == 2 ? 2.0 : 0.0);
  place = corner * ${(1 + 2 * MARGIN).toFixed(2)} - ${MARGIN.toFixed(2)};
  gl_Position = vec4(corner.x * 2.0 - 1.0, 1.0 - corner.y * 2.0, 0.0, 1.0);
}`;

/**
 * Lets the figure breathe, and adds the action of `power-up.ts`. It asks for each point where its color comes from, so
 * nothing can tear. Everything follows the one breath and the feet never move:
 * a body that also swayed, or cloth with waves of its own, looked as if it hung
 * in the air. All distances are shares of the picture.
 */
export const FRAGMENT_SHADER = `#version 300 es
precision highp float;
uniform sampler2D figure;
uniform sampler2D life;
uniform vec2 chest;
uniform float time;
uniform float crouch;
uniform float lean;
uniform float push;
uniform float blaze;
uniform float shade;
uniform float light;
in vec2 place;
out vec4 color;

const float BREATH_SECONDS = 3.8;
const vec2 SHAPE = vec2(0.8625, 1.0);

// Air goes in faster than it goes out, as in a real chest.
float breath(float moment) {
  float part = fract(moment / BREATH_SECONDS);
  return part < 0.42 ? smoothstep(0.0, 0.42, part) : 1.0 - smoothstep(0.42, 1.0, part);
}

void main() {
  vec3 parts = texture(life, place).rgb;
  float air = breath(time);
  vec2 fromChest = place - chest;
  vec2 round = fromChest * SHAPE;

  // The ribs open, mostly to the sides.
  vec2 shift = fromChest * vec2(0.045, 0.02) * exp(-dot(round, round) / 0.022) * air;
  // The belly stretches, so that shoulders, arms and head rise together as one piece.
  shift.y -= (1.0 - smoothstep(chest.y + 0.02, chest.y + 0.3, place.y)) * 0.011 * air;
  // Hair and cloth hang from the body, so they follow it late and only a little.
  float late = breath(time - 0.5) - 0.5;
  shift += parts.r * vec2(-0.006, 0.003) * late;
  // Magic pieces near the body do float.
  shift.y += parts.g * 0.005 * sin(time * 1.1);

  // The action: bend the knees, lean back, and take the blast.
  shift.y += (1.0 - smoothstep(0.5, 0.97, place.y)) * 0.032 * crouch;
  shift.x -= (0.97 - place.y) * 0.035 * lean;
  shift += parts.r * vec2(-0.045, -0.014) * push;
  shift += parts.g * fromChest * 0.05 * push;

  vec2 source = place - shift;
  vec2 inside = step(vec2(0.0), source) * step(source, vec2(1.0));
  color = texture(figure, source) * inside.x * inside.y;
  float glow = texture(life, source).b;
  vec3 burning = color.rgb * glow * (0.35 * air + 1.5 * blaze);
  color.rgb *= (1.0 - 0.9 * shade) * (1.0 + 0.4 * light);
  // Colors of the picture are multiplied by their alpha, so adding light keeps the outline clean.
  color.rgb = min(color.rgb + burning, vec3(color.a));
}`;
