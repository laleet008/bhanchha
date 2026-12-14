import type { ReactNode } from 'react';
import type { ArtDish } from '@shared/schema/recipe';
import { shade } from './colour';

export interface Palette {
  main: string;
  accent: string;
  dark: string;
  light: string;
}

/* Shared props: plates and bowls use CSS variables so they suit both themes. */
const PLATE = 'var(--art-plate)';
const RIM = 'var(--art-rim)';
const LINE = 'var(--art-line)';

function Plate({ cy = 84, rx = 64, ry = 20 }) {
  return (
    <g>
      <ellipse cx="80" cy={cy + 4} rx={rx} ry={ry} fill={RIM} />
      <ellipse cx="80" cy={cy} rx={rx} ry={ry} fill={PLATE} />
      <ellipse
        cx="80"
        cy={cy}
        rx={rx * 0.72}
        ry={ry * 0.62}
        fill="none"
        stroke={RIM}
        strokeWidth="1.5"
      />
    </g>
  );
}

/** A bowl seen from the side; `fill` draws the food surface. */
function Bowl({ fill, top = 58 }: { fill: string; top?: number }) {
  return (
    <g>
      <path
        d={`M24 ${top} Q26 ${top + 44} 80 ${top + 44} Q134 ${top + 44} 136 ${top} Z`}
        fill={PLATE}
        stroke={RIM}
        strokeWidth="2"
      />
      <ellipse cx="80" cy={top} rx="56" ry="13" fill={RIM} />
      <ellipse cx="80" cy={top + 1} rx="50" ry="10" fill={fill} />
      <path
        d={`M34 ${top + 14} Q38 ${top + 34} 62 ${top + 39}`}
        fill="none"
        stroke="var(--art-shine)"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </g>
  );
}

function Steam({ x = 80, y = 34 }) {
  return (
    <g
      fill="none"
      stroke={LINE}
      strokeWidth="2"
      strokeLinecap="round"
      opacity="0.45"
    >
      {[-14, 0, 14].map((dx) => (
        <path key={dx} d={`M${x + dx} ${y} q-5 -7 0 -12 q5 -5 0 -12`} />
      ))}
    </g>
  );
}

function Leaf({
  x,
  y,
  rotate = 0,
  colour = '#5b8c3a',
}: {
  x: number;
  y: number;
  rotate?: number;
  colour?: string;
}) {
  return (
    <path
      d="M0 0 q4 -5 9 0 q-4 5 -9 0 Z"
      transform={`translate(${x} ${y}) rotate(${rotate})`}
      fill={colour}
    />
  );
}

function Dots({
  points,
  r = 2,
  fill,
}: {
  points: readonly (readonly [number, number])[];
  r?: number;
  fill: string;
}) {
  return (
    <g fill={fill}>
      {points.map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={r} />
      ))}
    </g>
  );
}

function BowlCurry({ main, accent, dark }: Palette) {
  return (
    <g>
      <Steam />
      <Bowl fill={main} />
      <Dots
        points={[
          [62, 58],
          [84, 55],
          [100, 60],
          [74, 62],
        ]}
        r={5}
        fill={accent}
      />
      <Dots
        points={[
          [92, 56],
          [68, 54],
        ]}
        r={2}
        fill={dark}
      />
      <Leaf x={78} y={57} rotate={-20} />
      <Leaf x={96} y={55} rotate={30} />
    </g>
  );
}

function BowlSoup({ main, accent, light }: Palette) {
  return (
    <g>
      <Steam />
      <Bowl fill={light} />
      <ellipse cx="80" cy="59" rx="42" ry="7" fill={main} opacity="0.75" />
      <Dots
        points={[
          [64, 58],
          [90, 60],
          [100, 57],
        ]}
        r={3}
        fill={accent}
      />
      <Leaf x={72} y={57} rotate={15} />
    </g>
  );
}

function BowlNoodles({ main, accent, dark }: Palette) {
  return (
    <g>
      <path
        d="M96 20 L122 62"
        stroke={dark}
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M106 18 L126 60"
        stroke={dark}
        strokeWidth="3"
        strokeLinecap="round"
      />
      <Bowl fill={main} />
      <g fill="none" stroke={accent} strokeWidth="2.5" strokeLinecap="round">
        <path d="M44 58 q8 -6 16 0 t16 0 t16 0 t16 0 t8 0" />
        <path d="M50 62 q8 -6 16 0 t16 0 t16 0 t14 0" />
        <path d="M58 54 q8 -5 16 0 t16 0 t16 0" />
      </g>
      <Leaf x={70} y={55} rotate={-10} />
    </g>
  );
}

function BowlDal({ main, dark }: Palette) {
  return (
    <g>
      <Steam />
      <Bowl fill={main} />
      <Dots
        points={[
          [60, 57],
          [70, 61],
          [86, 56],
          [96, 61],
          [104, 57],
          [78, 58],
        ]}
        r={1.6}
        fill={dark}
      />
      <path
        d="M74 54 q6 4 12 0"
        stroke="#c0392b"
        strokeWidth="2.5"
        fill="none"
        strokeLinecap="round"
      />
      <Leaf x={92} y={55} rotate={25} />
    </g>
  );
}

function RicePlate({ main, accent }: Palette) {
  return (
    <g>
      <Plate />
      <path
        d="M40 84 q2 -26 26 -28 q8 -8 18 -2 q14 -4 18 10 q10 6 6 20 Z"
        fill="#fbf7ee"
        stroke={RIM}
        strokeWidth="1.5"
      />
      <Dots
        points={[
          [58, 70],
          [70, 64],
          [84, 62],
          [92, 72],
          [66, 78],
        ]}
        r={1.2}
        fill={RIM}
      />
      <ellipse
        cx="116"
        cy="82"
        rx="18"
        ry="8"
        fill={main}
        stroke={RIM}
        strokeWidth="2"
      />
      <Dots
        points={[
          [110, 81],
          [120, 83],
        ]}
        r={2.5}
        fill={accent}
      />
    </g>
  );
}

function Thali({ main, accent, light, dark }: Palette) {
  const bowls: readonly [number, number, string][] = [
    [48, 66, main],
    [80, 58, accent],
    [112, 66, light],
    [118, 88, dark],
  ];
  return (
    <g>
      <ellipse cx="80" cy="82" rx="70" ry="30" fill={RIM} />
      <ellipse cx="80" cy="78" rx="70" ry="30" fill={PLATE} />
      {bowls.map(([x, y, fill]) => (
        <g key={`${x}-${y}`}>
          <ellipse cx={x} cy={y + 2} rx="15" ry="7" fill={RIM} />
          <ellipse cx={x} cy={y} rx="13" ry="5.5" fill={fill} />
        </g>
      ))}
      <path
        d="M52 92 q4 -16 22 -14 q14 -6 20 8 q4 8 -4 12 Z"
        fill="#fbf7ee"
        stroke={RIM}
      />
      <circle cx="40" cy="88" r="9" fill="#e8c27a" stroke={RIM} />
    </g>
  );
}

function Dumpling({
  x,
  y,
  fill,
  line,
}: {
  x: number;
  y: number;
  fill: string;
  line: string;
}) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path
        d="M-15 6 Q-15 -14 0 -16 Q15 -14 15 6 Z"
        fill={fill}
        stroke={line}
        strokeWidth="1.5"
      />
      <path
        d="M-6 -12 L-3 -4 M0 -15 L0 -5 M6 -12 L3 -4"
        stroke={line}
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </g>
  );
}

function Dumplings({ main, accent }: Palette) {
  const line = shade('#f3e9d6', -0.35);
  return (
    <g>
      <Steam y={40} />
      <Plate />
      <Dumpling x={56} y={80} fill="#f7efe0" line={line} />
      <Dumpling x={80} y={74} fill="#f7efe0" line={line} />
      <Dumpling x={102} y={82} fill="#f7efe0" line={line} />
      <ellipse cx="128" cy="90" rx="13" ry="6" fill={RIM} />
      <ellipse cx="128" cy="88" rx="11" ry="4.5" fill={main} />
      <circle cx="125" cy="88" r="1.5" fill={accent} />
    </g>
  );
}

function Flatbread({ main, dark }: Palette) {
  return (
    <g>
      <Plate />
      {[0, 1, 2].map((i) => (
        <ellipse
          key={i}
          cx={80 - i * 3}
          cy={80 - i * 6}
          rx="46"
          ry="15"
          fill={shade(main, 0.1 * i)}
          stroke={dark}
          strokeWidth="1"
        />
      ))}
      <Dots
        points={[
          [62, 66],
          [90, 64],
          [100, 70],
          [72, 72],
          [84, 68],
        ]}
        r={2.2}
        fill={dark}
      />
    </g>
  );
}

function Pancake({ main, dark, accent }: Palette) {
  return (
    <g>
      <Plate />
      <path
        d="M20 82 Q80 56 140 74 L132 90 Q80 78 28 94 Z"
        fill={main}
        stroke={dark}
        strokeWidth="1.5"
      />
      <path
        d="M40 84 Q80 70 124 80"
        fill="none"
        stroke={dark}
        strokeWidth="1"
        opacity="0.5"
      />
      <ellipse cx="60" cy="100" rx="10" ry="4" fill={accent} />
      <ellipse cx="84" cy="102" rx="10" ry="4" fill="#f2efe4" stroke={RIM} />
    </g>
  );
}

function Rings({ main, dark }: Palette) {
  return (
    <g>
      <Plate />
      {[
        [58, 78],
        [96, 76],
        [78, 86],
      ].map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <ellipse
            cx={x}
            cy={y}
            rx="20"
            ry="9"
            fill="none"
            stroke={dark}
            strokeWidth="8"
          />
          <ellipse
            cx={x}
            cy={y}
            rx="20"
            ry="9"
            fill="none"
            stroke={main}
            strokeWidth="5.5"
          />
        </g>
      ))}
    </g>
  );
}

function Fritters({ main, dark, accent }: Palette) {
  const blobs: readonly [number, number, number][] = [
    [54, 80, -10],
    [80, 72, 15],
    [104, 80, 0],
    [78, 90, 30],
  ];
  return (
    <g>
      <Plate />
      {blobs.map(([x, y, r]) => (
        <path
          key={`${x}-${y}`}
          d="M-14 0 q-2 -10 8 -11 q6 -6 12 0 q10 2 8 10 q0 9 -12 9 q-14 2 -16 -8 Z"
          transform={`translate(${x} ${y}) rotate(${r})`}
          fill={main}
          stroke={dark}
          strokeWidth="1.5"
        />
      ))}
      <Leaf x={122} y={88} colour={accent} />
    </g>
  );
}

function Skewers({ main, accent, dark }: Palette) {
  return (
    <g>
      <Plate />
      {[0, 14].map((offset) => (
        <g key={offset} transform={`translate(0 ${offset})`}>
          <path
            d="M28 82 L132 62"
            stroke="#b08a5a"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          {[48, 70, 92, 112].map((x, i) => (
            <rect
              key={x}
              x={x - 8}
              y={78 - (x - 28) * 0.19 - 7}
              width="15"
              height="13"
              rx="4"
              fill={i % 2 === 0 ? main : accent}
              stroke={dark}
              strokeWidth="1"
            />
          ))}
        </g>
      ))}
    </g>
  );
}

function SweetBalls({ main, dark, light }: Palette) {
  const balls: readonly [number, number][] = [
    [58, 78],
    [80, 72],
    [102, 78],
    [70, 88],
    [92, 88],
  ];
  return (
    <g>
      <Plate />
      {balls.map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <circle
            cx={x}
            cy={y}
            r="11"
            fill={main}
            stroke={dark}
            strokeWidth="1.2"
          />
          <circle cx={x - 3} cy={y - 4} r="3" fill={light} opacity="0.7" />
        </g>
      ))}
    </g>
  );
}

function Drink({ main, light }: Palette) {
  return (
    <g>
      <Steam x={74} y={32} />
      <ellipse cx="80" cy="104" rx="42" ry="8" fill={RIM} />
      <path
        d="M50 44 L56 100 Q74 106 92 100 L98 44 Z"
        fill={PLATE}
        stroke={RIM}
        strokeWidth="2"
      />
      <path d="M52 56 L56 98 Q74 103 92 98 L96 56 Z" fill={main} />
      <ellipse cx="74" cy="56" rx="22" ry="4" fill={light} />
      <path
        d="M98 56 q16 2 14 18 q-2 12 -16 12"
        fill="none"
        stroke={RIM}
        strokeWidth="4"
      />
    </g>
  );
}

function PickleJar({ main, accent, dark }: Palette) {
  return (
    <g>
      <rect x="54" y="26" width="52" height="12" rx="3" fill={dark} />
      <path
        d="M50 40 Q48 36 56 36 L104 36 Q112 36 110 40 L112 98 Q112 106 102 106 L58 106 Q48 106 48 98 Z"
        fill={PLATE}
        stroke={RIM}
        strokeWidth="2"
        opacity="0.95"
      />
      <path
        d="M52 58 L108 58 L109 98 Q109 102 102 102 L58 102 Q51 102 51 98 Z"
        fill={main}
      />
      <Dots
        points={[
          [62, 70],
          [78, 80],
          [94, 68],
          [70, 92],
          [96, 90],
          [86, 94],
        ]}
        r={4}
        fill={accent}
      />
      <rect
        x="60"
        y="64"
        width="12"
        height="4"
        rx="2"
        fill="var(--art-shine)"
      />
    </g>
  );
}

function Salad({ main, accent, light }: Palette) {
  return (
    <g>
      <Bowl fill={light} top={62} />
      {[
        [56, 58, -30],
        [70, 52, 10],
        [86, 54, -15],
        [100, 58, 35],
        [78, 62, 60],
      ].map(([x, y, r]) => (
        <path
          key={`${x}-${y}`}
          d="M0 0 q8 -12 18 0 q-8 10 -18 0 Z"
          transform={`translate(${x} ${y}) rotate(${r})`}
          fill={main}
        />
      ))}
      <Dots
        points={[
          [66, 60],
          [94, 62],
          [82, 56],
        ]}
        r={4}
        fill={accent}
      />
    </g>
  );
}

function Pizza({ main, accent, dark }: Palette) {
  return (
    <g>
      <ellipse cx="80" cy="80" rx="64" ry="30" fill="#d9a05b" />
      <ellipse cx="80" cy="78" rx="56" ry="25" fill={main} />
      <Dots
        points={[
          [60, 74],
          [84, 68],
          [104, 80],
          [72, 88],
          [96, 92],
          [52, 86],
        ]}
        r={5}
        fill={accent}
      />
      <path
        d="M80 54 L80 102 M26 78 L134 78"
        stroke={dark}
        strokeWidth="1"
        opacity="0.4"
      />
      <Leaf x={88} y={80} rotate={20} />
      <Leaf x={64} y={66} rotate={-30} />
    </g>
  );
}

function Pasta({ main, accent }: Palette) {
  return (
    <g>
      <Plate />
      <g fill="none" stroke={main} strokeWidth="3" strokeLinecap="round">
        <path d="M50 84 q10 -18 30 -12 q20 6 26 -6" />
        <path d="M56 90 q16 -20 34 -8 q14 8 20 -4" />
        <path d="M60 78 q12 -12 26 -4 q12 8 22 0" />
        <path d="M66 92 q12 -8 24 0" />
      </g>
      <Dots
        points={[
          [70, 80],
          [92, 76],
          [84, 88],
        ]}
        r={4}
        fill={accent}
      />
      <Leaf x={100} y={74} rotate={20} />
    </g>
  );
}

function Wrap({ main, accent, dark }: Palette) {
  return (
    <g>
      <Plate />
      {[
        [64, 78, -12],
        [96, 82, 8],
      ].map(([x, y, r]) => (
        <g key={`${x}-${y}`} transform={`translate(${x} ${y}) rotate(${r})`}>
          <rect
            x="-30"
            y="-10"
            width="60"
            height="20"
            rx="10"
            fill={main}
            stroke={dark}
            strokeWidth="1.5"
          />
          <ellipse cx="28" cy="0" rx="5" ry="9" fill={accent} />
        </g>
      ))}
    </g>
  );
}

function DessertCup({ main, accent, light }: Palette) {
  return (
    <g>
      <ellipse cx="80" cy="102" rx="34" ry="7" fill={RIM} />
      <path
        d="M46 52 Q50 100 80 100 Q110 100 114 52 Z"
        fill={PLATE}
        stroke={RIM}
        strokeWidth="2"
      />
      <ellipse cx="80" cy="54" rx="34" ry="8" fill={main} />
      <ellipse cx="80" cy="53" rx="26" ry="5" fill={light} />
      <Dots
        points={[
          [72, 52],
          [84, 50],
          [90, 54],
        ]}
        r={2.5}
        fill={accent}
      />
      <circle cx="80" cy="46" r="5" fill={accent} />
    </g>
  );
}

function Cake({ main, accent, light }: Palette) {
  return (
    <g>
      <Plate cy={92} rx={58} ry={16} />
      <path d="M38 60 L38 88 Q80 100 122 88 L122 60 Z" fill={main} />
      <ellipse cx="80" cy="60" rx="42" ry="12" fill={light} />
      <path
        d="M38 74 Q80 86 122 74"
        stroke={accent}
        strokeWidth="4"
        fill="none"
      />
      <Dots
        points={[
          [66, 58],
          [80, 55],
          [94, 59],
        ]}
        r={3.5}
        fill={accent}
      />
    </g>
  );
}

function StirFry({ main, accent, dark }: Palette) {
  return (
    <g>
      <path
        d="M136 66 L156 58"
        stroke={dark}
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path d="M20 64 Q24 100 80 100 Q136 100 140 64 Z" fill="var(--art-pan)" />
      <ellipse cx="80" cy="64" rx="60" ry="14" fill="var(--art-pan)" />
      <ellipse cx="80" cy="65" rx="52" ry="10" fill={shade(main, -0.25)} />
      {[
        [54, 62, main],
        [70, 66, accent],
        [88, 61, main],
        [104, 65, accent],
        [78, 60, main],
      ].map(([x, y, fill]) => (
        <rect
          key={`${x}-${y}`}
          x={Number(x) - 6}
          y={Number(y) - 4}
          width="12"
          height="7"
          rx="2"
          fill={String(fill)}
        />
      ))}
      <Leaf x={94} y={60} rotate={-20} />
    </g>
  );
}

export const DISHES: Record<ArtDish, (palette: Palette) => ReactNode> = {
  'bowl-curry': BowlCurry,
  'bowl-soup': BowlSoup,
  'bowl-noodles': BowlNoodles,
  'bowl-dal': BowlDal,
  'rice-plate': RicePlate,
  thali: Thali,
  dumplings: Dumplings,
  flatbread: Flatbread,
  pancake: Pancake,
  ring: Rings,
  fritters: Fritters,
  skewers: Skewers,
  'sweet-balls': SweetBalls,
  drink: Drink,
  'pickle-jar': PickleJar,
  salad: Salad,
  pizza: Pizza,
  pasta: Pasta,
  wrap: Wrap,
  'dessert-cup': DessertCup,
  cake: Cake,
  'stir-fry': StirFry,
};
