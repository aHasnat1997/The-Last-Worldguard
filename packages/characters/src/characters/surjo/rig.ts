import type { RigSpec } from "../../rig-spec";

/** The pieces of Surjo's picture and how they hang together. */
export const rig: RigSpec = {
  ground: 1313.8,
  pelvis: { x: 440.0, y: 714.6 },
  hands: { front: { x: 172.9, y: 539.3 }, back: { x: 0, y: 265.8 } },
  ankles: { front: { x: 496.4, y: 1234.5 }, back: { x: 280.8, y: 1234.5 } },
  joints: [
    {
      role: "hips", x: 440.0, y: 714.6,
      children: [
        {
          role: "frontThigh", x: 69.0, y: 0.0,
          children: [
            {
              role: "frontShin", x: 0, y: 276.9,
              children: [
                {
                  role: "frontFoot", x: 0, y: 248.8,
                  children: [
                    { x: 325, y: 791, width: 130, height: 72, left: -62.9, top: -33.9 },
                  ],
                },
                { x: 0, y: 791, width: 87, height: 187, left: -79.0, top: -38.7 },
              ],
            },
            { x: 882, y: 0, width: 78, height: 225, left: -50.0, top: -48.4 },
          ],
        },
      ],
    },
    {
      role: "hips", x: 440.0, y: 714.6,
      children: [
        {
          role: "backThigh", x: -87.7, y: 0.0,
          children: [
            {
              role: "backShin", x: 0, y: 276.9,
              children: [
                {
                  role: "backFoot", x: 0, y: 248.8,
                  children: [
                    { x: 325, y: 791, width: 130, height: 72, left: -62.9, top: -33.9 },
                  ],
                },
                { x: 0, y: 791, width: 87, height: 187, left: -79.0, top: -38.7 },
              ],
            },
            { x: 882, y: 0, width: 78, height: 225, left: -50.0, top: -48.4 },
          ],
        },
      ],
    },
    {
      role: "trunk", x: 440.0, y: 714.6,
      children: [
        { x: 608, y: 0, width: 165, height: 242, left: -164.5, top: -417.7 },
      ],
    },
    {
      role: "hips", x: 440.0, y: 714.6,
      children: [
        {
          role: "cloth", x: 0, y: 0, length: 469.4,
          children: [
            {
              x: 136, y: 0, width: 197, height: 354, left: -158.1, top: -101.6,
              soft: { kind: "cloth", pulls: [[30, 20, 30, 460]] },
            },
          ],
        },
      ],
    },
    {
      role: "trunk", x: 440.0, y: 714.6,
      children: [
        {
          role: "head", x: -18.8, y: -376.1,
          children: [
            {
              x: 335, y: 0, width: 271, height: 293, left: -333.9, top: -329.0,
              soft: {
                kind: "crest",
                pulls: [
                  [-10, -120, -130, -310],
                  [-50, -90, -310, -130],
                  [-70, -20, -270, 40],
                  [0, 60, 20, 140],
                  [70, 30, 100, 120],
                ],
              },
            },
          ],
        },
      ],
    },
    {
      role: "trunk", x: 440.0, y: 714.6,
      children: [
        {
          role: "frontArm", x: 91.5, y: -294.6,
          children: [
            { x: 268, y: 791, width: 55, height: 152, left: -33.9, top: -45.2 },
            {
              role: "frontHand", x: 0, y: 168.6,
              children: [
                {
                  role: null, x: 0, y: 151.0, angle: -24,
                  children: [
                    { x: 0, y: 0, width: 134, height: 789, left: -106.5, top: -743.5 },
                  ],
                },
                { x: 171, y: 791, width: 95, height: 156, left: -74.2, top: -37.1 },
              ],
            },
          ],
        },
      ],
    },
    {
      role: "trunk", x: 440.0, y: 714.6,
      children: [
        {
          role: "backArm", x: -171.7, y: -298.4,
          children: [
            { x: 89, y: 791, width: 80, height: 175, left: -58.1, top: -50.0 },
            {
              role: "backHand", x: 0, y: 189.8,
              children: [
                { x: 775, y: 0, width: 105, height: 236, left: -75.8, top: -46.8 },
              ],
            },
          ],
        },
      ],
    },
  ],
};
