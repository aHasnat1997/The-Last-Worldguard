/** Cloudy values from 0 to 1, for shaders. Smooth everywhere, so nothing flickers when the camera moves. */
export const NOISE = /* glsl */ `
float scatter(vec2 spot) {
  spot = fract(spot * vec2(234.34, 435.345));
  spot += dot(spot, spot + 34.23);
  return fract(spot.x * spot.y);
}
float cloud(vec2 spot) {
  vec2 cell = floor(spot);
  vec2 part = fract(spot);
  part = part * part * (3.0 - 2.0 * part);
  return mix(
    mix(scatter(cell), scatter(cell + vec2(1.0, 0.0)), part.x),
    mix(scatter(cell + vec2(0.0, 1.0)), scatter(cell + vec2(1.0, 1.0)), part.x),
    part.y
  );
}
float clouds(vec2 spot) {
  return cloud(spot) * 0.55 + cloud(spot * 2.1 + 7.3) * 0.3 + cloud(spot * 4.3 + 3.1) * 0.15;
}`;
