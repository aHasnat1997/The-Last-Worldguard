import type { RigSpec } from "@The-Last-Worldguard/characters";

/** The pieces of Raktima's picture and how they hang together. */
export const raktima: RigSpec = {
  ground: 1331.4,
  pelvis: { x: 522.5, y: 590.3 },
  hands: { front: { x: 0, y: 255.5 }, back: { x: 0, y: 262.3 } },
  ankles: { front: { x: 491.1, y: 1176.3 }, back: { x: 422.0, y: 1176.3 } },
  joints: [
    {
      role: "trunk", x: 522.5, y: 590.3,
      children: [
        {
          role: "cloth", x: 0, y: 0, length: 91.9,
          children: [
            {
              x: 0, y: 0, width: 264, height: 406, left: -435.5, top: -562.9,
              soft: { kind: "hair", pulls: [[-90, -480, -420, -180], [-130, -300, -150, 80]] },
            },
          ],
        },
      ],
    },
    {
      role: "hips", x: 522.5, y: 590.3,
      children: [
        {
          role: "cloth", x: 0, y: 0, length: 637.1,
          children: [
            {
              x: 266, y: 0, width: 405, height: 400, left: -487.1, top: -8.1,
              soft: { kind: "cloth", pulls: [[-130, 80, -300, 600], [60, 60, 60, 590]] },
            },
          ],
        },
      ],
    },
    {
      role: "hips", x: 522.5, y: 590.3,
      children: [
        {
          role: "frontThigh", x: -31.4, y: 18.9,
          children: [
            {
              role: "frontShin", x: 0, y: 257.6,
              children: [
                {
                  role: "frontFoot", x: 0, y: 326.7,
                  children: [
                    { x: 905, y: 408, width: 114, height: 122, left: -58.1, top: -38.7 },
                  ],
                },
                { x: 673, y: 0, width: 96, height: 262, left: -109.7, top: -98.4 },
              ],
            },
            { x: 357, y: 408, width: 93, height: 219, left: -74.2, top: -51.6 },
          ],
        },
      ],
    },
    {
      role: "hips", x: 522.5, y: 590.3,
      children: [
        {
          role: "backThigh", x: -81.6, y: 18.9,
          children: [
            {
              role: "backShin", x: 0, y: 257.6,
              children: [
                {
                  role: "backFoot", x: 0, y: 326.7,
                  children: [
                    { x: 905, y: 408, width: 114, height: 122, left: -58.1, top: -38.7 },
                  ],
                },
                { x: 673, y: 0, width: 96, height: 262, left: -109.7, top: -98.4 },
              ],
            },
            { x: 357, y: 408, width: 93, height: 219, left: -74.2, top: -51.6 },
          ],
        },
      ],
    },
    {
      role: "trunk", x: 522.5, y: 590.3,
      children: [
        { x: 114, y: 408, width: 153, height: 231, left: -117.7, top: -356.5 },
      ],
    },
    {
      role: "hips", x: 522.5, y: 590.3,
      children: [
        {
          role: "cloth", x: 0, y: 0, length: 158.1,
          children: [
            {
              x: 452, y: 408, width: 189, height: 182, left: -150.0, top: -135.5,
              soft: { kind: "cloth", pulls: [[-60, 20, -130, 110]] },
            },
          ],
        },
      ],
    },
    {
      role: "trunk", x: 522.5, y: 590.3,
      children: [
        {
          role: "head", x: -37.7, y: -339.1,
          children: [
            {
              x: 643, y: 408, width: 138, height: 166, left: -93.5, top: -219.4,
              soft: { kind: "hair", pulls: [[70, -60, 125, -40]] },
            },
          ],
        },
      ],
    },
    {
      role: "trunk", x: 522.5, y: 590.3,
      children: [
        {
          role: "frontArm", x: 77.9, y: -261.2,
          children: [
            { x: 783, y: 408, width: 120, height: 162, left: -114.5, top: -77.4 },
            {
              role: "frontHand", x: 0, y: 150.2,
              children: [
                {
                  role: "frontChain", x: 0, y: 255.5,
                  children: [
                    {
                      x: 771, y: 0, width: 58, height: 259, left: -21.0, top: -21.0,
                      soft: { kind: "chain", pulls: [[0, 0, 0, 380]] },
                    },
                  ],
                },
                { x: 269, y: 408, width: 86, height: 219, left: -59.7, top: -61.3 },
              ],
            },
          ],
        },
      ],
    },
    {
      role: "trunk", x: 522.5, y: 590.3,
      children: [
        {
          role: "backArm", x: -119.3, y: -282.6,
          children: [
            { x: 783, y: 408, width: 120, height: 162, left: -114.5, top: -77.4 },
            {
              role: "backHand", x: 0, y: 150.2,
              children: [
                {
                  role: "backChain", x: 0, y: 262.3,
                  children: [
                    {
                      x: 831, y: 0, width: 82, height: 248, left: -96.8, top: -9.7,
                      soft: { kind: "chain", pulls: [[0, 0, 0, 380]] },
                    },
                  ],
                },
                { x: 0, y: 408, width: 112, height: 248, left: -98.4, top: -75.8 },
              ],
            },
          ],
        },
      ],
    },
  ],
};
