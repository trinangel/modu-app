import { Grade } from "@/lib/types";

export type LanguageScalingTier = "ko-heavy" | "bilingual" | "en-heavy";

/**
 * Maps the selected elementary school grade (3–6) to its language immersion tier:
 * - Grade 3: "ko-heavy" — Welcoming, low-stress Korean-first instructions & menus
 * - Grade 4 & 5: "bilingual" — Balanced mix of English & Korean UI labels and prompts
 * - Grade 6: "en-heavy" — Immersive, English-heavy navigation, instructions, and game prompts
 */
export function getLanguageTier(grade: Grade): LanguageScalingTier {
  if (grade === 3) return "ko-heavy";
  if (grade === 4 || grade === 5) return "bilingual";
  return "en-heavy";
}

/**
 * Helper to pick a string based on the active grade's language tier.
 */
export function tGrade(
  grade: Grade,
  koHeavy: string,
  bilingual: string,
  enHeavy: string
): string {
  const tier = getLanguageTier(grade);
  if (tier === "ko-heavy") return koHeavy;
  if (tier === "bilingual") return bilingual;
  return enHeavy;
}

export interface GradeUiCopy {
  tier: LanguageScalingTier;
  modeBadge: string;
  nav: {
    home: string;
    phonics: string;
    vocabulary: string;
    sentences: string;
    game: string;
    myWordbook: string;
    voiceFemale: string;
    voiceMale: string;
    gradeLabel: string;
    gradeButton: (g: Grade) => string;
  };
  hero: {
    mainTitle: string;
    subTagline: string;
    gradeSubtitle: string;
    voiceBadge: (gender: "female" | "male") => string;
    courseSectionTitle: string;
  };
  modules: {
    phonics: {
      title: string;
      subtitle: string;
      desc: string;
      tag: string;
      cta: string;
    };
    vocabulary: {
      title: string;
      subtitle: string;
      desc: string;
      tag: string;
      cta: string;
    };
    sentences: {
      title: string;
      subtitle: string;
      desc: string;
      tag: string;
      cta: string;
    };
    game: {
      title: string;
      subtitle: string;
      desc: string;
      tag: string;
      cta: string;
    };
  };
  printables: {
    title: string;
    desc: string;
    btn: string;
  };
  vocabPage: {
    headerTitle: (g: Grade | "all") => string;
    headerSub: string;
    myWordbookBtn: (colCount: number, wordCount: number) => string;
    searchPlaceholder: string;
    categoryHeading: string;
    allCategoryLabel: string;
    totalWordsBadge: (count: number) => string;
    starGuideText: string;
    flipFrontBtn: string;
    flipAllBtn: string;
    gridBtn: string;
    focusBtn: string;
    tapToFlipHint: string;
  };
  phonicsPage: {
    headerTitle: string;
    headerSub: string;
    tabFlashcards: string;
    tabStroke: string;
    filterAll: string;
    filterVowels: string;
    filterConsonants: string;
    flipFrontBtn: string;
    flipAllBtn: string;
  };
  sentencesPage: {
    headerTitle: (g: Grade) => string;
    headerSub: string;
    examplesCount: (count: number) => string;
  };
  gamePage: {
    bannerTitle: string;
    bannerSub: string;
    startBtn: (count: number) => string;
    step1Title: string;
    step2Title: string;
    currentDeckBadge: (label: string, count: number) => string;
    modes: {
      pairsTitle: string;
      pairsDesc: string;
      quizTitle: string;
      quizDesc: string;
      mazeTitle: string;
      mazeDesc: string;
      snakeTitle: string;
      snakeDesc: string;
      soundpopTitle: string;
      soundpopDesc: string;
    };
    customDecksHeading: string;
    createDeckLink: string;
    curriculumDecksHeading: (g: Grade) => string;
    allGradeDeckLabel: (g: Grade) => string;
    backToDecksBtn: string;
    quickTabs: {
      pairs: string;
      quiz: string;
      maze: string;
      snake: string;
      soundpop: string;
    };
    pairsPromptDefault: string;
    leftColHeader: string;
    leftColAudioHint: string;
    rightColHeader: string;
    completedCount: (done: number, total: number) => string;
    summaryTitle: string;
    summarySub: (count: number) => string;
    playAgainBtn: string;
    chooseAnotherDeckBtn: string;
    homeBtn: string;
  };
}

export function getGradeUiCopy(grade: Grade): GradeUiCopy {
  const tier = getLanguageTier(grade);

  if (tier === "ko-heavy") {
    return {
      tier,
      modeBadge: "🇰🇷 3학년 친절한 한국어 안내",
      nav: {
        home: "홈",
        phonics: "파닉스",
        vocabulary: "단어",
        sentences: "문장 패턴",
        game: "게임",
        myWordbook: "내 단어장",
        voiceFemale: "여성",
        voiceMale: "남성",
        gradeLabel: "학년 선택:",
        gradeButton: (g) => `${g}학년`,
      },
      hero: {
        mainTitle: "어떤 교과서든 모두 모였다! 재미있는 영단어 어드벤처",
        subTagline: "Play Together, Learn Together, MODU",
        gradeSubtitle:
          "3학년 친구들 반가워요! 처음 만나는 알파벳과 교과서 첫 단어를 신나게 배워봐요!",
        voiceBadge: (gender) =>
          `음성 가이드: ${gender === "female" ? "👩 여성 선생님" : "👨 남성 선생님"}`,
        courseSectionTitle: "3학년 핵심 영어 학습 코스",
      },
      modules: {
        phonics: {
          title: "파닉스 & 알파벳",
          subtitle: "Phonics & ABC",
          desc: "A부터 Z까지 26개 알파벳 소리와 쓰는 순서를 친절한 목소리로 배워요.",
          tag: "26 알파벳 3D 카드",
          cta: "학습 시작하기",
        },
        vocabulary: {
          title: "교과서 핵심 단어장",
          subtitle: "Word Cards",
          desc: "3학년 영어 교과서에 나오는 필수 단어들을 귀여운 그림 카드로 익혀요.",
          tag: "교과서 단어 & 별표 복습",
          cta: "단어 보러 가기",
        },
        sentences: {
          title: "문장 패턴",
          subtitle: "Sentences",
          desc: "교과서에 나오는 핵심 문장 패턴과 짧은 생활 예문을 원어민 발음으로 익혀요.",
          tag: "교과서 문장 패턴",
          cta: "문장 보러 가기",
        },
        game: {
          title: "단어 오락실",
          subtitle: "Word Games",
          desc: "짝맞추기, 퀴즈쇼, 미로 탈출, 단어 뱀, 사운드 팝으로 재미있게 복습해요!",
          tag: "5가지 미니게임",
          cta: "게임하러 가기",
        },
      },
      printables: {
        title: "선생님 & 학부모님을 위한 맞춤 학습지 출력 (Printables)",
        desc: "클릭 한 번으로 2022 개정 초등 필수 단어 쓰기 연습장, 단어 카드 시험지, 퀴즈 워크시트를 A4 PDF로 인쇄할 수 있습니다.",
        btn: "출력 기능 준비 중 🖨️",
      },
      vocabPage: {
        headerTitle: (g) =>
          g === "all" ? "전체 학년 필수 영단어" : `${g}학년 교과서 필수 영단어`,
        headerSub: "궁금한 주제를 고르고 단어 카드를 톡! 눌러서 뒤집어 보세요.",
        myWordbookBtn: (colCount, wordCount) =>
          `나만의 단어장 (${colCount}개 폴더 · ${wordCount}단어)`,
        searchPlaceholder: "단어(apple, cat...) 또는 한국어 뜻(사과, 고양이...)을 찾아보세요",
        categoryHeading: "주제별 단어 모아보기:",
        allCategoryLabel: "전체 보기",
        totalWordsBadge: (count) => `총 ${count}단어`,
        starGuideText: "카드의 ⭐별표를 누르면 나만의 단어장에 쏙 저장돼요!",
        flipFrontBtn: "앞면(영어) 보기",
        flipAllBtn: "전체 카드 뒤집기",
        gridBtn: "여러 장 보기",
        focusBtn: "한 장씩 집중 학습",
        tapToFlipHint: "카드를 누르면 3D로 휙 뒤집혀요!",
      },
      phonicsPage: {
        headerTitle: "파닉스 & 알파벳 첫걸음",
        headerSub: "A부터 Z까지 알파벳 소리를 듣고 예쁘게 쓰는 순서를 따라 해봐요!",
        tabFlashcards: "알파벳 & 파닉스 카드",
        tabStroke: "대·소문자 쓰는 순서 (A~Z)",
        filterAll: "전체 (26)",
        filterVowels: "모음 (5)",
        filterConsonants: "자음 (21)",
        flipFrontBtn: "앞면(알파벳) 보기",
        flipAllBtn: "전체 카드 뒤집기",
      },
      sentencesPage: {
        headerTitle: (g) => `${g}학년 교과서 핵심 문장 패턴`,
        headerSub: "교과서 필수 문장 구조를 살펴보고 원어민 발음을 들어보세요!",
        examplesCount: (count) => `예문 ${count}개`,
      },
      gamePage: {
        bannerTitle: "신나는 단어 짝꿍 미니게임 🎮",
        bannerSub: "하고 싶은 게임과 단어장을 골라 재미있게 놀면서 단어를 외워봐요!",
        startBtn: (count) => `게임 시작하기 (${count}단어)`,
        step1Title: "어떤 단어장으로 연습할까요?",
        step2Title: "어떤 게임을 해볼까요?",
        currentDeckBadge: (label, count) => `현재 선택: ${label} (${count}단어)`,
        modes: {
          pairsTitle: "짝꿍 카드 연결하기",
          pairsDesc: "왼쪽 영어 단어와 오른쪽 한국어 뜻 짝을 맞춰요",
          quizTitle: "4지선다 퀴즈쇼",
          quizDesc: "시간 안에 정답을 고르고 연속 정답에 도전해요",
          mazeTitle: "학교 복도 미로 탈출",
          mazeDesc: "움직이는 장애물을 피해 정답 단어 타일을 찾아요",
          snakeTitle: "단어 뱀 게임",
          snakeDesc: "귀여운 애벌레로 정답 영어 단어를 먹고 길어져요",
          soundpopTitle: "사운드 팝 파닉스",
          soundpopDesc: "단어 소리를 듣고 빠진 파닉스 소리를 맞춰요",
        },
        customDecksHeading: "나만의 단어장으로 게임하기",
        createDeckLink: "+ 단어장 만들기 / 단어 추가",
        curriculumDecksHeading: (g) => `교과서 필수 단어장으로 게임하기 (${g}학년)`,
        allGradeDeckLabel: (g) => `${g}학년 전체 단어`,
        backToDecksBtn: "단어장 다시 고르기",
        quickTabs: {
          pairs: "🔗 짝맞추기",
          quiz: "🎯 4지선다",
          maze: "🐥 미로",
          snake: "🐛 단어뱀",
          soundpop: "🫧 사운드팝",
        },
        pairsPromptDefault: "영어 카드를 한국어 뜻 위에 끌어다 놓아보세요! (반대로도 가능해요 ✋)",
        leftColHeader: "🇺🇸 영어 단어",
        leftColAudioHint: "카드를 끌어서 맞춰요 · 🔊 듣기",
        rightColHeader: "🇰🇷 한국어 뜻",
        completedCount: (done, total) => `${done} / ${total} 완료 ⭐`,
        summaryTitle: "참 잘했어요! 모든 문제를 클리어했어요! 🌟",
        summarySub: (count) =>
          `이번 라운드에서 배운 ${count}개의 단어를 눌러 한 번씩 읽어볼까요?`,
        playAgainBtn: "한 판 더 하기",
        chooseAnotherDeckBtn: "다른 단어장 고르기",
        homeBtn: "홈 화면으로",
      },
    };
  }

  if (tier === "bilingual") {
    return {
      tier,
      modeBadge: `🇰🇷🇺🇸 ${grade}학년 한·영 밸런스 (Bilingual UI)`,
      nav: {
        home: "Home 홈",
        phonics: "Phonics 파닉스",
        vocabulary: "Vocab 단어",
        sentences: "Sentences 문장",
        game: "Games 게임",
        myWordbook: "My Words 내 단어장",
        voiceFemale: "Female 여성",
        voiceMale: "Male 남성",
        gradeLabel: "Grade 학년:",
        gradeButton: (g) => `Grade ${g} (${g}학년)`,
      },
      hero: {
        mainTitle: "어떤 교과서든 모두 모였다! 재미있는 영단어 어드벤처",
        subTagline: "Play Together, Learn Together, MODU",
        gradeSubtitle:
          grade === 4
            ? "Grade 4 English! 재미있게 일상 영어 단어와 문장을 배워봐요!"
            : "Grade 5 English! 더 많은 단어와 문장을 자신 있게 익혀봐요!",
        voiceBadge: (gender) =>
          `Voice 음성: ${gender === "female" ? "👩 Female 여성" : "👨 Male 남성"}`,
        courseSectionTitle: `Grade ${grade} Courses · ${grade}학년 학습 코스`,
      },
      modules: {
        phonics: {
          title: grade >= 5 ? "Phonics" : "Phonics & Alphabet",
          subtitle: grade >= 5 ? "파닉스 읽기 규칙" : "파닉스 & 알파벳",
          desc:
            grade >= 5
              ? "Read longer words and silent letters! 긴 단어 끊어 읽기와 묵음을 배워요."
              : "Learn letter sounds and how to write! 알파벳 소리와 쓰기를 익혀요.",
          tag: grade >= 5 ? "Phonics · 파닉스" : "26 Cards · 알파벳 카드",
          cta: "Start · 시작하기",
        },
        vocabulary: {
          title: grade >= 5 ? "Word Bank" : "Word Cards",
          subtitle: "교과서 핵심 단어",
          desc:
            grade >= 5
              ? "Learn school words by topic with flashcards! 주제별 교과서 단어를 배워요."
              : "Learn new words with fun flashcards! 재미있는 카드로 단어를 배워요.",
          tag: "Words · 단어 카드",
          cta: "Study · 단어 보기",
        },
        sentences: {
          title: "Sentence Patterns",
          subtitle: "문장 패턴",
          desc:
            grade >= 5
              ? "Listen and repeat everyday sentences! 실생활 핵심 문장을 듣고 따라 해요."
              : "Listen and say easy English sentences! 쉬운 영어 문장을 듣고 따라 해요.",
          tag: "Sentences · 문장",
          cta: "Practice · 문장 연습",
        },
        game: {
          title: "Mini-Games",
          subtitle: "단어 오락실",
          desc: "Play Match, Quiz, Maze, Snake & Sound Pop! 5가지 게임으로 재미있게 복습해요!",
          tag: "5 Games · 미니게임",
          cta: "Play! · 게임 시작",
        },
      },
      printables: {
        title: "Printable Worksheets · 맞춤형 학습지 출력",
        desc: "Download A4 PDF writing sheets, flashcards, and quizzes for classroom or home review.",
        btn: "Coming Soon · 준비 중 🖨️",
      },
      vocabPage: {
        headerTitle: (g) =>
          g === "all"
            ? "All Grades Vocabulary · 전체 학년 영단어"
            : `Grade ${g} Vocabulary · ${g}학년 필수 영단어`,
        headerSub: "Choose a topic and tap any card to flip! 주제를 골라 카드를 뒤집어 보세요.",
        myWordbookBtn: (colCount, wordCount) =>
          `My Wordbook 단어장 (${colCount} · ${wordCount} words)`,
        searchPlaceholder: "Search English or Korean... 단어(apple) 또는 뜻(사과) 검색",
        categoryHeading: "Topics · 주제별 단어 모아보기:",
        allCategoryLabel: "All · 전체",
        totalWordsBadge: (count) => `${count} Words (${count}단어)`,
        starGuideText: "Tap ⭐ to save words to My Wordbook! 별표를 눌러 단어를 저장하세요.",
        flipFrontBtn: "Front · 앞면(영어)",
        flipAllBtn: "Flip All · 전체 뒤집기",
        gridBtn: "Grid · 그리드",
        focusBtn: "Focus · 집중 학습",
        tapToFlipHint: "Tap card to flip in 3D! 카드를 탭하면 뒤집혀요!",
      },
      phonicsPage: {
        headerTitle: "Phonics & Alphabet · 파닉스 & 알파벳",
        headerSub: "Listen to native sounds and practice A–Z stroke order! 발음과 획순을 연습해요.",
        tabFlashcards: "Phonics Cards · 파닉스 카드",
        tabStroke: "Stroke Order · 획순 연습 (A~Z)",
        filterAll: "All 전체 (26)",
        filterVowels: "Vowels 모음 (5)",
        filterConsonants: "Consonants 자음 (21)",
        flipFrontBtn: "Show Letters · 앞면 보기",
        flipAllBtn: "Flip All · 전체 뒤집기",
      },
      sentencesPage: {
        headerTitle: (g) => `Grade ${g} Sentence Patterns · ${g}학년 문장 패턴`,
        headerSub: "Listen carefully and repeat out loud! 원어민 발음을 듣고 따라 말해봐요.",
        examplesCount: (count) => `${count} Examples · 예문 ${count}개`,
      },
      gamePage: {
        bannerTitle: "Word Arcade Mini-Games · 단어 미니게임 🎮",
        bannerSub: "Pick a game mode and word deck to start playing! 게임 모드와 단어장을 골라보세요.",
        startBtn: (count) => `Start Game · 시작 (${count})`,
        step1Title: "Step 1. Choose Word Deck · 단어장 선택",
        step2Title: "Step 2. Choose Game Mode · 게임 방식 선택",
        currentDeckBadge: (label, count) => `Selected 선택: ${label} (${count} words)`,
        modes: {
          pairsTitle: "Pair Match · 짝꿍 카드 연결",
          pairsDesc: "Match English & Korean! 영어 단어와 한국어 뜻을 맞춰요!",
          quizTitle: "Quiz Show · 4지선다 퀴즈쇼",
          quizDesc: "Beat the timer & build streaks! 시간 안에 연속 정답에 도전해요!",
          mazeTitle: "Maze Chase · 미로 탈출",
          mazeDesc: "Dodge obstacles & reach the word! 장애물을 피해 정답 단어를 찾아요!",
          snakeTitle: "Word Snake · 단어 뱀 게임",
          snakeDesc: "Eat the matching word to grow! 정답 영어 단어를 먹고 길어져요!",
          soundpopTitle: "Sound Pop · 사운드 팝",
          soundpopDesc: "Pop the missing sound! 빠진 파닉스 소리를 맞춰요!",
        },
        customDecksHeading: "My Custom Wordbooks · 나만의 단어장",
        createDeckLink: "+ Manage Wordbooks · 단어장 관리",
        curriculumDecksHeading: (g) => `Curriculum Word Decks · ${g}학년 교과서 단어장`,
        allGradeDeckLabel: (g) => `Grade ${g} All (${g}학년 전체)`,
        backToDecksBtn: "Change Deck · 단어장 변경",
        quickTabs: {
          pairs: "🔗 Pairs 짝맞추기",
          quiz: "🎯 Quiz 퀴즈",
          maze: "🐥 Maze 미로",
          snake: "🐛 Snake 단어뱀",
          soundpop: "🫧 Sound Pop 사운드팝",
        },
        pairsPromptDefault: "Drag an English word onto its Korean meaning (or vice versa)! 카드를 끌어다 짝을 맞춰요! ✋",
        leftColHeader: "🇺🇸 English Word · 영어 단어",
        leftColAudioHint: "Drag to match · 🔊 Tap speaker",
        rightColHeader: "🇰🇷 Korean Meaning · 한국어 뜻",
        completedCount: (done, total) => `${done} / ${total} Cleared ⭐`,
        summaryTitle: "Awesome Job! Round Complete! 참 잘했어요! 🌟",
        summarySub: (count) =>
          `Review the ${count} words you practiced this round! 학습한 단어를 복습해 볼까요?`,
        playAgainBtn: "Play Again · 한 판 더",
        chooseAnotherDeckBtn: "Change Deck · 단어장 변경",
        homeBtn: "Home · 홈으로",
      },
    };
  }

  // tier === "en-heavy" (Grade 6 English Immersion UI)
  return {
    tier,
    modeBadge: "🇺🇸 6th Grade English Mode",
    nav: {
      home: "Home",
      phonics: "Word Parts",
      vocabulary: "Vocabulary",
      sentences: "Sentences",
      game: "Arcade",
      myWordbook: "My Words",
      voiceFemale: "Female",
      voiceMale: "Male",
      gradeLabel: "Grade:",
      gradeButton: (g) => `${g === 3 ? "3rd" : `${g}th`} Grade`,
    },
    hero: {
      mainTitle: "어떤 교과서든 모두 모였다! 재미있는 영단어 어드벤처",
      subTagline: "Play Together, Learn Together, MODU",
      gradeSubtitle:
        "Welcome to 6th Grade! Practice English words and sentences to get ready for middle school!",
      voiceBadge: (gender) =>
        `Voice: ${gender === "female" ? "👩 Female (US)" : "👨 Male (US)"}`,
      courseSectionTitle: "6th Grade English Courses",
    },
    modules: {
      phonics: {
        title: "Word Parts",
        subtitle: "Build Bigger Words",
        desc: "Learn word parts like un-, re-, -er, and -ful to read new words easily!",
        tag: "Word Building",
        cta: "Start Word Parts",
      },
      vocabulary: {
        title: "Vocabulary",
        subtitle: "School Word Cards",
        desc: "Practice everyday English words by topic with 3D flashcards.",
        tag: "Topic Word Cards",
        cta: "Study Words",
      },
      sentences: {
        title: "Sentence Patterns",
        subtitle: "Everyday Sentences",
        desc: "Listen, repeat, and practice useful English sentences for daily life.",
        tag: "Daily Sentences",
        cta: "Practice Sentences",
      },
      game: {
        title: "Mini-Games",
        subtitle: "5 Fun Word Games",
        desc: "Play Pair Match, Quiz Show, Maze Chase, Word Snake, and Sound Pop to review!",
        tag: "5 Fun Games",
        cta: "Play Games",
      },
    },
    printables: {
      title: "Printable Study Packs for Teachers & Parents",
      desc: "Generate A4 PDF writing practice sheets, vocabulary tests, and review worksheets in one click.",
      btn: "Printables Coming Soon 🖨️",
    },
    vocabPage: {
      headerTitle: (g) =>
        g === "all"
          ? "All Elementary Vocabulary"
          : `${g === 3 ? "3rd" : `${g}th`} Grade Vocabulary`,
      headerSub: "Select a topic below and click any 3D flashcard to flip and listen to native pronunciation!",
      myWordbookBtn: (colCount, wordCount) =>
        `My Wordbook (${colCount} Sets · ${wordCount} Words)`,
      searchPlaceholder: "Search by English word (e.g. apple) or meaning...",
      categoryHeading: "Filter by Topic Category:",
      allCategoryLabel: "All Topics",
      totalWordsBadge: (count) => `${count} Words`,
      starGuideText: "Click the ⭐ star on any card to save it to your personal wordbook!",
      flipFrontBtn: "Show English Front",
      flipAllBtn: "Flip All Cards",
      gridBtn: "Grid View",
      focusBtn: "Focus Mode",
      tapToFlipHint: "Click the card to flip in 3D!",
    },
    phonicsPage: {
      headerTitle: "6th Grade Word Parts",
      headerSub: "Learn how small word parts (un-, re-, -er, -ful) build new English words!",
      tabFlashcards: "Word Parts Cards",
      tabStroke: "A–Z Stroke Order Guide",
      filterAll: "All Letters (26)",
      filterVowels: "Vowels (5)",
      filterConsonants: "Consonants (21)",
      flipFrontBtn: "Show Letter Front",
      flipAllBtn: "Flip All Cards",
    },
    sentencesPage: {
      headerTitle: (g) => `${g === 3 ? "3rd" : `${g}th`} Grade Sentence Patterns`,
      headerSub: "Listen to native pronunciation and repeat each sentence pattern out loud!",
      examplesCount: (count) => `${count} Examples`,
    },
    gamePage: {
      bannerTitle: "MODU Word Arcade Challenge 🎮",
      bannerSub: "Choose an arcade game mode and select your vocabulary deck to begin!",
      startBtn: (count) => `Start Game (${count} Words)`,
      step1Title: "1. Select Your Vocabulary Deck",
      step2Title: "2. Select Your Arcade Mode",
      currentDeckBadge: (label, count) => `Active Deck: ${label} (${count} words)`,
      modes: {
        pairsTitle: "Pair Match",
        pairsDesc: "Connect each English word with its matching meaning.",
        quizTitle: "Quiz Show",
        quizDesc: "Beat the timer and build a winning streak.",
        mazeTitle: "Maze Chase",
        mazeDesc: "Dodge monsters and run to the right English word.",
        snakeTitle: "Word Snake",
        snakeDesc: "Steer the snake to eat the right word and grow!",
        soundpopTitle: "Sound Pop",
        soundpopDesc: "Pop the missing phonics sound to complete each word!",
      },
      customDecksHeading: "Play with My Custom Wordbooks",
      createDeckLink: "+ Create or Edit Wordbooks",
      curriculumDecksHeading: (g) =>
        `Play with School Words (${g === 3 ? "3rd" : `${g}th`} Grade)`,
      allGradeDeckLabel: (g) => `All ${g === 3 ? "3rd" : `${g}th`} Grade Words`,
      backToDecksBtn: "Back to Decks",
      quickTabs: {
        pairs: "🔗 Pairs",
        quiz: "🎯 Quiz Show",
        maze: "🐥 Maze Chase",
        snake: "🐛 Word Snake",
        soundpop: "🫧 Sound Pop",
      },
      pairsPromptDefault: "Drag each English card onto its matching Korean card (or vice versa)! ✋",
      leftColHeader: "🇺🇸 English Vocabulary",
      leftColAudioHint: "Drag to match · 🔊 Listen",
      rightColHeader: "🇰🇷 Target Meaning",
      completedCount: (done, total) => `${done} / ${total} Matched ⭐`,
      summaryTitle: "Stage Clear! Outstanding Work! 🌟",
      summarySub: (count) =>
        `Click any of the ${count} words below to listen and review your pronunciation!`,
      playAgainBtn: "Play Another Round",
      chooseAnotherDeckBtn: "Switch Word Deck",
      homeBtn: "Back to Dashboard",
    },
  };
}

