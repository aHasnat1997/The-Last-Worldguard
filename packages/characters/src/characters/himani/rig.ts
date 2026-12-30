import type { RigSpec } from "../../rig-spec";

/** The pieces of Himani's picture and how they hang together. */
export const rig: RigSpec = {
  ground: 1300.0,
  pelvis: { x: 685.8, y: 642.6 },
  hands: { front: { x: 57.7, y: 582.4 }, back: { x: 0, y: 204.4 } },
  ankles: { front: { x: 685.8, y: 1300.0 }, back: { x: 685.8, y: 1300.0 } },
  straightLeg: 657.4,
  joints: [
    {
      role: "trunk", x: 685.8, y: 642.6,
      children: [
        {
          role: "backArm", x: 55.6, y: -247.2,
          children: [
            { x: 247, y: 499, width: 79, height: 179, left: -75.8, top: -46.8 },
            {
              role: "backHand", x: 0, y: 171.2,
              children: [
                { x: 181, y: 499, width: 64, height: 210, left: -41.9, top: -33.9 },
              ],
            },
          ],
        },
        // The rear shoulder plate, and the neck below the hair.
        { x: 600, y: 300, width: 79, height: 107, left: -32.8, top: -441.6 },
        { x: 700, y: 300, width: 66, height: 65, left: -120.6, top: -413.9 },
      ],
    },
    {
      role: "hips", x: 685.8, y: 642.6,
      children: [
        {
          role: "frontThigh", x: 0, y: 0,
          children: [
            {
              x: 0, y: 0, width: 407, height: 497, left: -466.1, top: -121.0,
              soft: { kind: "cape", pulls: [[0, 200, 0, 660]] },
            },
          ],
        },
      ],
    },
    {
      role: "trunk", x: 685.8, y: 642.6,
      children: [
        { x: 677, y: 0, width: 154, height: 250, left: -158.1, top: -362.9 },
      ],
    },
    {
      role: "trunk", x: 685.8, y: 642.6,
      children: [
        {
          role: "head", x: -61.8, y: -376.9,
          children: [
            {
              x: 833, y: 0, width: 182, height: 226, left: -188.7, top: -269.4,
              soft: { kind: "hair", pulls: [[-60, -200, -180, -240], [60, 0, 100, 90]] },
            },
          ],
        },
      ],
    },
    {
      role: "trunk", x: 685.8, y: 642.6,
      children: [
        {
          role: "frontArm", x: -191.5, y: -315.1,
          children: [
            { x: 0, y: 499, width: 179, height: 215, left: -154.8, top: -121.0 },
            {
              role: "frontHand", x: 0, y: 193.1,
              children: [
                {
                  role: null, x: 0, y: 310.9, angle: -12,
                  children: [
                    { x: 409, y: 0, width: 138, height: 313, left: -101.6, top: -21.0 },
                  ],
                },
                { x: 549, y: 0, width: 126, height: 261, left: -127.4, top: -50.0, isRigid: true },
              ],
            },
          ],
        },
      ],
    },
  ],
};
