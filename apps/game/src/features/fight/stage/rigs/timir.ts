import type { RigSpec } from "@The-Last-Worldguard/characters";

/** The pieces of Timir's picture and how they hang together. */
export const timir: RigSpec = {
  ground: 1347.2,
  pelvis: { x: 586.0, y: 727.5 },
  hands: { front: { x: 0, y: 238.8 }, back: { x: 0, y: 266.2 } },
  ankles: { front: { x: 660.1, y: 1240.5 }, back: { x: 336.8, y: 1240.5 } },
  joints: [
    {
      role: "trunk", x: 586.0, y: 727.5,
      children: [
        {
          role: "cloth", x: 0, y: 0, length: 485.5,
          children: [
            {
              x: 0, y: 0, width: 582, height: 582, left: -559.7, top: -453.2,
              soft: { kind: "wing", pulls: [[-250, -300, -450, 450], [130, -200, 340, 450]] },
            },
          ],
        },
      ],
    },
    {
      role: "hips", x: 586.0, y: 727.5,
      children: [
        {
          role: "frontThigh", x: 76.8, y: 20.2,
          children: [
            {
              role: "frontShin", x: 0, y: 269.6,
              children: [
                {
                  role: "frontFoot", x: 0, y: 235.8,
                  children: [
                    { x: 148, y: 843, width: 147, height: 101, left: -75.8, top: -53.2 },
                  ],
                },
                { x: 686, y: 584, width: 111, height: 181, left: -104.8, top: -58.1 },
              ],
            },
            { x: 231, y: 584, width: 112, height: 238, left: -83.9, top: -61.3 },
          ],
        },
      ],
    },
    {
      role: "hips", x: 586.0, y: 727.5,
      children: [
        {
          role: "backThigh", x: -40.4, y: 26.9,
          children: [
            {
              role: "backShin", x: 0, y: 294.8,
              children: [
                {
                  role: "backFoot", x: 0, y: 255.6,
                  children: [
                    { x: 148, y: 843, width: 147, height: 101, left: -75.8, top: -53.2 },
                  ],
                },
                { x: 447, y: 584, width: 125, height: 203, left: -100.0, top: -58.1 },
              ],
            },
            { x: 0, y: 584, width: 88, height: 257, left: -58.1, top: -64.5 },
          ],
        },
      ],
    },
    {
      role: "trunk", x: 586.0, y: 727.5,
      children: [
        {
          x: 584, y: 0, width: 361, height: 384, left: -316.1, top: -682.3,
          soft: { kind: "crest", pulls: [[-60, -330, -200, -620], [40, -380, 240, -570]] },
        },
      ],
    },
    {
      role: "hips", x: 586.0, y: 727.5,
      children: [
        {
          role: "cloth", x: 0, y: 0, length: 133.9,
          children: [
            { x: 799, y: 584, width: 184, height: 154, left: -169.4, top: -114.5 },
          ],
        },
      ],
    },
    {
      role: "trunk", x: 586.0, y: 727.5,
      children: [
        {
          role: "head", x: -13.5, y: -370.5,
          children: [
            { x: 59, y: 843, width: 87, height: 108, left: -67.7, top: -153.2 },
          ],
        },
      ],
    },
    {
      role: "trunk", x: 586.0, y: 727.5,
      children: [
        {
          role: "frontArm", x: 87.6, y: -231.7,
          children: [
            { x: 0, y: 843, width: 57, height: 152, left: -41.9, top: -48.4 },
            {
              role: "frontHand", x: 0, y: 160.1,
              children: [
                { x: 345, y: 584, width: 100, height: 235, left: -66.1, top: -38.7 },
              ],
            },
          ],
        },
      ],
    },
    {
      role: "trunk", x: 586.0, y: 727.5,
      children: [
        {
          role: "backArm", x: -192.6, y: -293.7,
          children: [
            { x: 574, y: 584, width: 110, height: 182, left: -87.1, top: -82.3 },
            {
              role: "backHand", x: 0, y: 156.2,
              children: [
                { x: 90, y: 584, width: 139, height: 253, left: -124.2, top: -54.8 },
              ],
            },
          ],
        },
      ],
    },
  ],
};
