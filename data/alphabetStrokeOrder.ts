export interface StrokeStep {
  num: number;
  desc: string;
  direction: string;
  badgeX: number;
  badgeY: number;
}

export interface SingleCaseStroke {
  char: string;
  strokesCount: number;
  svgPaths: string[];
  steps: StrokeStep[];
}

export interface LetterPairStrokeData {
  letter: string; // "A".."Z"
  lower: string; // "a".."z"
  upperStroke: SingleCaseStroke;
  lowerStroke: SingleCaseStroke;
  koreanTip: string;
}

/**
 * 4-Line Handwriting Coordinate System (viewBox="0 0 100 100"):
 * - Line 1 (Headline / Top line):      y = 20
 * - Line 2 (Midline / Dashed waist):   y = 45
 * - Line 3 (Baseline / Ground line):   y = 72
 * - Line 4 (Descender / Bottom line):  y = 92
 */
export const ALPHABET_STROKE_ORDER: Record<string, LetterPairStrokeData> = {
  A: {
    letter: "A",
    lower: "a",
    upperStroke: {
      char: "A",
      strokesCount: 3,
      svgPaths: [
        "M 50 20 L 28 72",
        "M 50 20 L 72 72",
        "M 35 52 L 65 52",
      ],
      steps: [
        { num: 1, desc: "왼쪽 아래로 쓱!", direction: "↙", badgeX: 40, badgeY: 16 },
        { num: 2, desc: "오른쪽 아래로 쓱!", direction: "↘", badgeX: 60, badgeY: 16 },
        { num: 3, desc: "가운데 가로줄 긋기", direction: "→", badgeX: 24, badgeY: 52 },
      ],
    },
    lowerStroke: {
      char: "a",
      strokesCount: 2,
      svgPaths: [
        "M 62 50 C 48 40, 30 46, 30 59 C 30 72, 48 75, 62 66",
        "M 62 45 L 62 72",
      ],
      steps: [
        { num: 1, desc: "왼쪽으로 동그라미", direction: "↺", badgeX: 48, badgeY: 38 },
        { num: 2, desc: "위에서 아래로 톡!", direction: "↓", badgeX: 72, badgeY: 42 },
      ],
    },
    koreanTip: "A는 지붕처럼 세우고, a는 동그라미부터 그려요!",
  },
  B: {
    letter: "B",
    lower: "b",
    upperStroke: {
      char: "B",
      strokesCount: 3,
      svgPaths: [
        "M 34 20 L 34 72",
        "M 34 20 C 64 20, 64 45, 34 45",
        "M 34 45 C 66 45, 66 72, 34 72",
      ],
      steps: [
        { num: 1, desc: "위에서 아래로 기둥", direction: "↓", badgeX: 22, badgeY: 20 },
        { num: 2, desc: "위쪽 볼록 반원", direction: "↻", badgeX: 48, badgeY: 16 },
        { num: 3, desc: "아래쪽 볼록 반원", direction: "↻", badgeX: 54, badgeY: 44 },
      ],
    },
    lowerStroke: {
      char: "b",
      strokesCount: 2,
      svgPaths: [
        "M 36 20 L 36 72",
        "M 36 48 C 48 40, 64 45, 64 59 C 64 72, 48 75, 36 68",
      ],
      steps: [
        { num: 1, desc: "위에서 아래로 긴 기둥", direction: "↓", badgeX: 24, badgeY: 20 },
        { num: 2, desc: "오른쪽으로 둥근 배", direction: "↻", badgeX: 52, badgeY: 40 },
      ],
    },
    koreanTip: "b는 기둥(1)을 먼저 내리고 오른쪽 배(2)를 내밀어요!",
  },
  C: {
    letter: "C",
    lower: "c",
    upperStroke: {
      char: "C",
      strokesCount: 1,
      svgPaths: ["M 68 28 C 52 15, 28 24, 28 46 C 28 68, 52 76, 68 64"],
      steps: [
        { num: 1, desc: "왼쪽으로 크게 둥글리기", direction: "↺", badgeX: 72, badgeY: 22 },
      ],
    },
    lowerStroke: {
      char: "c",
      strokesCount: 1,
      svgPaths: ["M 64 51 C 52 42, 34 46, 34 59 C 34 71, 52 75, 64 67"],
      steps: [
        { num: 1, desc: "왼쪽으로 작게 둥글리기", direction: "↺", badgeX: 68, badgeY: 44 },
      ],
    },
    koreanTip: "C와 c는 한 번에 왼쪽으로 둥글게 그려요!",
  },
  D: {
    letter: "D",
    lower: "d",
    upperStroke: {
      char: "D",
      strokesCount: 2,
      svgPaths: [
        "M 34 20 L 34 72",
        "M 34 20 C 74 20, 74 72, 34 72",
      ],
      steps: [
        { num: 1, desc: "위에서 아래로 기둥", direction: "↓", badgeX: 22, badgeY: 20 },
        { num: 2, desc: "오른쪽으로 큰 반원", direction: "↻", badgeX: 48, badgeY: 16 },
      ],
    },
    lowerStroke: {
      char: "d",
      strokesCount: 2,
      svgPaths: [
        "M 62 50 C 48 41, 32 46, 32 59 C 32 72, 48 75, 62 67",
        "M 62 20 L 62 72",
      ],
      steps: [
        { num: 1, desc: "왼쪽으로 동그라미 먼저", direction: "↺", badgeX: 46, badgeY: 39 },
        { num: 2, desc: "위에서 아래로 긴 기둥", direction: "↓", badgeX: 72, badgeY: 20 },
      ],
    },
    koreanTip: "d는 동그라미(1)를 먼저 그리고 긴 기둥(2)을 내려요!",
  },
  E: {
    letter: "E",
    lower: "e",
    upperStroke: {
      char: "E",
      strokesCount: 4,
      svgPaths: [
        "M 34 20 L 34 72",
        "M 34 20 L 68 20",
        "M 34 45 L 62 45",
        "M 34 72 L 68 72",
      ],
      steps: [
        { num: 1, desc: "위에서 아래로 기둥", direction: "↓", badgeX: 22, badgeY: 20 },
        { num: 2, desc: "맨 위 가로줄", direction: "→", badgeX: 50, badgeY: 13 },
        { num: 3, desc: "가운데 가로줄", direction: "→", badgeX: 50, badgeY: 38 },
        { num: 4, desc: "맨 아래 가로줄", direction: "→", badgeX: 50, badgeY: 81 },
      ],
    },
    lowerStroke: {
      char: "e",
      strokesCount: 1,
      svgPaths: [
        "M 34 57 L 64 57 C 64 43, 34 43, 34 58 C 34 73, 54 74, 63 67",
      ],
      steps: [
        { num: 1, desc: "가로로 간 뒤 둥글게 돌리기", direction: "↺", badgeX: 24, badgeY: 57 },
      ],
    },
    koreanTip: "e는 가운데에서 출발해 한 번에 빙글 돌려 써요!",
  },
  F: {
    letter: "F",
    lower: "f",
    upperStroke: {
      char: "F",
      strokesCount: 3,
      svgPaths: [
        "M 36 20 L 36 72",
        "M 36 20 L 68 20",
        "M 36 45 L 62 45",
      ],
      steps: [
        { num: 1, desc: "위에서 아래로 기둥", direction: "↓", badgeX: 24, badgeY: 20 },
        { num: 2, desc: "맨 위 가로줄", direction: "→", badgeX: 52, badgeY: 13 },
        { num: 3, desc: "가운데 가로줄", direction: "→", badgeX: 52, badgeY: 38 },
      ],
    },
    lowerStroke: {
      char: "f",
      strokesCount: 2,
      svgPaths: [
        "M 60 24 C 50 17, 42 22, 42 34 L 42 72",
        "M 30 45 L 56 45",
      ],
      steps: [
        { num: 1, desc: "지팡이 모양으로 내려긋기", direction: "↓", badgeX: 66, badgeY: 20 },
        { num: 2, desc: "가운데 가로줄 긋기", direction: "→", badgeX: 22, badgeY: 45 },
      ],
    },
    koreanTip: "f는 지팡이를 먼저 그리고 가운데 허리선을 그어요!",
  },
  G: {
    letter: "G",
    lower: "g",
    upperStroke: {
      char: "G",
      strokesCount: 2,
      svgPaths: [
        "M 66 28 C 50 15, 26 24, 26 46 C 26 68, 52 76, 68 62 L 68 46",
        "M 50 46 L 68 46",
      ],
      steps: [
        { num: 1, desc: "크게 둥글려 올라오기", direction: "↺", badgeX: 70, badgeY: 20 },
        { num: 2, desc: "오른쪽으로 짧은 가로줄", direction: "→", badgeX: 44, badgeY: 46 },
      ],
    },
    lowerStroke: {
      char: "g",
      strokesCount: 2,
      svgPaths: [
        "M 62 50 C 48 41, 32 46, 32 58 C 32 71, 48 74, 62 66",
        "M 62 45 L 62 82 C 62 93, 42 94, 36 86",
      ],
      steps: [
        { num: 1, desc: "왼쪽으로 동그라미", direction: "↺", badgeX: 46, badgeY: 39 },
        { num: 2, desc: "아래로 내려 갈고리 꼬리", direction: "↓", badgeX: 72, badgeY: 45 },
      ],
    },
    koreanTip: "g의 꼬리는 맨 아래 칸까지 내려가 왼쪽으로 휘어요!",
  },
  H: {
    letter: "H",
    lower: "h",
    upperStroke: {
      char: "H",
      strokesCount: 3,
      svgPaths: [
        "M 32 20 L 32 72",
        "M 68 20 L 68 72",
        "M 32 45 L 68 45",
      ],
      steps: [
        { num: 1, desc: "왼쪽 기둥 내리기", direction: "↓", badgeX: 22, badgeY: 20 },
        { num: 2, desc: "오른쪽 기둥 내리기", direction: "↓", badgeX: 78, badgeY: 20 },
        { num: 3, desc: "가운데 다리 잇기", direction: "→", badgeX: 50, badgeY: 37 },
      ],
    },
    lowerStroke: {
      char: "h",
      strokesCount: 2,
      svgPaths: [
        "M 34 20 L 34 72",
        "M 34 52 C 42 42, 62 42, 62 54 L 62 72",
      ],
      steps: [
        { num: 1, desc: "위에서 아래로 긴 기둥", direction: "↓", badgeX: 24, badgeY: 20 },
        { num: 2, desc: "둥근 언덕 만들어 내리기", direction: "↻", badgeX: 54, badgeY: 39 },
      ],
    },
    koreanTip: "h는 긴 기둥을 세우고 볼록한 언덕을 넘어가요!",
  },
  I: {
    letter: "I",
    lower: "i",
    upperStroke: {
      char: "I",
      strokesCount: 3,
      svgPaths: [
        "M 50 20 L 50 72",
        "M 36 20 L 64 20",
        "M 36 72 L 64 72",
      ],
      steps: [
        { num: 1, desc: "가운데 기둥 내리기", direction: "↓", badgeX: 50, badgeY: 46 },
        { num: 2, desc: "맨 위 가로줄", direction: "→", badgeX: 26, badgeY: 20 },
        { num: 3, desc: "맨 아래 가로줄", direction: "→", badgeX: 26, badgeY: 72 },
      ],
    },
    lowerStroke: {
      char: "i",
      strokesCount: 2,
      svgPaths: [
        "M 50 45 L 50 72",
        "M 50 31 L 50 34",
      ],
      steps: [
        { num: 1, desc: "짧은 기둥 내리기", direction: "↓", badgeX: 38, badgeY: 52 },
        { num: 2, desc: "머리 위에 점 콕!", direction: "•", badgeX: 62, badgeY: 32 },
      ],
    },
    koreanTip: "i는 기둥(1)을 먼저 내리고 점(2)을 마지막에 찍어요!",
  },
  J: {
    letter: "J",
    lower: "j",
    upperStroke: {
      char: "J",
      strokesCount: 2,
      svgPaths: [
        "M 56 20 L 56 58 C 56 74, 34 74, 32 60",
        "M 38 20 L 70 20",
      ],
      steps: [
        { num: 1, desc: "내려와서 왼쪽 갈고리", direction: "↓", badgeX: 66, badgeY: 36 },
        { num: 2, desc: "맨 위 가로 모자", direction: "→", badgeX: 28, badgeY: 20 },
      ],
    },
    lowerStroke: {
      char: "j",
      strokesCount: 2,
      svgPaths: [
        "M 54 45 L 54 80 C 54 93, 36 93, 34 83",
        "M 54 31 L 54 34",
      ],
      steps: [
        { num: 1, desc: "길게 내려 왼쪽 갈고리", direction: "↓", badgeX: 64, badgeY: 55 },
        { num: 2, desc: "머리 위에 점 콕!", direction: "•", badgeX: 64, badgeY: 32 },
      ],
    },
    koreanTip: "j는 맨 아래 칸까지 길게 내려가 왼쪽으로 굴려요!",
  },
  K: {
    letter: "K",
    lower: "k",
    upperStroke: {
      char: "K",
      strokesCount: 3,
      svgPaths: [
        "M 34 20 L 34 72",
        "M 66 20 L 34 48",
        "M 44 40 L 68 72",
      ],
      steps: [
        { num: 1, desc: "왼쪽 기둥 내리기", direction: "↓", badgeX: 22, badgeY: 20 },
        { num: 2, desc: "안쪽으로 쓱 내려긋기", direction: "↙", badgeX: 72, badgeY: 20 },
        { num: 3, desc: "오른쪽 아래로 뻗기", direction: "↘", badgeX: 56, badgeY: 42 },
      ],
    },
    lowerStroke: {
      char: "k",
      strokesCount: 3,
      svgPaths: [
        "M 36 20 L 36 72",
        "M 60 45 L 36 60",
        "M 44 55 L 62 72",
      ],
      steps: [
        { num: 1, desc: "왼쪽 긴 기둥 내리기", direction: "↓", badgeX: 24, badgeY: 20 },
        { num: 2, desc: "작게 안쪽으로 쓱!", direction: "↙", badgeX: 68, badgeY: 44 },
        { num: 3, desc: "작게 아래쪽으로 쓱!", direction: "↘", badgeX: 56, badgeY: 56 },
      ],
    },
    koreanTip: "소문자 k의 날개는 가운데 칸에 작게 그려요!",
  },
  L: {
    letter: "L",
    lower: "l",
    upperStroke: {
      char: "L",
      strokesCount: 2,
      svgPaths: [
        "M 36 20 L 36 72",
        "M 36 72 L 68 72",
      ],
      steps: [
        { num: 1, desc: "위에서 아래로 기둥", direction: "↓", badgeX: 24, badgeY: 20 },
        { num: 2, desc: "오른쪽으로 바닥줄", direction: "→", badgeX: 52, badgeY: 81 },
      ],
    },
    lowerStroke: {
      char: "l",
      strokesCount: 1,
      svgPaths: ["M 50 20 L 50 72"],
      steps: [
        { num: 1, desc: "위에서 아래로 반듯하게!", direction: "↓", badgeX: 38, badgeY: 20 },
      ],
    },
    koreanTip: "L은 아래로 내려 옆으로 꺾고, l은 일자로 쭉 내려요!",
  },
  M: {
    letter: "M",
    lower: "m",
    upperStroke: {
      char: "M",
      strokesCount: 4,
      svgPaths: [
        "M 24 20 L 24 72",
        "M 24 20 L 50 58",
        "M 50 58 L 76 20",
        "M 76 20 L 76 72",
      ],
      steps: [
        { num: 1, desc: "왼쪽 기둥 내리기", direction: "↓", badgeX: 14, badgeY: 20 },
        { num: 2, desc: "가운데로 내려긋기", direction: "↘", badgeX: 36, badgeY: 16 },
        { num: 3, desc: "오른쪽 위로 올려긋기", direction: "↗", badgeX: 50, badgeY: 68 },
        { num: 4, desc: "오른쪽 기둥 내리기", direction: "↓", badgeX: 86, badgeY: 20 },
      ],
    },
    lowerStroke: {
      char: "m",
      strokesCount: 3,
      svgPaths: [
        "M 24 45 L 24 72",
        "M 24 53 C 30 43, 48 43, 48 54 L 48 72",
        "M 48 53 C 54 43, 72 43, 72 54 L 72 72",
      ],
      steps: [
        { num: 1, desc: "짧은 기둥 내리기", direction: "↓", badgeX: 14, badgeY: 45 },
        { num: 2, desc: "첫 번째 둥근 언덕", direction: "↻", badgeX: 38, badgeY: 38 },
        { num: 3, desc: "두 번째 둥근 언덕", direction: "↻", badgeX: 64, badgeY: 38 },
      ],
    },
    koreanTip: "소문자 m은 볼록한 언덕이 2개예요!",
  },
  N: {
    letter: "N",
    lower: "n",
    upperStroke: {
      char: "N",
      strokesCount: 3,
      svgPaths: [
        "M 30 20 L 30 72",
        "M 30 20 L 70 72",
        "M 70 20 L 70 72",
      ],
      steps: [
        { num: 1, desc: "왼쪽 기둥 내리기", direction: "↓", badgeX: 18, badgeY: 20 },
        { num: 2, desc: "미끄럼틀처럼 내려긋기", direction: "↘", badgeX: 44, badgeY: 16 },
        { num: 3, desc: "오른쪽 기둥 내리기", direction: "↓", badgeX: 80, badgeY: 20 },
      ],
    },
    lowerStroke: {
      char: "n",
      strokesCount: 2,
      svgPaths: [
        "M 34 45 L 34 72",
        "M 34 53 C 42 43, 64 43, 64 54 L 64 72",
      ],
      steps: [
        { num: 1, desc: "짧은 기둥 내리기", direction: "↓", badgeX: 22, badgeY: 45 },
        { num: 2, desc: "둥근 언덕 하나!", direction: "↻", badgeX: 52, badgeY: 38 },
      ],
    },
    koreanTip: "n은 언덕이 1개, m은 언덕이 2개예요!",
  },
  O: {
    letter: "O",
    lower: "o",
    upperStroke: {
      char: "O",
      strokesCount: 1,
      svgPaths: [
        "M 50 20 C 76 20, 76 72, 50 72 C 24 72, 24 20, 50 20",
      ],
      steps: [
        { num: 1, desc: "시계 방향으로 큰 동그라미", direction: "↻", badgeX: 50, badgeY: 12 },
      ],
    },
    lowerStroke: {
      char: "o",
      strokesCount: 1,
      svgPaths: [
        "M 50 45 C 70 45, 70 72, 50 72 C 30 72, 30 45, 50 45",
      ],
      steps: [
        { num: 1, desc: "시계 방향으로 작은 동그라미", direction: "↻", badgeX: 50, badgeY: 37 },
      ],
    },
    koreanTip: "그림을 눌러 동그라미가 돌아가는 방향(↻)을 확인해 보세요!",
  },
  P: {
    letter: "P",
    lower: "p",
    upperStroke: {
      char: "P",
      strokesCount: 2,
      svgPaths: [
        "M 34 20 L 34 72",
        "M 34 20 C 68 20, 68 48, 34 48",
      ],
      steps: [
        { num: 1, desc: "위에서 아래로 기둥", direction: "↓", badgeX: 22, badgeY: 20 },
        { num: 2, desc: "오른쪽으로 둥근 머리", direction: "↻", badgeX: 48, badgeY: 16 },
      ],
    },
    lowerStroke: {
      char: "p",
      strokesCount: 2,
      svgPaths: [
        "M 36 45 L 36 92",
        "M 36 50 C 48 42, 66 45, 66 58 C 66 71, 48 74, 36 67",
      ],
      steps: [
        { num: 1, desc: "맨 아래 칸까지 긴 기둥", direction: "↓", badgeX: 24, badgeY: 45 },
        { num: 2, desc: "오른쪽으로 볼록하게!", direction: "↻", badgeX: 54, badgeY: 40 },
      ],
    },
    koreanTip: "소문자 p의 기둥은 맨 아래 줄까지 내려가요!",
  },
  Q: {
    letter: "Q",
    lower: "q",
    upperStroke: {
      char: "Q",
      strokesCount: 2,
      svgPaths: [
        "M 50 20 C 24 20, 24 72, 50 72 C 76 72, 76 20, 50 20",
        "M 52 56 L 72 74",
      ],
      steps: [
        { num: 1, desc: "크게 동그라미 그리기", direction: "↺", badgeX: 50, badgeY: 12 },
        { num: 2, desc: "오른쪽 아래로 짧은 꼬리", direction: "↘", badgeX: 76, badgeY: 76 },
      ],
    },
    lowerStroke: {
      char: "q",
      strokesCount: 2,
      svgPaths: [
        "M 62 50 C 48 41, 32 46, 32 58 C 32 71, 48 74, 62 66",
        "M 62 45 L 62 92 L 72 82",
      ],
      steps: [
        { num: 1, desc: "왼쪽으로 동그라미", direction: "↺", badgeX: 46, badgeY: 39 },
        { num: 2, desc: "아래로 내려 살짝 꺾기", direction: "↓", badgeX: 72, badgeY: 45 },
      ],
    },
    koreanTip: "Q는 동그라미에 귀여운 꼬리를 톡 달아줘요!",
  },
  R: {
    letter: "R",
    lower: "r",
    upperStroke: {
      char: "R",
      strokesCount: 3,
      svgPaths: [
        "M 34 20 L 34 72",
        "M 34 20 C 66 20, 66 46, 34 46",
        "M 46 46 L 68 72",
      ],
      steps: [
        { num: 1, desc: "위에서 아래로 기둥", direction: "↓", badgeX: 22, badgeY: 20 },
        { num: 2, desc: "오른쪽으로 둥근 머리", direction: "↻", badgeX: 48, badgeY: 16 },
        { num: 3, desc: "오른쪽 아래로 다리 뻗기", direction: "↘", badgeX: 58, badgeY: 52 },
      ],
    },
    lowerStroke: {
      char: "r",
      strokesCount: 2,
      svgPaths: [
        "M 38 45 L 38 72",
        "M 38 54 C 46 43, 58 44, 62 50",
      ],
      steps: [
        { num: 1, desc: "짧은 기둥 내리기", direction: "↓", badgeX: 26, badgeY: 45 },
        { num: 2, desc: "위로 올라와 새싹처럼 꺾기", direction: "↗", badgeX: 54, badgeY: 39 },
      ],
    },
    koreanTip: "r은 기둥을 내린 뒤 새싹처럼 살짝 휘어줘요!",
  },
  S: {
    letter: "S",
    lower: "s",
    upperStroke: {
      char: "S",
      strokesCount: 1,
      svgPaths: [
        "M 64 28 C 52 16, 32 20, 34 34 C 36 48, 66 44, 66 60 C 66 74, 42 75, 32 64",
      ],
      steps: [
        { num: 1, desc: "구불구불 S자 한 번에!", direction: "↺", badgeX: 68, badgeY: 20 },
      ],
    },
    lowerStroke: {
      char: "s",
      strokesCount: 1,
      svgPaths: [
        "M 60 50 C 50 43, 36 45, 38 53 C 40 60, 62 58, 62 66 C 62 73, 44 74, 36 68",
      ],
      steps: [
        { num: 1, desc: "작은 S자 한 번에!", direction: "↺", badgeX: 64, badgeY: 43 },
      ],
    },
    koreanTip: "S와 s는 뱀처럼 부드럽게 한 번에 이어 써요!",
  },
  T: {
    letter: "T",
    lower: "t",
    upperStroke: {
      char: "T",
      strokesCount: 2,
      svgPaths: [
        "M 50 20 L 50 72",
        "M 26 20 L 74 20",
      ],
      steps: [
        { num: 1, desc: "가운데 기둥 내리기", direction: "↓", badgeX: 40, badgeY: 36 },
        { num: 2, desc: "맨 위 가로 지붕", direction: "→", badgeX: 22, badgeY: 14 },
      ],
    },
    lowerStroke: {
      char: "t",
      strokesCount: 2,
      svgPaths: [
        "M 48 24 L 48 72",
        "M 34 45 L 62 45",
      ],
      steps: [
        { num: 1, desc: "위에서 아래로 기둥", direction: "↓", badgeX: 38, badgeY: 22 },
        { num: 2, desc: "점선 위에 짧은 가로줄", direction: "→", badgeX: 26, badgeY: 45 },
      ],
    },
    koreanTip: "T는 맨 위에, t는 가운데 점선에 가로줄을 그어요!",
  },
  U: {
    letter: "U",
    lower: "u",
    upperStroke: {
      char: "U",
      strokesCount: 1,
      svgPaths: [
        "M 30 20 L 30 54 C 30 76, 70 76, 70 54 L 70 20",
      ],
      steps: [
        { num: 1, desc: "둥근 컵 모양으로 올라가기", direction: "∪", badgeX: 20, badgeY: 20 },
      ],
    },
    lowerStroke: {
      char: "u",
      strokesCount: 2,
      svgPaths: [
        "M 34 45 L 34 62 C 34 74, 62 74, 62 60",
        "M 62 45 L 62 72",
      ],
      steps: [
        { num: 1, desc: "작게 둥글려 올라가기", direction: "∪", badgeX: 24, badgeY: 45 },
        { num: 2, desc: "오른쪽 기둥 내리기", direction: "↓", badgeX: 72, badgeY: 45 },
      ],
    },
    koreanTip: "u는 둥근 컵(1)을 그리고 오른쪽 기둥(2)을 내려요!",
  },
  V: {
    letter: "V",
    lower: "v",
    upperStroke: {
      char: "V",
      strokesCount: 2,
      svgPaths: [
        "M 28 20 L 50 72",
        "M 50 72 L 72 20",
      ],
      steps: [
        { num: 1, desc: "가운데 아래로 쓱!", direction: "↘", badgeX: 20, badgeY: 20 },
        { num: 2, desc: "오른쪽 위로 쓱!", direction: "↗", badgeX: 60, badgeY: 68 },
      ],
    },
    lowerStroke: {
      char: "v",
      strokesCount: 2,
      svgPaths: [
        "M 32 45 L 50 72",
        "M 50 72 L 68 45",
      ],
      steps: [
        { num: 1, desc: "가운데 아래로 작게 쓱!", direction: "↘", badgeX: 22, badgeY: 45 },
        { num: 2, desc: "오른쪽 위로 작게 쓱!", direction: "↗", badgeX: 60, badgeY: 68 },
      ],
    },
    koreanTip: "V와 v는 아래 꼭짓점을 뾰족하게 꺾어 써요!",
  },
  W: {
    letter: "W",
    lower: "w",
    upperStroke: {
      char: "W",
      strokesCount: 4,
      svgPaths: [
        "M 20 20 L 35 72",
        "M 35 72 L 50 34",
        "M 50 34 L 65 72",
        "M 65 72 L 80 20",
      ],
      steps: [
        { num: 1, desc: "아래로 내려긋기", direction: "↘", badgeX: 14, badgeY: 20 },
        { num: 2, desc: "가운데로 올려긋기", direction: "↗", badgeX: 35, badgeY: 82 },
        { num: 3, desc: "다시 아래로 내려긋기", direction: "↘", badgeX: 50, badgeY: 25 },
        { num: 4, desc: "오른쪽 위로 올려긋기", direction: "↗", badgeX: 65, badgeY: 82 },
      ],
    },
    lowerStroke: {
      char: "w",
      strokesCount: 4,
      svgPaths: [
        "M 24 45 L 37 72",
        "M 37 72 L 50 50",
        "M 50 50 L 63 72",
        "M 63 72 L 76 45",
      ],
      steps: [
        { num: 1, desc: "아래로 내려긋기", direction: "↘", badgeX: 16, badgeY: 45 },
        { num: 2, desc: "가운데로 올려긋기", direction: "↗", badgeX: 37, badgeY: 82 },
        { num: 3, desc: "다시 아래로 내려긋기", direction: "↘", badgeX: 50, badgeY: 40 },
        { num: 4, desc: "오른쪽 위로 올려긋기", direction: "↗", badgeX: 63, badgeY: 82 },
      ],
    },
    koreanTip: "V 두 개가 손을 잡은 것처럼 내려갔다 올라가요!",
  },
  X: {
    letter: "X",
    lower: "x",
    upperStroke: {
      char: "X",
      strokesCount: 2,
      svgPaths: [
        "M 28 20 L 72 72",
        "M 72 20 L 28 72",
      ],
      steps: [
        { num: 1, desc: "오른쪽 아래로 쓱!", direction: "↘", badgeX: 20, badgeY: 20 },
        { num: 2, desc: "왼쪽 아래로 겹쳐 쓱!", direction: "↙", badgeX: 80, badgeY: 20 },
      ],
    },
    lowerStroke: {
      char: "x",
      strokesCount: 2,
      svgPaths: [
        "M 34 45 L 66 72",
        "M 66 45 L 34 72",
      ],
      steps: [
        { num: 1, desc: "오른쪽 아래로 작게 쓱!", direction: "↘", badgeX: 24, badgeY: 45 },
        { num: 2, desc: "왼쪽 아래로 작게 쓱!", direction: "↙", badgeX: 76, badgeY: 45 },
      ],
    },
    koreanTip: "두 선이 한가운데에서 만나도록 X자를 그려요!",
  },
  Y: {
    letter: "Y",
    lower: "y",
    upperStroke: {
      char: "Y",
      strokesCount: 3,
      svgPaths: [
        "M 28 20 L 50 46",
        "M 72 20 L 50 46",
        "M 50 46 L 50 72",
      ],
      steps: [
        { num: 1, desc: "가운데로 내려긋기", direction: "↘", badgeX: 20, badgeY: 20 },
        { num: 2, desc: "반대쪽에서 만나기", direction: "↙", badgeX: 80, badgeY: 20 },
        { num: 3, desc: "가운데 기둥 내리기", direction: "↓", badgeX: 60, badgeY: 56 },
      ],
    },
    lowerStroke: {
      char: "y",
      strokesCount: 2,
      svgPaths: [
        "M 32 45 L 50 72",
        "M 68 45 L 38 92",
      ],
      steps: [
        { num: 1, desc: "오른쪽 아래로 짧게 쓱!", direction: "↘", badgeX: 22, badgeY: 45 },
        { num: 2, desc: "맨 아래까지 길게 쓱!", direction: "↙", badgeX: 78, badgeY: 45 },
      ],
    },
    koreanTip: "소문자 y의 2번 선은 맨 아래 줄까지 길게 내려요!",
  },
  Z: {
    letter: "Z",
    lower: "z",
    upperStroke: {
      char: "Z",
      strokesCount: 3,
      svgPaths: [
        "M 28 20 L 72 20",
        "M 72 20 L 28 72",
        "M 28 72 L 72 72",
      ],
      steps: [
        { num: 1, desc: "위쪽 가로줄 긋기", direction: "→", badgeX: 20, badgeY: 20 },
        { num: 2, desc: "왼쪽 아래로 미끄럼틀!", direction: "↙", badgeX: 78, badgeY: 28 },
        { num: 3, desc: "아래쪽 가로줄 긋기", direction: "→", badgeX: 20, badgeY: 72 },
      ],
    },
    lowerStroke: {
      char: "z",
      strokesCount: 3,
      svgPaths: [
        "M 34 45 L 66 45",
        "M 66 45 L 34 72",
        "M 34 72 L 66 72",
      ],
      steps: [
        { num: 1, desc: "위쪽 가로줄 긋기", direction: "→", badgeX: 24, badgeY: 45 },
        { num: 2, desc: "왼쪽 아래로 미끄럼틀!", direction: "↙", badgeX: 74, badgeY: 52 },
        { num: 3, desc: "아래쪽 가로줄 긋기", direction: "→", badgeX: 24, badgeY: 72 },
      ],
    },
    koreanTip: "Z는 가로(→) · 미끄럼틀(↙) · 가로(→) 순서로 써요!",
  },
};
