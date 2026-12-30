import type { RigSpec } from "../../rig-spec";

/** The pieces of Ronjoy's picture and how they hang together. */
export const rig: RigSpec = {
  ground: 1352.2,
  pelvis: { x: 426.5, y: 764.0 },
  hands: { front: { x: 66.2, y: 513.6 }, back: { x: 0, y: 196.1 } },
  ankles: { front: { x: 621.4, y: 1266.5 }, back: { x: 320.9, y: 1264.9 } },
  joints: [
    {
      role: "trunk", x: 426.5, y: 764.0,
      children: [
        {
          role: "backArm", x: -127.3, y: -324.7,
          children: [
            { x: 575, y: 441, width: 70, height: 173, left: -50.0, top: -46.8 },
            {
              role: "backHand", x: 0, y: 191.5,
              children: [
                { x: 0, y: 441, width: 85, height: 220, left: -79.0, top: -59.7 },
              ],
            },
          ],
        },
        {
          // The end of the shoulder cape that shows behind the leading side.
          x: 760, y: 250, width: 57, height: 121, left: 103.2, top: -266.2,
          soft: { kind: "cloth", pulls: [[0, -240, 0, -75]] },
        },
      ],
    },
    {
      role: "hips", x: 426.5, y: 764.0,
      children: [
        {
          role: "cloth", x: 0, y: 0, length: 438.7,
          children: [
            {
              x: 0, y: 0, width: 267, height: 439, left: -233.9, top: -269.4,
              soft: { kind: "cloth", pulls: [[0, 20, 0, 420]] },
            },
          ],
        },
      ],
    },
    {
      role: "hips", x: 426.5, y: 764.0,
      children: [
        {
          role: "backThigh", x: -63.6, y: -19.1,
          children: [
            { x: 652, y: 0, width: 91, height: 233, left: -88.7, top: -58.1 },
            {
              role: "backShin", x: 0, y: 267.7,
              children: [
                {
                  role: "backFoot", x: 0, y: 244.6,
                  children: [
                    { x: 829, y: 441, width: 127, height: 81, left: -59.7, top: -40.3 },
                  ],
                },
                { x: 476, y: 441, width: 97, height: 181, left: -67.7, top: -45.2 },
              ],
            },
          ],
        },
      ],
    },
    {
      role: "hips", x: 426.5, y: 764.0,
      children: [
        {
          role: "frontThigh", x: 101.9, y: -19.1,
          children: [
            { x: 652, y: 0, width: 91, height: 233, left: -88.7, top: -58.1 },
            {
              role: "frontShin", x: 0, y: 267.7,
              children: [
                {
                  role: "frontFoot", x: 0, y: 268.8,
                  children: [
                    { x: 731, y: 441, width: 96, height: 81, left: -66.1, top: -41.9 },
                  ],
                },
                { x: 219, y: 441, width: 101, height: 204, left: -77.4, top: -59.7 },
              ],
            },
          ],
        },
      ],
    },
    {
      role: "trunk", x: 426.5, y: 764.0,
      children: [
        {
          x: 745, y: 0, width: 252, height: 233, left: -221.0, top: -511.3,
          soft: { kind: "crest", pulls: [[-110, 0, -215, 0]] },
        },
      ],
    },
    {
      role: "hips", x: 426.5, y: 764.0,
      children: [
        {
          role: "cloth", x: 0, y: 0, length: 317.7,
          children: [
            {
              x: 269, y: 0, width: 275, height: 331, left: -232.3, top: -216.1,
              soft: { kind: "cloth", pulls: [[0, -20, 0, 300]] },
            },
          ],
        },
      ],
    },
    {
      role: "trunk", x: 426.5, y: 764.0,
      children: [
        {
          role: "head", x: 12.8, y: -439.3,
          children: [
            {
              x: 322, y: 441, width: 152, height: 202, left: -162.9, top: -275.8,
              soft: { kind: "crest", pulls: [[-60, -150, -170, -60]] },
            },
          ],
        },
      ],
    },
    {
      role: "trunk", x: 426.5, y: 764.0,
      children: [
        {
          role: "frontArm", x: 165.6, y: -362.9,
          children: [
            { x: 647, y: 441, width: 82, height: 161, left: -74.2, top: -66.1 },
            {
              role: "frontHand", x: 0, y: 156.6,
              children: [
                {
                  role: null, x: 0, y: 248.0, angle: -14,
                  children: [
                    { x: 546, y: 0, width: 104, height: 301, left: -87.1, top: 45.2 },
                  ],
                },
                { x: 87, y: 441, width: 130, height: 216, left: -67.7, top: -37.1 },
              ],
            },
          ],
        },
      ],
    },
  ],
};
