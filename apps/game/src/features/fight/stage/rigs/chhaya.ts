import type { RigSpec } from "@The-Last-Worldguard/characters";

/** The pieces of Chhaya's picture and how they hang together. */
export const chhaya: RigSpec = {
  ground: 1432.1,
  pelvis: { x: 535.7, y: 593.6 },
  hands: { front: { x: 113.6, y: 539.3 }, back: { x: 0, y: 231.0 } },
  ankles: { front: { x: 535.7, y: 1432.1 }, back: { x: 535.7, y: 1432.1 } },
  straightLeg: 838.5,
  joints: [
    {
      role: "trunk", x: 535.7, y: 593.6,
      children: [
        {
          role: "backArm", x: -129.1, y: -222.6,
          children: [
            {
              x: 282, y: 0, width: 128, height: 362, left: -45.2, top: -114.5,
              soft: { kind: "cloth", pulls: [[40, 270, 130, 470]] },
            },
            {
              role: "backHand", x: 0, y: 325.8,
              children: [
                { x: 758, y: 0, width: 219, height: 274, left: -51.6, top: -30.6 },
              ],
            },
          ],
        },
      ],
    },
    {
      role: "hips", x: 535.7, y: 593.6,
      children: [
        {
          role: "frontThigh", x: 0, y: 0,
          children: [
            {
              x: 599, y: 0, width: 157, height: 304, left: -119.4, top: 195.2,
              soft: { kind: "smoke", pulls: [[60, 230, -40, 700]] },
            },
            {
              x: 0, y: 0, width: 280, height: 469, left: -224.2, top: -262.9,
              soft: { kind: "cloth", pulls: [[0, 60, -50, 470]] },
            },
          ],
        },
      ],
    },
    {
      role: "trunk", x: 535.7, y: 593.6,
      children: [
        { x: 77, y: 471, width: 143, height: 191, left: -101.6, top: -296.8 },
      ],
    },
    {
      role: "trunk", x: 535.7, y: 593.6,
      children: [
        {
          role: "head", x: 0.0, y: -274.5,
          children: [
            { x: 222, y: 471, width: 122, height: 163, left: -101.6, top: -190.3 },
          ],
        },
      ],
    },
    {
      role: "trunk", x: 535.7, y: 593.6,
      children: [
        {
          role: "frontArm", x: 126.2, y: -230.0,
          children: [
            {
              x: 493, y: 0, width: 104, height: 305, left: -106.5, top: -90.3,
              soft: { kind: "cloth", pulls: [[-10, 150, -90, 400]] },
            },
            {
              role: "frontHand", x: 0, y: 203.7,
              children: [
                {
                  role: null, x: 0, y: 258.1, angle: -22,
                  children: [
                    { x: 412, y: 0, width: 79, height: 348, left: -12.9, top: 3.2 },
                  ],
                },
                { x: 0, y: 471, width: 75, height: 211, left: -72.6, top: -33.9 },
              ],
            },
          ],
        },
      ],
    },
  ],
};
