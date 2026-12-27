// Lightweight, 100% offline, pastel-themed Lottie v5.7 animations
// Zero external URLs or API dependencies; safe for static Vercel deployment.

const ease = {
  o: { x: [0.42], y: [0] },
  i: { x: [0.58], y: [1] },
};

function makeCircleShape(name, size, rgba, pos = [0, 0]) {
  return {
    ty: 'gr',
    nm: name,
    it: [
      { ty: 'el', p: { a: 0, k: pos }, s: { a: 0, k: [size, size] }, nm: 'Ellipse' },
      { ty: 'fl', c: { a: 0, k: rgba }, o: { a: 0, k: 100 }, nm: 'Fill' },
      {
        ty: 'tr',
        p: { a: 0, k: [0, 0] },
        a: { a: 0, k: [0, 0] },
        s: { a: 0, k: [100, 100] },
        r: { a: 0, k: 0 },
        o: { a: 0, k: 100 },
      },
    ],
  };
}

function makeStarShape(name, outerR, innerR, pts, rgba) {
  return {
    ty: 'gr',
    nm: name,
    it: [
      {
        ty: 'sr',
        sy: 1,
        pt: { a: 0, k: pts },
        p: { a: 0, k: [0, 0] },
        r: { a: 0, k: 0 },
        ir: { a: 0, k: innerR },
        is: { a: 0, k: 0 },
        or: { a: 0, k: outerR },
        os: { a: 0, k: 0 },
        nm: 'Star',
      },
      { ty: 'fl', c: { a: 0, k: rgba }, o: { a: 0, k: 100 }, nm: 'Fill' },
      {
        ty: 'tr',
        p: { a: 0, k: [0, 0] },
        a: { a: 0, k: [0, 0] },
        s: { a: 0, k: [100, 100] },
        r: { a: 0, k: 0 },
        o: { a: 0, k: 100 },
      },
    ],
  };
}

// 1. Twinkling Pastel Sparkle Cluster (Header / Loading / Empty State)
export const sparkleBloomLottie = {
  v: '5.7.4',
  fr: 30,
  ip: 0,
  op: 90,
  w: 120,
  h: 120,
  nm: 'SparkleBloom',
  ddd: 0,
  assets: [],
  layers: [
    {
      ddd: 0,
      ind: 1,
      ty: 4,
      nm: 'MainStar',
      sr: 1,
      ks: {
        o: { a: 1, k: [{ t: 0, s: [70], ...ease }, { t: 45, s: [100], ...ease }, { t: 90, s: [70] }] },
        r: { a: 1, k: [{ t: 0, s: [0] }, { t: 90, s: [90] }] },
        p: { a: 0, k: [60, 60, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: {
          a: 1,
          k: [
            { t: 0, s: [85, 85, 100], ...ease },
            { t: 45, s: [112, 112, 100], ...ease },
            { t: 90, s: [85, 85, 100] },
          ],
        },
      },
      shapes: [makeStarShape('Center', 30, 11, 4, [0.957, 0.663, 0.722, 1])],
      ip: 0,
      op: 90,
      st: 0,
    },
    {
      ddd: 0,
      ind: 2,
      ty: 4,
      nm: 'LeftStar',
      sr: 1,
      ks: {
        o: { a: 1, k: [{ t: 0, s: [95], ...ease }, { t: 45, s: [35], ...ease }, { t: 90, s: [95] }] },
        r: { a: 1, k: [{ t: 0, s: [0] }, { t: 90, s: [-90] }] },
        p: { a: 0, k: [28, 36, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: {
          a: 1,
          k: [
            { t: 0, s: [100, 100, 100], ...ease },
            { t: 45, s: [60, 60, 100], ...ease },
            { t: 90, s: [100, 100, 100] },
          ],
        },
      },
      shapes: [makeStarShape('Small1', 14, 5, 4, [0.765, 0.694, 0.882, 1])],
      ip: 0,
      op: 90,
      st: 0,
    },
    {
      ddd: 0,
      ind: 3,
      ty: 4,
      nm: 'RightDot',
      sr: 1,
      ks: {
        o: { a: 1, k: [{ t: 0, s: [40], ...ease }, { t: 45, s: [100], ...ease }, { t: 90, s: [40] }] },
        r: { a: 0, k: 0 },
        p: {
          a: 1,
          k: [
            { t: 0, s: [92, 84, 0], ...ease },
            { t: 45, s: [92, 74, 0], ...ease },
            { t: 90, s: [92, 84, 0] },
          ],
        },
        a: { a: 0, k: [0, 0, 0] },
        s: { a: 0, k: [100, 100, 100] },
      },
      shapes: [makeStarShape('Small2', 12, 4.5, 4, [0.62, 0.773, 0.671, 1])],
      ip: 0,
      op: 90,
      st: 0,
    },
    {
      ddd: 0,
      ind: 4,
      ty: 4,
      nm: 'SoftHalo',
      sr: 1,
      ks: {
        o: { a: 1, k: [{ t: 0, s: [24], ...ease }, { t: 45, s: [42], ...ease }, { t: 90, s: [24] }] },
        r: { a: 0, k: 0 },
        p: { a: 0, k: [60, 60, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: {
          a: 1,
          k: [
            { t: 0, s: [92, 92, 100], ...ease },
            { t: 45, s: [115, 115, 100], ...ease },
            { t: 90, s: [92, 92, 100] },
          ],
        },
      },
      shapes: [makeCircleShape('Halo', 76, [0.969, 0.773, 0.624, 1])],
      ip: 0,
      op: 90,
      st: 0,
    },
  ],
};

// 2. Animated Streak Flame (Dashboard & Habit Tracker)
export const flameStreakLottie = {
  v: '5.7.4',
  fr: 30,
  ip: 0,
  op: 60,
  w: 100,
  h: 100,
  nm: 'FlameStreak',
  ddd: 0,
  assets: [],
  layers: [
    {
      ddd: 0,
      ind: 1,
      ty: 4,
      nm: 'InnerGlow',
      sr: 1,
      ks: {
        o: { a: 1, k: [{ t: 0, s: [95], ...ease }, { t: 30, s: [100], ...ease }, { t: 60, s: [95] }] },
        r: { a: 1, k: [{ t: 0, s: [-4], ...ease }, { t: 30, s: [4], ...ease }, { t: 60, s: [-4] }] },
        p: { a: 0, k: [50, 74, 0] },
        a: { a: 0, k: [0, 20, 0] },
        s: {
          a: 1,
          k: [
            { t: 0, s: [96, 92, 100], ...ease },
            { t: 20, s: [104, 112, 100], ...ease },
            { t: 40, s: [94, 105, 100], ...ease },
            { t: 60, s: [96, 92, 100] },
          ],
        },
      },
      shapes: [
        {
          ty: 'gr',
          nm: 'InnerDrop',
          it: [
            {
              ty: 'sh',
              ks: {
                a: 0,
                k: {
                  i: [[-10, 6], [0, -10], [8, 6], [0, 12]],
                  o: [[0, -12], [10, 6], [0, 10], [-8, 6]],
                  v: [[0, -16], [14, 12], [0, 28], [-14, 12]],
                  c: true,
                },
              },
            },
            { ty: 'fl', c: { a: 0, k: [0.98, 0.87, 0.54, 1] }, o: { a: 0, k: 100 } },
            {
              ty: 'tr',
              p: { a: 0, k: [0, 0] },
              a: { a: 0, k: [0, 0] },
              s: { a: 0, k: [100, 100] },
              r: { a: 0, k: 0 },
              o: { a: 0, k: 100 },
            },
          ],
        },
      ],
      ip: 0,
      op: 60,
      st: 0,
    },
    {
      ddd: 0,
      ind: 2,
      ty: 4,
      nm: 'OuterFlame',
      sr: 1,
      ks: {
        o: { a: 0, k: 92 },
        r: { a: 1, k: [{ t: 0, s: [3], ...ease }, { t: 30, s: [-3], ...ease }, { t: 60, s: [3] }] },
        p: { a: 0, k: [50, 74, 0] },
        a: { a: 0, k: [0, 24, 0] },
        s: {
          a: 1,
          k: [
            { t: 0, s: [98, 96, 100], ...ease },
            { t: 25, s: [106, 110, 100], ...ease },
            { t: 45, s: [96, 102, 100], ...ease },
            { t: 60, s: [98, 96, 100] },
          ],
        },
      },
      shapes: [
        {
          ty: 'gr',
          nm: 'OuterDrop',
          it: [
            {
              ty: 'sh',
              ks: {
                a: 0,
                k: {
                  i: [[-18, 12], [0, -18], [16, 10], [0, 16]],
                  o: [[0, -18], [18, 10], [0, 16], [-16, 12]],
                  v: [[0, -34], [26, 8], [0, 34], [-26, 8]],
                  c: true,
                },
              },
            },
            { ty: 'fl', c: { a: 0, k: [0.953, 0.565, 0.455, 1] }, o: { a: 0, k: 100 } },
            {
              ty: 'tr',
              p: { a: 0, k: [0, 0] },
              a: { a: 0, k: [0, 0] },
              s: { a: 0, k: [100, 100] },
              r: { a: 0, k: 0 },
              o: { a: 0, k: 100 },
            },
          ],
        },
      ],
      ip: 0,
      op: 60,
      st: 0,
    },
    {
      ddd: 0,
      ind: 3,
      ty: 4,
      nm: 'GlowHalo',
      sr: 1,
      ks: {
        o: { a: 1, k: [{ t: 0, s: [20], ...ease }, { t: 30, s: [38], ...ease }, { t: 60, s: [20] }] },
        r: { a: 0, k: 0 },
        p: { a: 0, k: [50, 56, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: {
          a: 1,
          k: [
            { t: 0, s: [90, 90, 100], ...ease },
            { t: 30, s: [112, 112, 100], ...ease },
            { t: 60, s: [90, 90, 100] },
          ],
        },
      },
      shapes: [makeCircleShape('Glow', 68, [0.969, 0.773, 0.624, 1])],
      ip: 0,
      op: 60,
      st: 0,
    },
  ],
};

// 3. Zen Breathing Halo (Focus Mode & Yoga)
export const zenBreathLottie = {
  v: '5.7.4',
  fr: 30,
  ip: 0,
  op: 120,
  w: 140,
  h: 140,
  nm: 'ZenBreath',
  ddd: 0,
  assets: [],
  layers: [
    {
      ddd: 0,
      ind: 1,
      ty: 4,
      nm: 'Core',
      sr: 1,
      ks: {
        o: { a: 0, k: 85 },
        r: { a: 0, k: 0 },
        p: { a: 0, k: [70, 70, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: {
          a: 1,
          k: [
            { t: 0, s: [75, 75, 100], ...ease },
            { t: 60, s: [108, 108, 100], ...ease },
            { t: 120, s: [75, 75, 100] },
          ],
        },
      },
      shapes: [makeCircleShape('C1', 50, [0.62, 0.773, 0.671, 1])],
      ip: 0,
      op: 120,
      st: 0,
    },
    {
      ddd: 0,
      ind: 2,
      ty: 4,
      nm: 'RingMid',
      sr: 1,
      ks: {
        o: { a: 1, k: [{ t: 0, s: [50], ...ease }, { t: 60, s: [28], ...ease }, { t: 120, s: [50] }] },
        r: { a: 0, k: 0 },
        p: { a: 0, k: [70, 70, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: {
          a: 1,
          k: [
            { t: 0, s: [68, 68, 100], ...ease },
            { t: 60, s: [115, 115, 100], ...ease },
            { t: 120, s: [68, 68, 100] },
          ],
        },
      },
      shapes: [makeCircleShape('C2', 82, [0.765, 0.694, 0.882, 1])],
      ip: 0,
      op: 120,
      st: 0,
    },
    {
      ddd: 0,
      ind: 3,
      ty: 4,
      nm: 'RingOuter',
      sr: 1,
      ks: {
        o: { a: 1, k: [{ t: 0, s: [32], ...ease }, { t: 60, s: [14], ...ease }, { t: 120, s: [32] }] },
        r: { a: 0, k: 0 },
        p: { a: 0, k: [70, 70, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: {
          a: 1,
          k: [
            { t: 0, s: [60, 60, 100], ...ease },
            { t: 60, s: [122, 122, 100], ...ease },
            { t: 120, s: [60, 60, 100] },
          ],
        },
      },
      shapes: [makeCircleShape('C3', 106, [0.957, 0.663, 0.722, 1])],
      ip: 0,
      op: 120,
      st: 0,
    },
  ],
};

// 4. Achievement Star Burst (Badges, Targets, Session Completion)
export const trophyCelebrateLottie = {
  v: '5.7.4',
  fr: 30,
  ip: 0,
  op: 90,
  w: 120,
  h: 120,
  nm: 'AchievementStar',
  ddd: 0,
  assets: [],
  layers: [
    {
      ddd: 0,
      ind: 1,
      ty: 4,
      nm: 'CenterStar',
      sr: 1,
      ks: {
        o: { a: 0, k: 100 },
        r: { a: 1, k: [{ t: 0, s: [-6], ...ease }, { t: 45, s: [6], ...ease }, { t: 90, s: [-6] }] },
        p: { a: 0, k: [60, 60, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: {
          a: 1,
          k: [
            { t: 0, s: [92, 92, 100], ...ease },
            { t: 45, s: [108, 108, 100], ...ease },
            { t: 90, s: [92, 92, 100] },
          ],
        },
      },
      shapes: [makeStarShape('MedalStar', 32, 15, 5, [0.933, 0.839, 0.541, 1])],
      ip: 0,
      op: 90,
      st: 0,
    },
    {
      ddd: 0,
      ind: 2,
      ty: 4,
      nm: 'OrbitDot1',
      sr: 1,
      ks: {
        o: { a: 1, k: [{ t: 0, s: [30], ...ease }, { t: 45, s: [100], ...ease }, { t: 90, s: [30] }] },
        r: { a: 1, k: [{ t: 0, s: [0] }, { t: 90, s: [360] }] },
        p: { a: 0, k: [60, 60, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: { a: 0, k: [100, 100, 100] },
      },
      shapes: [
        makeCircleShape('D1', 10, [0.957, 0.663, 0.722, 1], [0, -44]),
        makeCircleShape('D2', 9, [0.765, 0.694, 0.882, 1], [44, 0]),
        makeCircleShape('D3', 10, [0.62, 0.773, 0.671, 1], [0, 44]),
        makeCircleShape('D4', 8, [0.969, 0.773, 0.624, 1], [-44, 0]),
      ],
      ip: 0,
      op: 90,
      st: 0,
    },
    {
      ddd: 0,
      ind: 3,
      ty: 4,
      nm: 'Halo',
      sr: 1,
      ks: {
        o: { a: 0, k: 25 },
        r: { a: 0, k: 0 },
        p: { a: 0, k: [60, 60, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: {
          a: 1,
          k: [
            { t: 0, s: [90, 90, 100], ...ease },
            { t: 45, s: [110, 110, 100], ...ease },
            { t: 90, s: [90, 90, 100] },
          ],
        },
      },
      shapes: [makeCircleShape('BackCircle', 74, [0.933, 0.839, 0.541, 1])],
      ip: 0,
      op: 90,
      st: 0,
    },
  ],
};
