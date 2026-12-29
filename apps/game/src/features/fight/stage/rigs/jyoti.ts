import type { RigSpec } from "../rig-spec";

/** The pieces of Jyoti's picture and how they hang together. */
export const jyoti: RigSpec = {
  ground: 1708.9,
  pelvis: { x: 673.0, y: 868.9 },
  hands: { front: { x: 64.7, y: 705.2 }, back: { x: 0, y: 243.9 } },
  ankles: { front: { x: 673.0, y: 1708.9 }, back: { x: 673.0, y: 1708.9 } },
  straightLeg: 840.0,
  joints: [
    {
      role: "trunk", x: 673.0, y: 868.9,
      children: [
        {
          role: "cloth", x: 0, y: 0, length: 738.7,
          children: [
            {
              x: 0, y: 0, width: 729, height: 919, left: -666.1, top: -743.5,
              soft: { kind: "wing", pulls: [[-150, -300, -400, 650], [100, -290, 340, 430]] },
            },
          ],
        },
      ],
    },
    {
      role: "trunk", x: 673.0, y: 868.9,
      children: [
        {
          role: "backArm", x: 80.1, y: -187.4,
          children: [
            { x: 502, y: 921, width: 53, height: 192, left: -45.2, top: -85.5 },
            {
              role: "backHand", x: 0, y: 191.5,
              children: [
                { x: 431, y: 921, width: 69, height: 212, left: -50.0, top: -32.3 },
              ],
            },
          ],
        },
      ],
    },
    {
      role: "hips", x: 673.0, y: 868.9,
      children: [
        {
          role: "frontThigh", x: 0, y: 0,
          children: [
            {
              x: 238, y: 921, width: 52, height: 228, left: -101.6, top: 477.4,
            },
            {
              x: 0, y: 921, width: 236, height: 431, left: -209.7, top: -21.0,
              soft: { kind: "cloth", pulls: [[0, 180, 0, 660]] },
            },
          ],
        },
      ],
    },
    {
      role: "trunk", x: 673.0, y: 868.9,
      children: [
        { x: 557, y: 921, width: 150, height: 185, left: -135.5, top: -277.4 },
      ],
    },
    {
      role: "trunk", x: 673.0, y: 868.9,
      children: [
        {
          role: "head", x: -8.5, y: -247.0,
          children: [
            { x: 292, y: 921, width: 137, height: 215, left: -104.8, top: -303.2 },
          ],
        },
      ],
    },
    {
      role: "trunk", x: 673.0, y: 868.9,
      children: [
        {
          role: "frontArm", x: -141.4, y: -212.9,
          children: [
            { x: 777, y: 921, width: 100, height: 177, left: -77.4, top: -71.0 },
            {
              role: "frontHand", x: 0, y: 182.8,
              children: [
                {
                  role: null, x: 0, y: 244.8, angle: -8,
                  children: [
                    { x: 731, y: 0, width: 131, height: 613, left: -104.8, top: -151.6 },
                  ],
                },
                { x: 709, y: 921, width: 66, height: 177, left: -72.6, top: -33.9 },
              ],
            },
          ],
        },
      ],
    },
  ],
};
