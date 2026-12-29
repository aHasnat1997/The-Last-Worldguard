import type { RigSpec } from "../rig-spec";

/** The pieces of Dipti's picture and how they hang together. */
export const dipti: RigSpec = {
  ground: 1638.0,
  pelvis: { x: 261.8, y: 902.0 },
  hands: { front: { x: 13.8, y: 386.7 }, back: { x: 0, y: 260.8 } },
  ankles: { front: { x: 241.1, y: 1532.9 }, back: { x: 114.9, y: 1532.9 } },
  joints: [
    {
      role: "trunk", x: 261.8, y: 902.0,
      children: [
        {
          role: "cloth", x: 0, y: 0, length: 675.8,
          children: [
            {
              x: 0, y: 0, width: 267, height: 585, left: -266.1, top: -267.7,
              soft: { kind: "cloth", pulls: [[0, -100, 0, 650]] },
            },
          ],
        },
      ],
    },
    {
      role: "hips", x: 261.8, y: 902.0,
      children: [
        {
          role: "frontThigh", x: 43.1, y: 31.9,
          children: [
            {
              role: "frontShin", x: 0, y: 319.7,
              children: [
                {
                  role: "frontFoot", x: 0, y: 285.2,
                  children: [
                    { x: 391, y: 587, width: 78, height: 91, left: -53.2, top: -38.7 },
                  ],
                },
                { x: 747, y: 0, width: 93, height: 234, left: -95.2, top: -56.5 },
              ],
            },
            { x: 438, y: 0, width: 113, height: 280, left: -88.7, top: -74.2 },
          ],
        },
      ],
    },
    {
      role: "hips", x: 261.8, y: 902.0,
      children: [
        {
          role: "backThigh", x: -105.3, y: 31.9,
          children: [
            {
              role: "backShin", x: 0, y: 319.7,
              children: [
                {
                  role: "backFoot", x: 0, y: 285.2,
                  children: [
                    { x: 391, y: 587, width: 78, height: 91, left: -53.2, top: -38.7 },
                  ],
                },
                { x: 747, y: 0, width: 93, height: 234, left: -95.2, top: -56.5 },
              ],
            },
            { x: 438, y: 0, width: 113, height: 280, left: -88.7, top: -74.2 },
          ],
        },
      ],
    },
    {
      role: "trunk", x: 261.8, y: 902.0,
      children: [
        { x: 553, y: 0, width: 192, height: 257, left: -196.8, top: -354.8 },
      ],
    },
    {
      role: "hips", x: 261.8, y: 902.0,
      children: [
        {
          role: "cloth", x: 0, y: 0, length: 696.8,
          children: [
            {
              x: 269, y: 0, width: 167, height: 472, left: -154.8, top: -64.5,
              soft: { kind: "cloth", pulls: [[0, 30, 0, 680]] },
            },
          ],
        },
      ],
    },
    {
      role: "trunk", x: 261.8, y: 902.0,
      children: [
        {
          role: "head", x: -73.4, y: -287.4,
          children: [
            { x: 102, y: 587, width: 169, height: 165, left: -158.1, top: -254.8 },
          ],
        },
      ],
    },
    {
      role: "trunk", x: 261.8, y: 902.0,
      children: [
        {
          role: "frontArm", x: 43.1, y: -244.2,
          children: [
            { x: 0, y: 587, width: 100, height: 172, left: -83.9, top: -45.2 },
            {
              role: "frontHand", x: 0, y: 201.5,
              children: [
                {
                  role: null, x: 0, y: 255.4, angle: -6,
                  children: [
                    { x: 273, y: 587, width: 116, height: 149, left: -95.2, top: 6.5 },
                  ],
                },
                { x: 901, y: 0, width: 78, height: 199, left: -56.5, top: -43.5 },
              ],
            },
          ],
        },
      ],
    },
    {
      role: "trunk", x: 261.8, y: 902.0,
      children: [
        {
          role: "backArm", x: -191.6, y: -260.2,
          children: [
            { x: 0, y: 587, width: 100, height: 172, left: -83.9, top: -45.2 },
            {
              role: "backHand", x: 0, y: 201.5,
              children: [
                { x: 842, y: 0, width: 57, height: 219, left: -41.9, top: -32.3 },
              ],
            },
          ],
        },
      ],
    },
  ],
};
