/**
 * MODU — Grade 3 core vocabulary (134 words)
 *
 * Reviewed for 3rd-grade comprehension:
 *  - Korean glosses use the simplest everyday word a 9-year-old already knows
 *    (e.g. 크레파스 → 크레용, 팬더 → 판다, 다이브하다 → 물에 뛰어들다).
 *  - Words with two common meanings list the kid-friendly one first.
 *  - No IPA / phonetics on purpose — keeps flashcards low cognitive load.
 *  - Ids (g3-001 …) are stable; only categories and a few glosses changed.
 */
export interface VocabWord {
  id: string;
  english: string;
  korean: string;
  category: string;
}

/** Display order + emoji for the category filter pills. */
export const GRADE3_CATEGORIES: { key: string; emoji: string }[] = [
  { key: "인사와 소개", emoji: "👋" },
  { key: "자주 쓰는 말", emoji: "💬" },
  { key: "학교와 교실", emoji: "🏫" },
  { key: "학용품", emoji: "✏️" },
  { key: "동작", emoji: "🏃" },
  { key: "운동과 취미", emoji: "🎾" },
  { key: "음식", emoji: "🍎" },
  { key: "동물과 자연", emoji: "🐾" },
  { key: "색깔", emoji: "🎨" },
  { key: "숫자", emoji: "🔢" },
  { key: "사물과 악기", emoji: "🎹" },
  { key: "기분과 몸 상태", emoji: "😊" },
  { key: "날씨", emoji: "☀️" },
  { key: "가족과 사람", emoji: "👨‍👩‍👧" },
];

export const grade3Vocab: VocabWord[] = [
  // 인사와 소개
  { id: "g3-001", english: "hello", korean: "안녕하세요", category: "인사와 소개" },
  { id: "g3-002", english: "hi", korean: "안녕", category: "인사와 소개" },
  { id: "g3-003", english: "goodbye", korean: "안녕히 가세요", category: "인사와 소개" },
  { id: "g3-004", english: "bye", korean: "잘 가", category: "인사와 소개" },
  { id: "g3-005", english: "name", korean: "이름", category: "인사와 소개" },
  { id: "g3-007", english: "meet", korean: "만나다", category: "인사와 소개" },
  { id: "g3-008", english: "friend", korean: "친구", category: "인사와 소개" },

  // 자주 쓰는 말
  { id: "g3-006", english: "nice", korean: "좋은, 반가운", category: "자주 쓰는 말" },
  { id: "g3-009", english: "everyone", korean: "모두, 여러분", category: "자주 쓰는 말" },
  { id: "g3-010", english: "welcome", korean: "환영합니다", category: "자주 쓰는 말" },
  { id: "g3-134", english: "very", korean: "아주, 매우", category: "자주 쓰는 말" },

  // 학교와 교실
  { id: "g3-014", english: "school", korean: "학교", category: "학교와 교실" },
  { id: "g3-015", english: "classroom", korean: "교실", category: "학교와 교실" },
  { id: "g3-023", english: "desk", korean: "책상", category: "학교와 교실" },
  { id: "g3-024", english: "chair", korean: "의자", category: "학교와 교실" },
  { id: "g3-029", english: "window", korean: "창문", category: "학교와 교실" },
  { id: "g3-031", english: "door", korean: "문", category: "학교와 교실" },
  { id: "g3-032", english: "clock", korean: "시계", category: "학교와 교실" },

  // 학용품
  { id: "g3-016", english: "book", korean: "책", category: "학용품" },
  { id: "g3-017", english: "notebook", korean: "공책", category: "학용품" },
  { id: "g3-018", english: "pencil", korean: "연필", category: "학용품" },
  { id: "g3-019", english: "pen", korean: "펜", category: "학용품" },
  { id: "g3-020", english: "eraser", korean: "지우개", category: "학용품" },
  { id: "g3-021", english: "ruler", korean: "자", category: "학용품" },
  { id: "g3-022", english: "bag", korean: "가방", category: "학용품" },
  { id: "g3-025", english: "pencil case", korean: "필통", category: "학용품" },
  { id: "g3-026", english: "glue stick", korean: "딱풀", category: "학용품" },
  { id: "g3-027", english: "scissors", korean: "가위", category: "학용품" },
  { id: "g3-028", english: "crayon", korean: "크레용", category: "학용품" },
  { id: "g3-030", english: "tape", korean: "테이프", category: "학용품" },

  // 동작
  { id: "g3-033", english: "sit", korean: "앉다", category: "동작" },
  { id: "g3-034", english: "stand", korean: "서다, 일어서다", category: "동작" },
  { id: "g3-035", english: "open", korean: "열다", category: "동작" },
  { id: "g3-036", english: "close", korean: "닫다", category: "동작" },
  { id: "g3-037", english: "come", korean: "오다", category: "동작" },
  { id: "g3-038", english: "look", korean: "보다", category: "동작" },
  { id: "g3-046", english: "touch", korean: "만지다", category: "동작" },
  { id: "g3-047", english: "eat", korean: "먹다", category: "동작" },
  { id: "g3-048", english: "push", korean: "밀다", category: "동작" },
  { id: "g3-039", english: "run", korean: "달리다", category: "동작" },
  { id: "g3-043", english: "jump", korean: "뛰다, 점프하다", category: "동작" },

  // 운동과 취미
  { id: "g3-040", english: "swim", korean: "수영하다", category: "운동과 취미" },
  { id: "g3-044", english: "dive", korean: "물에 뛰어들다", category: "운동과 취미" },
  { id: "g3-041", english: "dance", korean: "춤추다", category: "운동과 취미" },
  { id: "g3-042", english: "sing", korean: "노래하다", category: "운동과 취미" },
  { id: "g3-045", english: "tennis", korean: "테니스", category: "운동과 취미" },
  { id: "g3-049", english: "skate", korean: "스케이트 타다", category: "운동과 취미" },
  { id: "g3-050", english: "ski", korean: "스키 타다", category: "운동과 취미" },

  // 음식
  { id: "g3-051", english: "pizza", korean: "피자", category: "음식" },
  { id: "g3-052", english: "chicken", korean: "닭고기, 치킨", category: "음식" },
  { id: "g3-053", english: "fish", korean: "생선, 물고기", category: "음식" },
  { id: "g3-054", english: "salad", korean: "샐러드", category: "음식" },
  { id: "g3-055", english: "steak", korean: "스테이크", category: "음식" },
  { id: "g3-056", english: "apple", korean: "사과", category: "음식" },
  { id: "g3-057", english: "banana", korean: "바나나", category: "음식" },
  { id: "g3-058", english: "bread", korean: "빵", category: "음식" },
  { id: "g3-059", english: "milk", korean: "우유", category: "음식" },
  { id: "g3-060", english: "kiwi", korean: "키위", category: "음식" },
  { id: "g3-061", english: "lemon", korean: "레몬", category: "음식" },
  { id: "g3-062", english: "potato", korean: "감자", category: "음식" },
  { id: "g3-063", english: "tomato", korean: "토마토", category: "음식" },
  { id: "g3-064", english: "curry", korean: "카레", category: "음식" },
  { id: "g3-065", english: "juice", korean: "주스", category: "음식" },
  { id: "g3-066", english: "macaron", korean: "마카롱", category: "음식" },
  { id: "g3-067", english: "carrot", korean: "당근", category: "음식" },
  { id: "g3-068", english: "melon", korean: "멜론", category: "음식" },
  { id: "g3-069", english: "cheese", korean: "치즈", category: "음식" },
  { id: "g3-070", english: "ice cream", korean: "아이스크림", category: "음식" },

  // 동물과 자연
  { id: "g3-071", english: "dog", korean: "개, 강아지", category: "동물과 자연" },
  { id: "g3-072", english: "cat", korean: "고양이", category: "동물과 자연" },
  { id: "g3-073", english: "monkey", korean: "원숭이", category: "동물과 자연" },
  { id: "g3-074", english: "rabbit", korean: "토끼", category: "동물과 자연" },
  { id: "g3-075", english: "bear", korean: "곰", category: "동물과 자연" },
  { id: "g3-076", english: "bird", korean: "새", category: "동물과 자연" },
  { id: "g3-077", english: "lion", korean: "사자", category: "동물과 자연" },
  { id: "g3-078", english: "cow", korean: "소", category: "동물과 자연" },
  { id: "g3-079", english: "duck", korean: "오리", category: "동물과 자연" },
  { id: "g3-080", english: "pig", korean: "돼지", category: "동물과 자연" },
  { id: "g3-081", english: "iguana", korean: "이구아나", category: "동물과 자연" },
  { id: "g3-083", english: "kangaroo", korean: "캥거루", category: "동물과 자연" },
  { id: "g3-084", english: "tiger", korean: "호랑이", category: "동물과 자연" },
  { id: "g3-085", english: "zebra", korean: "얼룩말", category: "동물과 자연" },
  { id: "g3-086", english: "elephant", korean: "코끼리", category: "동물과 자연" },
  { id: "g3-087", english: "panda", korean: "판다", category: "동물과 자연" },
  { id: "g3-082", english: "flower", korean: "꽃", category: "동물과 자연" },

  // 색깔
  { id: "g3-088", english: "red", korean: "빨간색", category: "색깔" },
  { id: "g3-089", english: "blue", korean: "파란색", category: "색깔" },
  { id: "g3-090", english: "yellow", korean: "노란색", category: "색깔" },
  { id: "g3-091", english: "green", korean: "초록색", category: "색깔" },
  { id: "g3-092", english: "black", korean: "검은색", category: "색깔" },
  { id: "g3-093", english: "white", korean: "하얀색", category: "색깔" },
  { id: "g3-094", english: "orange", korean: "주황색", category: "색깔" },
  { id: "g3-095", english: "purple", korean: "보라색", category: "색깔" },
  { id: "g3-096", english: "pink", korean: "분홍색", category: "색깔" },

  // 숫자
  { id: "g3-105", english: "one", korean: "하나 (1)", category: "숫자" },
  { id: "g3-106", english: "two", korean: "둘 (2)", category: "숫자" },
  { id: "g3-107", english: "three", korean: "셋 (3)", category: "숫자" },
  { id: "g3-108", english: "four", korean: "넷 (4)", category: "숫자" },
  { id: "g3-109", english: "five", korean: "다섯 (5)", category: "숫자" },
  { id: "g3-110", english: "six", korean: "여섯 (6)", category: "숫자" },
  { id: "g3-111", english: "seven", korean: "일곱 (7)", category: "숫자" },
  { id: "g3-112", english: "eight", korean: "여덟 (8)", category: "숫자" },
  { id: "g3-113", english: "nine", korean: "아홉 (9)", category: "숫자" },
  { id: "g3-114", english: "ten", korean: "열 (10)", category: "숫자" },

  // 사물과 악기
  { id: "g3-097", english: "drone", korean: "드론", category: "사물과 악기" },
  { id: "g3-098", english: "hat", korean: "모자", category: "사물과 악기" },
  { id: "g3-099", english: "umbrella", korean: "우산", category: "사물과 악기" },
  { id: "g3-101", english: "boat", korean: "배, 보트", category: "사물과 악기" },
  { id: "g3-103", english: "robot", korean: "로봇", category: "사물과 악기" },
  { id: "g3-104", english: "doll", korean: "인형", category: "사물과 악기" },
  { id: "g3-100", english: "violin", korean: "바이올린", category: "사물과 악기" },
  { id: "g3-102", english: "piano", korean: "피아노", category: "사물과 악기" },

  // 기분과 몸 상태
  { id: "g3-115", english: "happy", korean: "행복한, 기쁜", category: "기분과 몸 상태" },
  { id: "g3-116", english: "sad", korean: "슬픈", category: "기분과 몸 상태" },
  { id: "g3-117", english: "angry", korean: "화난", category: "기분과 몸 상태" },
  { id: "g3-118", english: "hungry", korean: "배고픈", category: "기분과 몸 상태" },
  { id: "g3-124", english: "thirsty", korean: "목마른", category: "기분과 몸 상태" },
  { id: "g3-125", english: "tired", korean: "피곤한", category: "기분과 몸 상태" },

  // 날씨
  { id: "g3-119", english: "sunny", korean: "맑은, 화창한", category: "날씨" },
  { id: "g3-120", english: "rainy", korean: "비 오는", category: "날씨" },
  { id: "g3-121", english: "snowy", korean: "눈 오는", category: "날씨" },
  { id: "g3-122", english: "windy", korean: "바람 부는", category: "날씨" },
  { id: "g3-123", english: "cloudy", korean: "흐린, 구름 낀", category: "날씨" },

  // 가족과 사람
  { id: "g3-126", english: "family", korean: "가족", category: "가족과 사람" },
  { id: "g3-127", english: "mom", korean: "엄마", category: "가족과 사람" },
  { id: "g3-128", english: "dad", korean: "아빠", category: "가족과 사람" },
  { id: "g3-129", english: "brother", korean: "형, 오빠, 남동생", category: "가족과 사람" },
  { id: "g3-130", english: "sister", korean: "누나, 언니, 여동생", category: "가족과 사람" },
  { id: "g3-131", english: "grandfather", korean: "할아버지", category: "가족과 사람" },
  { id: "g3-132", english: "grandmother", korean: "할머니", category: "가족과 사람" },
  { id: "g3-133", english: "baby", korean: "아기", category: "가족과 사람" },
];

