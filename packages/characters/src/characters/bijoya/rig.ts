import type { RigSpec } from "../../rig-spec";

/** The pieces of Bijoya's picture and how they hang together. */
export const rig: RigSpec = {
  ground: 1394.6,
  pelvis: { x: 420.3, y: 750.0 },
  hands: { front: { x: 32.6, y: 496.1 }, back: { x: 0, y: 172.8 } },
  ankles: { front: { x: 708.1, y: 1302.4 }, back: { x: 321.6, y: 1313.7 } },
  joints: [
    {
      role: "trunk", x: 420.3, y: 750.0,
      children: [
        {
          role: "backArm", x: -74.4, y: -256.8,
          children: [
            { x: 222, y: 601, width: 65, height: 115, left: -59.7, top: -45.2 },
            {
              role: "backHand", x: 0, y: 106.3,
              children: [
                { x: 59, y: 0, width: 209, height: 286, left: -167.7, top: -85.5 },
              ],
            },
          ],
        },
      ],
    },
    {
      role: "hips", x: 420.3, y: 750.0,
      children: [
        {
          role: "backThigh", x: -85.2, y: 27.0,
          children: [
            // Below the knee plate, as drawn.
            { x: 563, y: 0, width: 125, height: 223, left: -127.4, top: -72.6 },
            {
              role: "backShin", x: 0, y: 237.7,
              children: [
                {
                  role: "backFoot", x: 0, y: 279.8,
                  children: [
                    { x: 389, y: 601, width: 156, height: 76, left: -104.8, top: -38.7 },
                  ],
                },
                { x: 894, y: 0, width: 107, height: 204, left: -104.8, top: -58.1 },
              ],
            },
          ],
        },
      ],
    },
    {
      role: "hips", x: 420.3, y: 750.0,
      children: [
        {
          role: "frontThigh", x: 81.1, y: 27.0,
          children: [
            // Below the knee plate, as drawn.
            { x: 563, y: 0, width: 125, height: 223, left: -127.4, top: -72.6 },
            {
              role: "frontShin", x: 0, y: 237.7,
              children: [
                {
                  role: "frontFoot", x: 0, y: 338.0,
                  children: [
                    { x: 289, y: 601, width: 98, height: 83, left: -54.8, top: -38.7 },
                  ],
                },
                { x: 270, y: 0, width: 107, height: 271, left: -69.4, top: -85.5 },
              ],
            },
          ],
        },
      ],
    },
    {
      role: "trunk", x: 420.3, y: 750.0,
      children: [
        { x: 0, y: 601, width: 150, height: 173, left: -130.6, top: -308.1 },
      ],
    },
    {
      role: "hips", x: 420.3, y: 750.0,
      children: [
        {
          role: "cloth", x: 0, y: 0, length: 253.2,
          children: [
            {
              x: 690, y: 0, width: 202, height: 211, left: -159.7, top: -87.1,
              soft: { kind: "cloth", pulls: [[0, 20, 0, 250], [40, -40, 160, 20]] },
            },
          ],
        },
      ],
    },
    {
      role: "trunk", x: 420.3, y: 750.0,
      children: [
        {
          role: "head", x: 20.2, y: -317.6,
          children: [
            {
              x: 379, y: 0, width: 182, height: 246, left: -140.3, top: -341.9,
              soft: {
                kind: "hair",
                pulls: [
                  [-90, -100, -140, -70],
                  [-60, 0, -80, 50],
                  [100, -10, 135, 40],
                ],
              },
            },
          ],
        },
      ],
    },
    {
      role: "trunk", x: 420.3, y: 750.0,
      children: [
        {
          role: "frontArm", x: 125.6, y: -260.8,
          children: [
            { x: 222, y: 601, width: 65, height: 115, left: -59.7, top: -45.2 },
            {
              role: "frontHand", x: 0, y: 106.3,
              children: [
                {
                  role: null, x: 0, y: 185.8, angle: -6,
                  children: [
                    { x: 0, y: 0, width: 57, height: 599, left: -45.2, top: -403.2 },
                  ],
                },
                { x: 152, y: 601, width: 68, height: 155, left: -66.1, top: -37.1 },
              ],
            },
          ],
        },
      ],
    },
  ],
};
