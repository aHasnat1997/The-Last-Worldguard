import type { RigSpec } from "@The-Last-Worldguard/characters";

/** The pieces of Kankal's picture and how they hang together. */
export const kankal: RigSpec = {
  ground: 1354.2,
  pelvis: { x: 504.3, y: 644.8 },
  hands: { front: { x: 127.6, y: 547.0 }, back: { x: 0, y: 220.5 } },
  ankles: { front: { x: 671.9, y: 1242.7 }, back: { x: 185.7, y: 1203.9 } },
  joints: [
    {
      role: "trunk", x: 504.3, y: 644.8,
      children: [
        {
          role: "cloth", x: 0, y: 0, length: 603.2,
          children: [
            {
              x: 0, y: 0, width: 261, height: 536, left: -508.1, top: -261.3,
              soft: { kind: "cloth", pulls: [[-200, -150, -400, 580]] },
            },
          ],
        },
      ],
    },
    {
      role: "trunk", x: 504.3, y: 644.8,
      children: [
        {
          role: "backArm", x: 128.9, y: -335.3,
          children: [
            { x: 145, y: 538, width: 81, height: 234, left: -75.8, top: -79.0 },
            {
              role: "backHand", x: 0, y: 261.4,
              children: [
                { x: 519, y: 538, width: 86, height: 214, left: -67.7, top: -38.7 },
              ],
            },
          ],
        },
      ],
    },
    {
      role: "hips", x: 504.3, y: 644.8,
      children: [
        {
          role: "backThigh", x: -109.7, y: 25.8,
          children: [
            {
              role: "backShin", x: 0, y: 247.7,
              children: [
                {
                  role: "backFoot", x: 0, y: 304.2,
                  children: [
                    { x: 726, y: 538, width: 127, height: 128, left: -109.7, top: -53.2 },
                  ],
                },
                { x: 356, y: 538, width: 161, height: 215, left: -109.7, top: -67.7 },
              ],
            },
            { x: 228, y: 538, width: 126, height: 232, left: -87.1, top: -61.3 },
          ],
        },
      ],
    },
    {
      role: "hips", x: 504.3, y: 644.8,
      children: [
        {
          role: "frontThigh", x: 107.0, y: 25.8,
          children: [
            {
              role: "frontShin", x: 0, y: 247.7,
              children: [
                {
                  role: "frontFoot", x: 0, y: 304.2,
                  children: [
                    { x: 0, y: 788, width: 204, height: 110, left: -83.9, top: -62.9 },
                  ],
                },
                { x: 356, y: 538, width: 161, height: 215, left: -109.7, top: -67.7 },
              ],
            },
            { x: 228, y: 538, width: 126, height: 232, left: -87.1, top: -61.3 },
          ],
        },
      ],
    },
    {
      role: "trunk", x: 504.3, y: 644.8,
      children: [
        {
          x: 640, y: 0, width: 222, height: 323, left: -227.4, top: -587.1,
          soft: { kind: "crest", pulls: [[-110, 0, -200, 0]] },
        },
      ],
    },
    {
      role: "hips", x: 504.3, y: 644.8,
      children: [
        {
          role: "cloth", x: 0, y: 0, length: 454.8,
          children: [
            {
              x: 443, y: 0, width: 195, height: 345, left: -164.5, top: -101.6,
              soft: { kind: "cloth", pulls: [[0, 20, 20, 450]] },
            },
          ],
        },
      ],
    },
    {
      role: "trunk", x: 504.3, y: 644.8,
      children: [
        {
          role: "head", x: 12.9, y: -367.5,
          children: [
            { x: 607, y: 538, width: 117, height: 162, left: -93.5, top: -227.4 },
          ],
        },
      ],
    },
    {
      role: "trunk", x: 504.3, y: 644.8,
      children: [
        {
          role: "frontArm", x: -258.0, y: -361.1,
          children: [
            { x: 864, y: 0, width: 155, height: 286, left: -124.2, top: -133.9 },
            {
              role: "frontHand", x: 0, y: 276.5,
              children: [
                {
                  role: null, x: 0, y: 307.0, angle: -28,
                  children: [
                    { x: 263, y: 0, width: 178, height: 358, left: -150.0, top: -54.8 },
                  ],
                },
                { x: 0, y: 538, width: 143, height: 248, left: -143.5, top: -58.1 },
              ],
            },
          ],
        },
      ],
    },
  ],
};
