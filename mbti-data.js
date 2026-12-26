'use strict';

// Original educational dataset for MBTI Quick.
// Includes 60 bilingual (en / zh-TW) items, 16 types, 8 Jungian cognitive functions,
// and a deterministic cognitive-function compatibility model.
// No proprietary questionnaire items or third-party text are included.

const MBTI_ORDER = [
  'INTJ', 'INTP', 'ENTJ', 'ENTP',
  'INFJ', 'INFP', 'ENFJ', 'ENFP',
  'ISTJ', 'ISFJ', 'ESTJ', 'ESFJ',
  'ISTP', 'ISFP', 'ESTP', 'ESFP'
];

const FN_ORDER = ['Ni', 'Ne', 'Si', 'Se', 'Ti', 'Te', 'Fi', 'Fe'];

const MBTI_UI = {
  en: {
    appName: 'MBTI Quick',
    beta: 'Beta',
    heroBadge: 'Free · No login · 100% local',
    heroLead: '60-question Jungian assessment, 8 cognitive-function radar & 16×16 compatibility matrix.',
    startTest: 'Start 60Q Test',
    resumeTest: 'Resume Test',
    retakeTest: 'Retake Test',
    viewSample: 'Explore 16 Types',
    tabProfile: 'Profile & Radar',
    tabTest: '60Q Test',
    tabCompat: 'Compatibility',
    sampleTag: 'Sample profile',
    savedTag: 'Your saved result',
    sharedTag: 'Shared link profile',
    switchType: 'Preview type',
    shareResult: 'Share',
    shareCopied: 'Share link copied.',
    shareFailed: 'Could not copy link.',
    overlayLabel: 'Compare on radar',
    overlayNone: 'None',
    axesTitle: 'Four-axis spectrum',
    radarTitle: 'Eight cognitive functions',
    radarHint: 'Tap any function below or on the chart to inspect how it operates in this stack.',
    methodologyNote: 'Scoring blends 60% axis preference (Grant stack model) with 40% direct function probes from your 60 answers.',
    stackRoles: { dom: 'Dominant', aux: 'Auxiliary', tert: 'Tertiary', inf: 'Inferior', shadow: 'Shadow' },
    strengthsTitle: 'Core strengths',
    blindspotsTitle: 'Watch-outs',
    envTitle: 'Thrives in',
    quickMatchesTitle: 'Compatibility snapshot',
    seeMatrix: 'Open 16×16 matrix',
    matchTop: 'High resonance',
    matchGrowth: 'Complementary growth',
    matchStretch: 'Creative stretch',
    axisPairs: [
      { key: 'EI', left: 'E', right: 'I', leftName: 'Extraverted', rightName: 'Introverted' },
      { key: 'SN', left: 'S', right: 'N', leftName: 'Observant', rightName: 'Intuitive' },
      { key: 'TF', left: 'T', right: 'F', leftName: 'Thinking', rightName: 'Feeling' },
      { key: 'JP', left: 'J', right: 'P', leftName: 'Judging', rightName: 'Perceiving' }
    ],
    scale: ['Strongly disagree', 'Disagree', 'Neutral', 'Agree', 'Strongly agree'],
    testTitle: '60-Question Quick Assessment',
    testSub: 'Answer instinctively based on your natural baseline, not work expectations.',
    progressLabel: 'Answered',
    questionLabel: 'Question',
    modeFocus: 'One by one',
    modeBatch: '5 per page',
    prev: 'Previous',
    next: 'Next',
    jumpUnanswered: 'Next unanswered',
    submitTest: 'See my result',
    needAllAnswers: 'Please answer all 60 questions to calculate your full profile.',
    restartTest: 'Reset answers',
    confirmRestart: 'Tap again to reset',
    keyboardTip: 'Keys: 1–5 answer · ← / → navigate',
    pageLabel: 'Page',
    compatTitle: '16×16 Compatibility Matrix',
    compatSub: 'Grounded in shared and mirrored Jungian cognitive functions—no sign-ups or vague labels.',
    pairA: 'Type A',
    pairB: 'Type B',
    harmonyLabel: 'Harmony',
    overlayBtn: 'Compare on radar',
    swapBtn: 'Swap',
    sharedFnLabel: 'Shared conscious functions',
    mirrorFnLabel: 'Complementary mirrors',
    pairStrengths: 'Natural strengths together',
    pairTips: 'Practical friction tips',
    matrixHint: 'Tap any cell in the 16×16 grid to inspect that pairing.',
    directoryTitle: '16 Types Directory',
    filterAll: 'All',
    historyTitle: 'Saved runs & JSON backup',
    historyEmpty: 'No completed tests saved yet. Finish the 60-question quiz to keep local snapshots.',
    exportJson: 'Export JSON',
    importJson: 'Import JSON',
    clearHistory: 'Clear saved',
    confirmClear: 'Tap again to clear',
    loadRun: 'Load',
    deleteRun: 'Delete',
    exportedMsg: 'Backup JSON downloaded.',
    importedMsg: 'Imported saved runs.',
    importInvalid: 'Invalid backup file.',
    clearedMsg: 'Saved data cleared.',
    resetDoneMsg: 'Answers reset.',
    resultSavedMsg: 'Profile calculated and saved locally.',
    disclaimer: 'Independent educational reflection tool based on Jungian cognitive function theory. Not affiliated with The Myers-Briggs Company.',
    tierNames: {
      golden: 'Golden Mirror',
      resonance: 'High Resonance',
      steady: 'Steady Synergy',
      growth: 'Growth Pair',
      stretch: 'Friction & Stretch'
    },
    axisNames: { EI: 'Energy', SN: 'Perception', TF: 'Decision', JP: 'Structure' },
    groups: {
      NT: 'Analysts (NT)',
      NF: 'Diplomats (NF)',
      SJ: 'Sentinels (SJ)',
      SP: 'Explorers (SP)'
    },
    loadInProfile: 'Inspect',
    setAsB: 'Compare',
    neutralNote: 'Balanced answers detected—explore adjacent types on the radar as well.'
  },
  'zh-TW': {
    appName: '16型人格測驗',
    beta: 'Beta',
    heroBadge: '免費 · 免登入 · 100% 本機',
    heroLead: '60 題快速施測、榮格八維認知功能雷達圖與 16×16 相容性速查。',
    startTest: '開始 60 題測驗',
    resumeTest: '繼續上次進度',
    retakeTest: '重新測驗',
    viewSample: '瀏覽 16 型',
    tabProfile: '結果與雷達',
    tabTest: '60 題測驗',
    tabCompat: '相容速查',
    sampleTag: '範例報告',
    savedTag: '你的已存結果',
    sharedTag: '分享連結檢視',
    switchType: '切換檢視型態',
    shareResult: '分享結果',
    shareCopied: '已複製分享連結。',
    shareFailed: '無法複製連結。',
    overlayLabel: '雷達圖疊加比較',
    overlayNone: '不疊加',
    axesTitle: '四維偏好光譜',
    radarTitle: '榮格八維認知功能雷達圖',
    radarHint: '點選圖上頂點或下方功能條，查看該功能在這個人格堆疊裡的角色。',
    methodologyNote: '分數結合 60% 四維偏好（Grant 功能堆疊模型）與 40% 來自 60 題作答的直接功能訊號。',
    stackRoles: { dom: '主導', aux: '輔助', tert: '第三', inf: '劣勢', shadow: '陰影' },
    strengthsTitle: '核心優勢',
    blindspotsTitle: '盲點提醒',
    envTitle: '最適合的環境',
    quickMatchesTitle: '相容度速覽',
    seeMatrix: '前往 16×16 矩陣',
    matchTop: '高度共鳴',
    matchGrowth: '互補成長',
    matchStretch: '磨合拉伸',
    axisPairs: [
      { key: 'EI', left: 'E', right: 'I', leftName: '外向 E', rightName: '內向 I' },
      { key: 'SN', left: 'S', right: 'N', leftName: '實感 S', rightName: '直覺 N' },
      { key: 'TF', left: 'T', right: 'F', leftName: '思考 T', rightName: '情感 F' },
      { key: 'JP', left: 'J', right: 'P', leftName: '判斷 J', rightName: '感知 P' }
    ],
    scale: ['非常不同意', '不同意', '中立', '同意', '非常同意'],
    testTitle: '60 題快速人格施測',
    testSub: '請依平時最自然的直覺反應作答，不要用工作人設或理想狀態填寫。',
    progressLabel: '已完成',
    questionLabel: '題目',
    modeFocus: '逐題專注',
    modeBatch: '每頁 5 題',
    prev: '上一題',
    next: '下一題',
    jumpUnanswered: '跳至未答',
    submitTest: '查看結果報告',
    needAllAnswers: '請先完成全部 60 題，再計算完整八維報告。',
    restartTest: '重設作答',
    confirmRestart: '再按一次重設',
    keyboardTip: '鍵盤：1–5 作答 · ← / → 切換題目',
    pageLabel: '頁次',
    compatTitle: '16×16 相容性速查矩陣',
    compatSub: '依據榮格認知功能的重疊與互補鏡像推算，無須註冊、不賣焦慮。',
    pairA: '對象 A',
    pairB: '對象 B',
    harmonyLabel: '契合指數',
    overlayBtn: '在雷達圖疊加',
    swapBtn: '互換',
    sharedFnLabel: '共同意識功能',
    mirrorFnLabel: '互補態度鏡像',
    pairStrengths: '相處自然優勢',
    pairTips: '務實磨合建議',
    matrixHint: '點選下方 16×16 矩陣任一格，即可即時檢視配對解析。',
    directoryTitle: '16 型總覽',
    filterAll: '全部',
    historyTitle: '本機紀錄與 JSON 備份',
    historyEmpty: '尚無已完成的測驗紀錄。完成 60 題後會自動保存在本機瀏覽器。',
    exportJson: '匯出 JSON',
    importJson: '匯入 JSON',
    clearHistory: '清除紀錄',
    confirmClear: '再按一次清除',
    loadRun: '載入',
    deleteRun: '刪除',
    exportedMsg: '已下載 JSON 備份檔。',
    importedMsg: '已匯入紀錄。',
    importInvalid: '備份檔格式不正確。',
    clearedMsg: '已清除本機紀錄。',
    resetDoneMsg: '已重設作答進度。',
    resultSavedMsg: '已計算完成並存於本機。',
    disclaimer: '本工具為基於榮格認知功能概念的獨立教育與自我探索工具，與 The Myers-Briggs Company 無隸屬或背書關係。',
    tierNames: {
      golden: '黃金互補',
      resonance: '高度共鳴',
      steady: '穩健協作',
      growth: '互補學習',
      stretch: '差異磨合'
    },
    axisNames: { EI: '能量來源', SN: '資訊接收', TF: '決策判斷', JP: '生活節奏' },
    groups: {
      NT: '分析家 (NT)',
      NF: '外交家 (NF)',
      SJ: '守護者 (SJ)',
      SP: '探險家 (SP)'
    },
    loadInProfile: '檢視報告',
    setAsB: '拿來比較',
    neutralNote: '部分維度偏中立，建議同步參考雷達圖上鄰近型態。'
  }
};

const COGNITIVE_FUNCTIONS = {
  Ni: {
    code: 'Ni', family: 'perception', attitude: 'I',
    en: { name: 'Introverted Intuition', tag: 'Synthesis & Foresight', desc: 'Condenses scattered signals into a single long-range pattern, instinct, or guiding scenario.' },
    'zh-TW': { name: '內傾直覺', tag: '收斂洞見與遠見', desc: '把零散資訊濃縮為單一核心脈絡、長期趨勢或關鍵直覺。' }
  },
  Ne: {
    code: 'Ne', family: 'perception', attitude: 'E',
    en: { name: 'Extraverted Intuition', tag: 'Possibilities & Links', desc: 'Sparks rapid connections across ideas, exploring branching alternatives and novel perspectives.' },
    'zh-TW': { name: '外傾直覺', tag: '發散聯想與可能', desc: '在概念之間快速跳躍連結，發掘多種分支可能與創新觀點。' }
  },
  Si: {
    code: 'Si', family: 'perception', attitude: 'I',
    en: { name: 'Introverted Sensing', tag: 'Memory & Continuity', desc: 'Compares present details against proven experience, subtle bodily cues, and reliable baselines.' },
    'zh-TW': { name: '內傾實感', tag: '經驗比對與穩定', desc: '將當下細節對照過往經驗、身體感受與已被驗證的基準。' }
  },
  Se: {
    code: 'Se', family: 'perception', attitude: 'E',
    en: { name: 'Extraverted Sensing', tag: 'Presence & Action', desc: 'Tracks real-time sensory cues and adapts swiftly to what is physically happening right now.' },
    'zh-TW': { name: '外傾實感', tag: '當下敏銳與行動', desc: '即時捕捉現場感官訊息，針對眼前變化快速反應與行動。' }
  },
  Ti: {
    code: 'Ti', family: 'judging', attitude: 'I',
    en: { name: 'Introverted Thinking', tag: 'Internal Logic', desc: 'Audits ideas for precision and internal consistency, building clean first-principles frameworks.' },
    'zh-TW': { name: '內傾思考', tag: '內在邏輯架構', desc: '檢驗概念的精確度與一致性，建立自洽的第一性原理模型。' }
  },
  Te: {
    code: 'Te', family: 'judging', attitude: 'E',
    en: { name: 'Extraverted Thinking', tag: 'Systems & Execution', desc: 'Organizes resources, metrics, and clear steps to reach measurable outcomes efficiently.' },
    'zh-TW': { name: '外傾思考', tag: '系統秩序與執行', desc: '整合資源、指標與明確步驟，高效率推動可衡量的結果。' }
  },
  Fi: {
    code: 'Fi', family: 'judging', attitude: 'I',
    en: { name: 'Introverted Feeling', tag: 'Core Values', desc: 'Evaluates choices against deeply held personal ethics, authenticity, and quiet inner resonance.' },
    'zh-TW': { name: '內傾情感', tag: '內在價值與真實', desc: '依循內心堅守的信念、真實感與倫理底線來權衡每個選擇。' }
  },
  Fe: {
    code: 'Fe', family: 'judging', attitude: 'E',
    en: { name: 'Extraverted Feeling', tag: 'Harmony & Rapport', desc: 'Reads group mood and fosters shared norms, warmth, and responsive interpersonal coordination.' },
    'zh-TW': { name: '外傾情感', tag: '共感協調與連結', desc: '敏銳覺察群體氣氛，促進共同默契、溫暖回應與關係和諧。' }
  }
};

const SLOT_NOTES = {
  en: {
    dom: 'Your default autopilot—effortless, trusted, and central to how you meet the world.',
    aux: 'Your trusted co-pilot—balances the dominant lens and keeps decisions grounded.',
    tert: 'Playful growth zone—brings freshness when relaxed, can feel rigid under pressure.',
    inf: 'Aspirational edge—often underdeveloped early on, sensitive to burnout and stress.',
    shadow: 'Background toolkit—accessible when needed, though draining if overused.'
  },
  'zh-TW': {
    dom: '最自然的預設模式——毫不費力、高度信賴，也是你看待世界的主軸。',
    aux: '可靠的副駕駛——平衡主導視角，讓思考與行動更穩健。',
    tert: '彈性成長區——放鬆時帶來創意與樂趣，壓力大時可能略顯僵化。',
    inf: '渴望精進的弱項——平時較少主動動用，疲勞時容易變成盲點或反彈。',
    shadow: '背景工具箱——需要時仍能調度，但長時間依賴會比較耗能。'
  }
};

const MBTI_TYPES = {
  INTJ: {
    group: 'NT', stack: ['Ni', 'Te', 'Fi', 'Se'], axes: [26, 78, 30, 32],
    en: { name: 'Architect', tagline: 'Long-range systems thinker', summary: 'Connects deep strategic foresight with disciplined execution. Values competence, autonomy, and structural clarity.', strengths: ['Strategic foresight', 'Systems design', 'Independent focus'], blindspots: ['May seem overly blunt', 'Slow to voice feelings'], env: 'High-autonomy problems with room to redesign systems.' },
    'zh-TW': { name: '建築師', tagline: '長線系統規劃者', summary: '把深層的趨勢洞見轉化為嚴謹的執行藍圖，重視能力、自主空間與結構清晰度。', strengths: ['長期策略遠見', '系統化架構力', '高度獨立專注'], blindspots: ['表達容易過於直接', '較少主動抒發感受'], env: '高度自主、允許重新設計流程與解決複雜問題的場域。' }
  },
  INTP: {
    group: 'NT', stack: ['Ti', 'Ne', 'Si', 'Fe'], axes: [22, 82, 24, 76],
    en: { name: 'Logician', tagline: 'Curious model builder', summary: 'Dissects assumptions to uncover clean underlying principles. Enjoys open-ended exploration and intellectual honesty.', strengths: ['Analytical precision', 'Creative reframing', 'Open-minded rigor'], blindspots: ['Analysis paralysis', 'Can overlook routine upkeep'], env: 'Flexible research environments that reward original thinking.' },
    'zh-TW': { name: '邏輯學家', tagline: '好奇的模型建構者', summary: '拆解各種假設以釐清底層原理，喜歡開放式探索與純粹的邏輯誠實。', strengths: ['精準拆解分析', '跨域重構創意', '理性且開放'], blindspots: ['容易陷入過度分析', '易忽略日常收尾細節'], env: '鼓勵原創思考、行程彈性大的研究與解題環境。' }
  },
  ENTJ: {
    group: 'NT', stack: ['Te', 'Ni', 'Se', 'Fi'], axes: [76, 72, 22, 24],
    en: { name: 'Commander', tagline: 'Decisive momentum leader', summary: 'Turns ambitious visions into concrete milestones and mobilizes people around clear standards and accountability.', strengths: ['Decisive execution', 'Goal alignment', 'Candid feedback'], blindspots: ['Impatient with ambiguity', 'May under-read emotional pace'], env: 'Fast-moving projects with clear stakes and measurable impact.' },
    'zh-TW': { name: '指揮官', tagline: '果斷的推進領袖', summary: '把宏大願景轉化為明確里程碑，善於訂立標準並帶動團隊高效率達成目標。', strengths: ['果斷執行力', '目標聚焦整合', '直率給出回饋'], blindspots: ['對曖昧拖延較沒耐心', '有時低估他人情緒步調'], env: '節奏明快、責任清晰且有明確成果指標的專案舞台。' }
  },
  ENTP: {
    group: 'NT', stack: ['Ne', 'Ti', 'Fe', 'Si'], axes: [78, 84, 34, 80],
    en: { name: 'Debater', tagline: 'Quick-witted catalyst', summary: 'Spots hidden angles and stress-tests ideas through lively debate. Energized by novelty, puzzles, and reinvention.', strengths: ['Rapid ideation', 'Mental agility', 'Contagious curiosity'], blindspots: ['Starts more than finishes', 'Can debate for sport'], env: 'Dynamic collaborations that welcome unconventional prototypes.' },
    'zh-TW': { name: '辯論家', tagline: '機敏的點子催化者', summary: '一眼看出被忽略的切角，透過交鋒打磨想法，對新事物、謎題與重塑充滿能量。', strengths: ['高速發散構想', '思維靈活轉換', '帶動探索氣氛'], blindspots: ['開局多於收尾', '有時為了辯論而辯論'], env: '允許實驗與突破框架的動態協作團隊。' }
  },
  INFJ: {
    group: 'NF', stack: ['Ni', 'Fe', 'Ti', 'Se'], axes: [24, 80, 74, 30],
    en: { name: 'Advocate', tagline: 'Quiet visionary mentor', summary: 'Pairs nuanced insight into human motives with a steady commitment to meaningful, sustainable change.', strengths: ['Empathic foresight', 'Purposeful focus', 'Written clarity'], blindspots: ['Prone to quiet burnout', 'Holds ideals too rigidly'], env: 'Calm, mission-driven work supporting deep human growth.' },
    'zh-TW': { name: '提倡者', tagline: '安靜的遠見引路人', summary: '結合對人心的細膩洞察與長期願景，溫柔而堅定地推動有意義且可持續的改變。', strengths: ['同理式遠見', '聚焦核心使命', '文字表達細膩'], blindspots: ['容易默默累積過勞', '對理想過度執著'], env: '安靜、重理念且能深度陪伴他人成長的工作環境。' }
  },
  INFP: {
    group: 'NF', stack: ['Fi', 'Ne', 'Si', 'Te'], axes: [20, 82, 82, 74],
    en: { name: 'Mediator', tagline: 'Authentic meaning seeker', summary: 'Guided by deeply felt inner values and vivid imagination. Seeks congruence between daily life and personal integrity.', strengths: ['Genuine empathy', 'Imaginative depth', 'Value-driven loyalty'], blindspots: ['Avoids tough confrontation', 'Self-critical under stress'], env: 'Creative, respectful spaces honoring individuality and reflection.' },
    'zh-TW': { name: '調停者', tagline: '真誠的意義追尋者', summary: '由深層個人價值與豐富想像力引導，追求日常生活與內心信念的高度一致。', strengths: ['真誠同理心', '想像力豐富', '忠於內在價值'], blindspots: ['傾向迴避正面衝突', '壓力下易過度自責'], env: '尊重個體差異、留有創作與沉思空間的溫暖場域。' }
  },
  ENFJ: {
    group: 'NF', stack: ['Fe', 'Ni', 'Se', 'Ti'], axes: [80, 74, 78, 28],
    en: { name: 'Protagonist', tagline: 'Warm community builder', summary: 'Tunes into group energy and lifts potential in others while steering shared efforts toward a coherent future.', strengths: ['Inspiring communication', 'Relational awareness', 'Organized care'], blindspots: ['Over-extends for others', 'Takes conflict personally'], env: 'People-centered teams aligned around a shared purpose.' },
    'zh-TW': { name: '主人公', tagline: '溫暖的社群凝聚者', summary: '敏銳讀取群體能量並看見他人潛力，一邊照顧關係、一邊引導團隊走向共同未來。', strengths: ['具感染力溝通', '關係敏銳度高', '有條理的關懷'], blindspots: ['容易過度承擔他人期待', '易把衝突個人化'], env: '以人為本、有著明確共同目標的協作社群。' }
  },
  ENFP: {
    group: 'NF', stack: ['Ne', 'Fi', 'Te', 'Si'], axes: [82, 86, 76, 78],
    en: { name: 'Campaigner', tagline: 'Spirited possibility spark', summary: 'Weaves warmth, curiosity, and lateral leaps to uncover stories and open doors where others see dead ends.', strengths: ['Infectious optimism', 'Storytelling flair', 'Adaptive empathy'], blindspots: ['Scattered attention', 'Struggles with rigid routine'], env: 'Varied, expressive projects with human connection.' },
    'zh-TW': { name: '競選者', tagline: '熱忱的可能點火者', summary: '結合熱情、好奇與跳躍聯想，在他人以為無路可走之處看見故事與新機會。', strengths: ['感染力十足樂觀', '說故事與表達力', '彈性且富同理'], blindspots: ['注意力容易分散', '對死板例行公事疲乏'], env: '變化多元、有人際交流且重視創意的專案舞台。' }
  },
  ISTJ: {
    group: 'SJ', stack: ['Si', 'Te', 'Fi', 'Ne'], axes: [26, 22, 26, 20],
    en: { name: 'Logistician', tagline: 'Dependable systems anchor', summary: 'Protects accuracy, reliability, and quiet craftsmanship by grounding decisions in verified facts and proven methods.', strengths: ['Steady follow-through', 'Detail accuracy', 'Calm dependability'], blindspots: ['Wary of unproven change', 'Underestimates emotional nuance'], env: 'Well-defined expectations where craftsmanship is respected.' },
    'zh-TW': { name: '物流師', tagline: '可靠的秩序守護者', summary: '透過已驗證的事實與穩妥流程守護精確度與品質，說到做到且值得長期託付。', strengths: ['穩健執行收尾', '細節精準度高', '沉著可靠'], blindspots: ['對未驗證的變革較保留', '有時忽略情緒細微處'], env: '權責明確、重視專業與穩定累積的環境。' }
  },
  ISFJ: {
    group: 'SJ', stack: ['Si', 'Fe', 'Ti', 'Ne'], axes: [24, 24, 76, 24],
    en: { name: 'Defender', tagline: 'Attentive steady steward', summary: 'Notices practical needs before they are voiced and builds quiet stability through thoughtful preparation and care.', strengths: ['Practical kindness', 'Memory for details', 'Patient consistency'], blindspots: ['Reluctant to say no', 'Bottles up frustration'], env: 'Supportive teams valuing steady service and clear norms.' },
    'zh-TW': { name: '守衛者', tagline: '細心的穩定照顧者', summary: '在需求說出口之前就先察覺並備妥支援，以周全準備與耐心維持安心日常。', strengths: ['務實的體貼', '細節記憶力強', '耐心而持續'], blindspots: ['不擅長拒絕他人', '容易把委屈悶在心裡'], env: '互助穩定、重視細膩支持與明確默契的團隊。' }
  },
  ESTJ: {
    group: 'SJ', stack: ['Te', 'Si', 'Ne', 'Fi'], axes: [78, 26, 24, 18],
    en: { name: 'Executive', tagline: 'Pragmatic operations driver', summary: 'Establishes clear procedures, delegates cleanly, and turns complex plans into predictable everyday delivery.', strengths: ['Operational clarity', 'Accountability', 'Direct problem-solving'], blindspots: ['Can seem inflexible', 'Moves too fast past feelings'], env: 'Structured organizations rewarding tangible execution.' },
    'zh-TW': { name: '總經理', tagline: '務實的營運推動者', summary: '建立清楚標準與分工，把複雜計畫轉化為穩定可預期的日常交付成果。', strengths: ['營運秩序清晰', '高度當責意識', '直擊問題解題'], blindspots: ['有時顯得缺乏彈性', '容易略過情緒鋪陳'], env: '制度清楚、重視實績與高效率交付的組織。' }
  },
  ESFJ: {
    group: 'SJ', stack: ['Fe', 'Si', 'Ne', 'Ti'], axes: [80, 28, 80, 22],
    en: { name: 'Consul', tagline: 'Thoughtful host & coordinator', summary: 'Brings people together smoothly, remembering preferences and upholding traditions that help groups thrive.', strengths: ['Warm coordination', 'Community attentiveness', 'Reliable hospitality'], blindspots: ['Sensitive to disapproval', 'Over-manages harmony'], env: 'Collaborative settings with visible appreciation and teamwork.' },
    'zh-TW': { name: '執政官', tagline: '周到的協調與東道主', summary: '善於串聯人與人之間的默契，記得每個人的偏好並守護讓群體安心的節奏與傳統。', strengths: ['溫暖組織協調', '照顧群體需求', '可靠且好客'], blindspots: ['對否定評價較敏感', '過度在意表面和諧'], env: '互動緊密、有正向回饋與團隊感的協作環境。' }
  },
  ISTP: {
    group: 'SP', stack: ['Ti', 'Se', 'Ni', 'Fe'], axes: [24, 30, 28, 76],
    en: { name: 'Virtuoso', tagline: 'Hands-on troubleshooter', summary: 'Reads mechanical or logical systems calmly in real time, preferring efficient fixes over lengthy theory.', strengths: ['Crisis composure', 'Tactile ingenuity', 'Lean efficiency'], blindspots: ['Detached in emotional talks', 'Dislikes long-term rigidity'], env: 'Hands-on autonomy with real tools and immediate feedback.' },
    'zh-TW': { name: '鑑賞家', tagline: '冷靜的實戰解題者', summary: '在現場冷靜判斷結構與因果，偏好直接有效的修復方案而非冗長理論。', strengths: ['危機冷靜鎮定', '動手排查巧思', '精簡高效率'], blindspots: ['談感受時容易抽離', '排斥長期僵化規劃'], env: '能親自動手、即時看到回饋的高自主空間。' }
  },
  ISFP: {
    group: 'SP', stack: ['Fi', 'Se', 'Ni', 'Te'], axes: [22, 32, 78, 78],
    en: { name: 'Adventurer', tagline: 'Quiet sensory creator', summary: 'Experiences the world through aesthetics, subtle mood, and personal truth, expressing care through action over speeches.', strengths: ['Tasteful eye', 'Gentle adaptability', 'Present-moment warmth'], blindspots: ['Avoids strict scheduling', 'Withdraws when pressured'], env: 'Unhurried creative work anchored in craft and authenticity.' },
    'zh-TW': { name: '探險家', tagline: '安靜的感官創作者', summary: '透過美感、氛圍與內心真實體驗世界，習慣用實際行動與作品而非長篇大論表達在意。', strengths: ['細膩審美眼光', '溫柔有彈性', '專注當下質感'], blindspots: ['不喜嚴格排程', '受壓時容易退縮'], env: '步調從容、重視真實質感與手感創作的環境。' }
  },
  ESTP: {
    group: 'SP', stack: ['Se', 'Ti', 'Fe', 'Ni'], axes: [82, 26, 30, 82],
    en: { name: 'Entrepreneur', tagline: 'Energetic real-world mover', summary: 'Thrives on live momentum, reading rooms fast and improvising sharp practical solutions on the fly.', strengths: ['Real-time adaptability', 'Bold pragmatism', 'Clear direct energy'], blindspots: ['Impatient with abstraction', 'Can overlook long-tail risk'], env: 'Live, high-feedback arenas rewarding quick action and poise.' },
    'zh-TW': { name: '企業家', tagline: '敏銳的行動派玩家', summary: '擅長在動態現場讀取局勢，臨場即興做出俐落又務實的決策與突破。', strengths: ['即時應變力強', '大膽務實', '直接爽朗能量'], blindspots: ['對抽象長談較沒耐心', '有時忽略長尾風險'], env: '即時回饋強烈、鼓勵行動與臨場判斷的舞台。' }
  },
  ESFP: {
    group: 'SP', stack: ['Se', 'Fi', 'Te', 'Ni'], axes: [84, 30, 78, 84],
    en: { name: 'Entertainer', tagline: 'Joyful present-moment spark', summary: 'Turns ordinary moments into shared warmth, combining observant spontaneity with heartfelt generosity.', strengths: ['Natural warmth', 'Situational charm', 'Generous spontaneity'], blindspots: ['Sidesteps sober planning', 'Dislikes harsh criticism'], env: 'Lively collaborative spaces focused on people and experience.' },
    'zh-TW': { name: '表演者', tagline: '明亮的當下氣氛製造者', summary: '擅長把日常時刻變成溫暖的共同體驗，將敏銳觀察與真誠慷慨自然融為一體。', strengths: ['天然親和力', '現場感染力', '大方率真'], blindspots: ['易避開枯燥長線規劃', '對嚴厲批評較受傷'], env: '充滿活力、以人與現場體驗為核心的互動環境。' }
  }
};

// 60 original bilingual questions: 15 per axis (EI, SN, TF, JP).
// Balanced polarity: 8 I / 7 E, 8 N / 7 S, 8 F / 7 T, 8 P / 7 J.
// Primary function coverage: evenly distributed across Ni, Ne, Si, Se, Ti, Te, Fi, Fe (7-8 each).
// Each question: { id, axis, pole, fn, antiFn, en, 'zh-TW' }
const MBTI_QUESTIONS = [
  // --- EI Axis (15 items: 8 I, 7 E) ---
  { id: 1, axis: 'EI', pole: 'I', fn: 'Ni', antiFn: 'Se', en: 'After a busy social day, I need quiet time alone to sort through my impressions.', 'zh-TW': '在熱鬧忙碌的一天後，我需要一段獨處時間來整理自己的感受與想法。' },
  { id: 2, axis: 'EI', pole: 'E', fn: 'Fe', antiFn: 'Ti', en: 'Talking ideas out loud with others helps me feel energized and clear.', 'zh-TW': '把想法直接說出來和人討論，會讓我更有精神也更容易釐清思路。' },
  { id: 3, axis: 'EI', pole: 'I', fn: 'Ti', antiFn: 'Fe', en: 'I prefer working through a tough problem privately before sharing my view.', 'zh-TW': '面對難題時，我習慣先自己想通透，再把結論拿出來討論。' },
  { id: 4, axis: 'EI', pole: 'E', fn: 'Ne', antiFn: 'Si', en: 'Walking into a room full of new people tends to spark my curiosity rather than drain me.', 'zh-TW': '走進滿是新面孔的場合，通常會引發我的好奇心，而不是很快消耗體力。' },
  { id: 5, axis: 'EI', pole: 'I', fn: 'Si', antiFn: 'Ne', en: 'I feel most grounded in familiar, low-noise spaces with one or two close people.', 'zh-TW': '在熟悉、安靜的空間裡和一兩位熟人相處，最能讓我感到踏實。' },
  { id: 6, axis: 'EI', pole: 'E', fn: 'Se', antiFn: 'Ni', en: 'Spontaneous group plans usually lift my mood right away.', 'zh-TW': '臨時起意的多人聚會或行動，通常能立刻拉高我的興致。' },
  { id: 7, axis: 'EI', pole: 'I', fn: 'Fi', antiFn: 'Te', en: 'I guard my inner thoughts carefully and share them only with people I deeply trust.', 'zh-TW': '我會謹慎保留內心真正的想法，只向非常信任的人傾訴。' },
  { id: 8, axis: 'EI', pole: 'E', fn: 'Te', antiFn: 'Fi', en: 'I often step up naturally to get a silent group conversation moving.', 'zh-TW': '當團體陷入冷場時，我常會自然地先開口帶動討論。' },
  { id: 9, axis: 'EI', pole: 'I', fn: 'Ni', antiFn: 'Se', en: 'Long stretches of back-to-back calls leave me craving uninterrupted solitude.', 'zh-TW': '連續不斷的會議或通話會讓我非常渴望一段不被打擾的獨處時間。' },
  { id: 10, axis: 'EI', pole: 'E', fn: 'Fe', antiFn: 'Ti', en: 'I usually gain momentum from bouncing drafts back and forth in real time.', 'zh-TW': '和人即時來回拋接草稿與點子，通常能讓我進展得更快。' },
  { id: 11, axis: 'EI', pole: 'I', fn: 'Ti', antiFn: 'Fe', en: 'I often pause and reflect silently before answering an unexpected question.', 'zh-TW': '遇到突如其來的提問時，我常會先安靜思考一下再作答。' },
  { id: 12, axis: 'EI', pole: 'E', fn: 'Ne', antiFn: 'Si', en: 'A weekend with zero social plans starts to feel restless to me fairly quickly.', 'zh-TW': '如果整個週末完全沒有約人或出門互動，我很快就會覺得有些悶。' },
  { id: 13, axis: 'EI', pole: 'I', fn: 'Fi', antiFn: 'Te', en: 'Writing down my thoughts feels much more natural than announcing them in a group.', 'zh-TW': '比起在群體中直接表達，我更習慣用書寫來整理自己的想法。' },
  { id: 14, axis: 'EI', pole: 'E', fn: 'Se', antiFn: 'Ni', en: 'Being right in the middle of live action keeps me sharper than observing from the side.', 'zh-TW': '直接置身於現場節奏中，比站在一旁觀察更能讓我保持敏銳。' },
  { id: 15, axis: 'EI', pole: 'I', fn: 'Si', antiFn: 'Ne', en: 'Even when I enjoy a lively gathering, I am usually happy to head home early.', 'zh-TW': '即使聚會氣氛很好，我也常常不介意甚至樂於早一點回家休息。' },

  // --- SN Axis (15 items: 8 N, 7 S) ---
  { id: 16, axis: 'SN', pole: 'N', fn: 'Ni', antiFn: 'Se', en: 'I instinctively look for the long-term arc behind isolated daily events.', 'zh-TW': '我會直覺地去尋找日常零散事件背後的長期脈絡與趨勢。' },
  { id: 17, axis: 'SN', pole: 'S', fn: 'Si', antiFn: 'Ne', en: 'I trust concrete facts and proven track records over speculative theories.', 'zh-TW': '比起尚未驗證的推測理論，我更信任具體事實與過去驗證過的紀錄。' },
  { id: 18, axis: 'SN', pole: 'N', fn: 'Ne', antiFn: 'Si', en: 'One casual remark often triggers five unrelated possibilities in my head.', 'zh-TW': '別人一句無心的話，常會在我腦中瞬間連出好幾個意想不到的可能。' },
  { id: 19, axis: 'SN', pole: 'S', fn: 'Se', antiFn: 'Ni', en: 'I quickly notice small physical details—lighting, textures, tone, or layout—in a room.', 'zh-TW': '我很快就會察覺空間裡的光線、質感、語氣或擺設等具體細節。' },
  { id: 20, axis: 'SN', pole: 'N', fn: 'Ni', antiFn: 'Se', en: 'I enjoy metaphors and conceptual models more than step-by-step manuals.', 'zh-TW': '比起按部就班的操作手冊，我更喜歡隱喻與抽象的概念模型。' },
  { id: 21, axis: 'SN', pole: 'S', fn: 'Si', antiFn: 'Ne', en: 'When learning something new, I prefer a clear hands-on example before any theory.', 'zh-TW': '學習新東西時，我喜歡先看清楚的實作範例，再聽背後的理論。' },
  { id: 22, axis: 'SN', pole: 'N', fn: 'Ne', antiFn: 'Si', en: 'I get more excited about what could be invented than refining what already works.', 'zh-TW': '比起微調既有做法，想到「還能發明什麼新可能」更讓我興奮。' },
  { id: 23, axis: 'SN', pole: 'S', fn: 'Se', antiFn: 'Ni', en: 'I stay anchored in what is observable right now rather than distant what-ifs.', 'zh-TW': '我比較專注在眼前看得到、摸得到的現況，較少沉迷於遙遠的假設。' },
  { id: 24, axis: 'SN', pole: 'N', fn: 'Ni', antiFn: 'Se', en: 'I sometimes grasp a conclusion suddenly before I can explain every step aloud.', 'zh-TW': '我有時會先直覺看清結論，之後才能一步步把理由解釋給別人聽。' },
  { id: 25, axis: 'SN', pole: 'S', fn: 'Si', antiFn: 'Ne', en: 'I recall exact conversations, numbers, or past routines fairly accurately.', 'zh-TW': '我通常能頗準確地記得過去的細節、數據、對話或熟悉流程。' },
  { id: 26, axis: 'SN', pole: 'N', fn: 'Ne', antiFn: 'Si', en: 'I find it fun to connect two completely different fields just to see what emerges.', 'zh-TW': '把兩個看似毫不相關的領域拼在一起碰撞點子，對我來說很有趣。' },
  { id: 27, axis: 'SN', pole: 'S', fn: 'Se', antiFn: 'Ni', en: 'Descriptions rich in sensory realism appeal to me more than abstract symbolism.', 'zh-TW': '相較於抽象象徵，我更容易被畫面感強烈、貼近真實感官的描述吸引。' },
  { id: 28, axis: 'SN', pole: 'N', fn: 'Ni', antiFn: 'Se', en: 'I naturally ask "where will this lead in three years?" when facing a choice.', 'zh-TW': '面臨選擇時，我會自然去想「這件事三年後會演變成什麼樣子？」。' },
  { id: 29, axis: 'SN', pole: 'S', fn: 'Si', antiFn: 'Ne', en: 'Keeping reliable habits gives me more peace of mind than constantly reinventing them.', 'zh-TW': '維持經過驗證的穩定習慣，比不斷推翻重來更讓我安心。' },
  { id: 30, axis: 'SN', pole: 'N', fn: 'Ne', antiFn: 'Si', en: 'Open-ended questions with no single right answer keep my mind engaged longest.', 'zh-TW': '沒有單一標準答案的開放式問題，最能讓我的腦袋保持專注與興致。' },

  // --- TF Axis (15 items: 8 F, 7 T) ---
  { id: 31, axis: 'TF', pole: 'T', fn: 'Ti', antiFn: 'Fe', en: 'I feel compelled to point out a logical flaw even if the conversation gets slightly tense.', 'zh-TW': '即使氣氛會略微變緊，看到邏輯漏洞時我仍會覺得應該點出來。' },
  { id: 32, axis: 'TF', pole: 'F', fn: 'Fe', antiFn: 'Ti', en: 'Before giving critique, I think carefully about how my words will land emotionally.', 'zh-TW': '提出批評之前，我會先仔細衡量這番話會帶給對方什麼情緒感受。' },
  { id: 33, axis: 'TF', pole: 'T', fn: 'Te', antiFn: 'Fi', en: 'Clear criteria and measurable trade-offs matter more to me than personal preference.', 'zh-TW': '做決定時，明確的標準與可量化的利弊權衡，對我比個人喜好更重要。' },
  { id: 34, axis: 'TF', pole: 'F', fn: 'Fi', antiFn: 'Te', en: 'A choice feels wrong to me if it clashes with my core values, even when it looks efficient.', 'zh-TW': '即使某個方案看似很有效率，只要違背我內心的原則，我就很難接受。' },
  { id: 35, axis: 'TF', pole: 'T', fn: 'Ti', antiFn: 'Fe', en: 'I enjoy dissecting why an argument fails more than debating who deserves sympathy.', 'zh-TW': '分析一個論點為何站不住腳，對我比判斷誰更值得同情更自然。' },
  { id: 36, axis: 'TF', pole: 'F', fn: 'Fe', antiFn: 'Ti', en: 'I pick up quickly when someone’s tone shifts even slightly off from their usual self.', 'zh-TW': '當某個人的語氣或情緒和平常有一點點不同時，我通常會立刻察覺。' },
  { id: 37, axis: 'TF', pole: 'T', fn: 'Te', antiFn: 'Fi', en: 'In a team dispute, I first aim for an objective rule everyone can apply consistently.', 'zh-TW': '團隊有爭執時，我會優先建立一套大家都能一致執行的客觀規則。' },
  { id: 38, axis: 'TF', pole: 'F', fn: 'Fi', antiFn: 'Te', en: 'Authenticity matters more to me than smoothing things over just to look agreeable.', 'zh-TW': '比起為了場面和諧而勉強配合，忠於真實感受對我來說更重要。' },
  { id: 39, axis: 'TF', pole: 'T', fn: 'Ti', antiFn: 'Fe', en: 'When someone vents a problem, my first instinct is to diagnose its root cause.', 'zh-TW': '當別人向我傾訴困擾時，我的第一直覺通常是幫他分析根本原因。' },
  { id: 40, axis: 'TF', pole: 'F', fn: 'Fe', antiFn: 'Ti', en: 'Keeping everyone feeling heard and included shapes how I run group decisions.', 'zh-TW': '做團體決策時，讓每個人都覺得被聽見與被納入，是我很在意的重點。' },
  { id: 41, axis: 'TF', pole: 'T', fn: 'Te', antiFn: 'Fi', en: 'I respect candid efficiency more than overly cautious diplomacy.', 'zh-TW': '相較於過度客套的委婉周旋，我更欣賞直接坦率又有效率的溝通。' },
  { id: 42, axis: 'TF', pole: 'F', fn: 'Fi', antiFn: 'Te', en: 'I spend quiet effort deciding whether a path truly matches who I want to be.', 'zh-TW': '我會默默花很多心力思考：這條路是否真的符合我想成為的自己。' },
  { id: 43, axis: 'TF', pole: 'T', fn: 'Ti', antiFn: 'Fe', en: 'I define terms precisely because fuzzy wording easily hides contradictions.', 'zh-TW': '我很在意詞語定義是否精確，因為模糊的說法容易藏著矛盾。' },
  { id: 44, axis: 'TF', pole: 'F', fn: 'Fe', antiFn: 'Ti', en: 'My mood naturally mirrors the warmth or tension of the people around me.', 'zh-TW': '周遭人們的溫暖或緊繃氣氛，很容易自然地牽動我自己的情緒。' },
  { id: 45, axis: 'TF', pole: 'F', fn: 'Fi', antiFn: 'Te', en: 'I evaluate fairness case by case, considering each person’s unique inner story.', 'zh-TW': '判斷公不公平時，我會看個案考量每個人背後的處境與感受。' },

  // --- JP Axis (15 items: 8 P, 7 J) ---
  { id: 46, axis: 'JP', pole: 'J', fn: 'Te', antiFn: 'Fi', en: 'I feel relieved once a decision is finalized and mapped into clear next steps.', 'zh-TW': '一旦決定拍板並拆解成明確步驟，我就會感到非常踏實放鬆。' },
  { id: 47, axis: 'JP', pole: 'P', fn: 'Ne', antiFn: 'Si', en: 'Keeping my options open feels smarter than committing early to a single route.', 'zh-TW': '比起太早鎖死單一路線，保留更多彈性選項通常更讓我安心。' },
  { id: 48, axis: 'JP', pole: 'J', fn: 'Si', antiFn: 'Ne', en: 'I prefer finishing essential tasks well ahead of deadlines rather than sprinting late.', 'zh-TW': '我喜歡把重要事情提早做完，不喜歡留到截止前才衝刺。' },
  { id: 49, axis: 'JP', pole: 'P', fn: 'Se', antiFn: 'Ni', en: 'I often do my sharpest work improvising when plans shift at the last minute.', 'zh-TW': '計畫臨時改變需要即興應變時，反而常能逼出我最俐落的表現。' },
  { id: 50, axis: 'JP', pole: 'J', fn: 'Te', antiFn: 'Fi', en: 'Checklists, schedules, and tidy workflows help my mind stay calm and focused.', 'zh-TW': '待辦清單、明確時程與整潔流程，能讓我的大腦保持冷靜與專注。' },
  { id: 51, axis: 'JP', pole: 'P', fn: 'Ti', antiFn: 'Fe', en: 'I prefer exploring tangents as they show up rather than sticking to a rigid agenda.', 'zh-TW': '與其死守既定議程，我更喜歡順著當下有趣的新線索自由延伸探索。' },
  { id: 52, axis: 'JP', pole: 'J', fn: 'Ni', antiFn: 'Se', en: 'Unresolved plans lingering in the background drain my mental energy.', 'zh-TW': '懸而未決、還沒定案的計畫一直掛在心上，會很消耗我的精神。' },
  { id: 53, axis: 'JP', pole: 'P', fn: 'Fi', antiFn: 'Te', en: 'I like choosing activities based on my genuine mood in the moment.', 'zh-TW': '我喜歡順著當下真實的心情與感覺，來決定接下來要做什麼。' },
  { id: 54, axis: 'JP', pole: 'J', fn: 'Te', antiFn: 'Fi', en: 'When organizing a trip, I prefer key bookings and timing locked in beforehand.', 'zh-TW': '規劃旅行時，我喜歡事先把主要訂位、交通與節奏都安排妥當。' },
  { id: 55, axis: 'JP', pole: 'P', fn: 'Ne', antiFn: 'Si', en: 'A structured itinerary from morning to night quickly starts to feel confining.', 'zh-TW': '從早排到晚的緊湊行程表，很快就會讓我覺得被綁住了。' },
  { id: 56, axis: 'JP', pole: 'J', fn: 'Si', antiFn: 'Ne', en: 'I tend to keep files, spaces, and routines consistently ordered so nothing slips.', 'zh-TW': '我習慣把檔案、空間與日常流程維持固定秩序，避免疏漏。' },
  { id: 57, axis: 'JP', pole: 'P', fn: 'Se', antiFn: 'Ni', en: 'I naturally pause before locking a plan in case a better opportunity pops up.', 'zh-TW': '我會下意識先觀望一下才定案，免得錯過臨時冒出來的更好機會。' },
  { id: 58, axis: 'JP', pole: 'J', fn: 'Te', antiFn: 'Fi', en: 'Closing open loops brings me more satisfaction than opening brand-new ones.', 'zh-TW': '把既有任務順利結案收尾，比再開一個新坑更讓我有成就感。' },
  { id: 59, axis: 'JP', pole: 'P', fn: 'Ti', antiFn: 'Fe', en: 'Deadlines serve me best as motivation waves rather than strict pacing rails.', 'zh-TW': '對我而言，截止日更像是激發專注的浪潮，而非每天平均推進的軌道。' },
  { id: 60, axis: 'JP', pole: 'P', fn: 'Fe', antiFn: 'Ti', en: 'I adapt easily when a group changes plans halfway through just to follow the flow.', 'zh-TW': '大家中途臨時改計畫時，我通常很輕鬆就能跟著調整配合。' }
];

// Grant 8-function profile baseline from 4-letter code + axis preferences.
// Returns object with { Ni, Ne, Si, Se, Ti, Te, Fi, Fe } in 0..100.
function baselineFunctionsForType(typeCode, axisPct) {
  const meta = MBTI_TYPES[typeCode];
  if (!meta) return { Ni: 50, Ne: 50, Si: 50, Se: 50, Ti: 50, Te: 50, Fi: 50, Fe: 50 };
  const stack = meta.stack;
  const opp = { Ni: 'Ne', Ne: 'Ni', Si: 'Se', Se: 'Si', Ti: 'Te', Te: 'Ti', Fi: 'Fe', Fe: 'Fi' };
  const shadow = [opp[stack[0]], opp[stack[1]], opp[stack[2]], opp[stack[3]]];
  // Base slot weights (classic Jungian stack shape)
  const scores = {};
  const slotVals = [84, 70, 56, 38];
  const shadowVals = [54, 48, 36, 28];
  stack.forEach((f, i) => { scores[f] = slotVals[i]; });
  shadow.forEach((f, i) => { scores[f] = shadowVals[i]; });

  // Nudge gently using axis percentage strength (EI, SN, TF, JP => I%, N%, F%, P%)
  if (axisPct && axisPct.length === 4) {
    const strEI = (axisPct[0] - 50) / 50; // + = I, - = E
    const strSN = (axisPct[1] - 50) / 50; // + = N, - = S
    const strTF = (axisPct[2] - 50) / 50; // + = F, - = T
    const strJP = (axisPct[3] - 50) / 50; // + = P, - = J
    for (const f of FN_ORDER) {
      const att = f[1] === 'i' ? 1 : -1;
      let delta = att * strEI * 7;
      if (f[0] === 'N') delta += strSN * 11;
      if (f[0] === 'S') delta -= strSN * 11;
      if (f[0] === 'F') delta += strTF * 11;
      if (f[0] === 'T') delta -= strTF * 11;
      // P prefers perceiving extravertedly / judging introvertedly
      if ((f === 'Ne' || f === 'Se' || f === 'Ti' || f === 'Fi')) delta += strJP * 4;
      else delta -= strJP * 4;
      scores[f] = Math.max(12, Math.min(96, Math.round(scores[f] + delta)));
    }
  }
  return scores;
}

// Score the 60 answers array (each 1..5). Returns { type, axes, functions, neutralAxes }
// axes = [I%, N%, F%, P%] (0..100, right-pole percentage)
function scoreMbtiAnswers(answers) {
  const axisSum = { EI: 0, SN: 0, TF: 0, JP: 0 };
  const axisCount = { EI: 0, SN: 0, TF: 0, JP: 0 };
  const fnSum = {};
  const fnCount = {};
  for (const f of FN_ORDER) { fnSum[f] = 0; fnCount[f] = 0; }

  const rightPole = { EI: 'I', SN: 'N', TF: 'F', JP: 'P' };
  const poleSum = { E: 0, I: 0, S: 0, N: 0, T: 0, F: 0, J: 0, P: 0 };
  const poleCnt = { E: 0, I: 0, S: 0, N: 0, T: 0, F: 0, J: 0, P: 0 };

  for (let i = 0; i < MBTI_QUESTIONS.length; i++) {
    const q = MBTI_QUESTIONS[i];
    const raw = Number(answers[i]);
    if (!Number.isFinite(raw) || raw < 1 || raw > 5) continue;
    const centered = raw - 3; // -2 .. +2
    const dir = q.pole === rightPole[q.axis] ? 1 : -1;
    axisSum[q.axis] += centered * dir;
    axisCount[q.axis] += 1;
    poleSum[q.pole] += centered;
    poleCnt[q.pole] += 1;
    // Direct cognitive-function probe
    fnSum[q.fn] += centered;
    fnCount[q.fn] += 1;
    fnSum[q.antiFn] -= centered * 0.55;
    fnCount[q.antiFn] += 0.55;
  }

  // Normalized mean by pole keeps unbalanced 8 vs 7 item counts 100% fair when neutral or uniform.
  const axisPct = ['EI', 'SN', 'TF', 'JP'].map(axis => {
    const l = axis[0], r = axis[1];
    const rMean = poleCnt[r] ? poleSum[r] / poleCnt[r] : 0;
    const lMean = poleCnt[l] ? poleSum[l] / poleCnt[l] : 0;
    const net = (rMean - lMean) / 4; // -1 .. +1
    return Math.max(2, Math.min(98, Math.round(50 + net * 48)));
  });

  // Direct function score (0..100)
  const directFn = {};
  for (const f of FN_ORDER) {
    const norm = fnCount[f] ? fnSum[f] / (fnCount[f] * 2) : 0; // -1..+1
    directFn[f] = Math.max(8, Math.min(98, Math.round(50 + norm * 42)));
  }

  // Determine 4-letter type with deterministic cognitive-function tie-breaker at exact 50%.
  const letters = [];
  const neutralAxes = [];
  const pairDefs = [
    ['E', 'I', ['Ne', 'Se', 'Te', 'Fe'], ['Ni', 'Si', 'Ti', 'Fi']],
    ['S', 'N', ['Si', 'Se'], ['Ni', 'Ne']],
    ['T', 'F', ['Ti', 'Te'], ['Fi', 'Fe']],
    ['J', 'P', ['Te', 'Fe', 'Ni', 'Si'], ['Ti', 'Fi', 'Ne', 'Se']]
  ];
  for (let i = 0; i < 4; i++) {
    const pct = axisPct[i];
    const [leftL, rightL, lFns, rFns] = pairDefs[i];
    if (Math.abs(pct - 50) <= 5) neutralAxes.push(['EI', 'SN', 'TF', 'JP'][i]);
    if (pct > 50) letters.push(rightL);
    else if (pct < 50) letters.push(leftL);
    else {
      const lAvg = lFns.reduce((a, f) => a + directFn[f], 0) / lFns.length;
      const rAvg = rFns.reduce((a, f) => a + directFn[f], 0) / rFns.length;
      letters.push(rAvg >= lAvg ? rightL : leftL);
    }
  }
  const type = letters.join('');

  // Blend 60% Grant preference prior + 40% direct cognitive function probe signal.
  const grantFn = baselineFunctionsForType(type, axisPct);
  const functions = {};
  for (const f of FN_ORDER) {
    functions[f] = Math.max(10, Math.min(98, Math.round(grantFn[f] * 0.6 + directFn[f] * 0.4)));
  }

  return { type, axes: axisPct, functions, neutralAxes };
}

function oppositeAttitude(fn) {
  return fn[0] + (fn[1] === 'i' ? 'e' : 'i');
}

// Symmetric deterministic compatibility analysis grounded in Jungian function overlap & mirrors.
function computeCompatibility(codeA, codeB, lang = 'en') {
  const a = MBTI_TYPES[codeA];
  const b = MBTI_TYPES[codeB];
  const zh = lang === 'zh-TW';
  if (!a || !b) return null;

  const sA = a.stack;
  const sB = b.stack;
  const shared = sA.filter(f => sB.includes(f));
  const mirrors = [];
  for (let i = 0; i < 2; i++) {
    if (sB[i] === oppositeAttitude(sA[i]) || (sB.slice(0, 2).includes(oppositeAttitude(sA[i])))) {
      mirrors.push(`${sA[i]} ↔ ${oppositeAttitude(sA[i])}`);
    }
  }
  const uniqueMirrors = [...new Set(mirrors)];

  // Symmetric axis similarity
  const sameEI = codeA[0] === codeB[0];
  const sameSN = codeA[1] === codeB[1];
  const sameTF = codeA[2] === codeB[2];
  const sameJP = codeA[3] === codeB[3];

  let score = 58;
  // Classic Jungian dual / golden mirror check (e.g. INTJ x ENFP, INFJ x ENTP, ISTJ x ESFP...)
  const isOppositeAttDom = sA[0] === oppositeAttitude(sB[0]) && sA[1] === oppositeAttitude(sB[1]);
  const isGoldenPair = !sameEI && sameSN && !sameTF && !sameJP && (sA[0][0] === sB[0][0] || sA[1] === sB[1]);
  const isPedagogue = !sameEI && sameSN && sameTF !== sameJP;
  const isDual = (codeA[0] !== codeB[0] && codeA[1] === codeB[1] && codeA[2] !== codeB[2] && codeA[3] !== codeB[3]);
  const isIdentical = codeA === codeB;

  if (isIdentical) score = 82;
  else if (isGoldenPair || (isDual && sameSN)) score = 92;
  else if (isOppositeAttDom && sameSN) score = 89;
  else {
    // Function stack alignment
    if (sameSN) score += 12;
    else score -= 4;
    if (!sameEI) score += 6;
    if (shared.length === 4) score += 14;
    else if (shared.length === 2) score += 7;
    if (uniqueMirrors.length >= 2) score += 10;
    else if (uniqueMirrors.length === 1) score += 5;
    if (isPedagogue) score += 5;
    // Direct opposite on all 3 perceiving/judging/lifestyle axes creates stretch
    if (!sameSN && !sameTF && !sameJP && sameEI) score -= 12;
    if (!sameSN && !sameTF && !sameJP && !sameEI) score -= 6;
  }
  score = Math.max(40, Math.min(96, Math.round(score)));

  let tierKey = 'steady';
  if (score >= 88) tierKey = 'golden';
  else if (score >= 78) tierKey = 'resonance';
  else if (score >= 66) tierKey = 'steady';
  else if (score >= 54) tierKey = 'growth';
  else tierKey = 'stretch';

  const strengths = [];
  const tips = [];

  if (isIdentical) {
    strengths.push(
      zh ? '思考與充電節奏高度一致，不需費力翻譯彼此的出發點。' : 'Immediate shorthand—similar instincts, pacing, and mental energy.',
      zh ? '共用相同的四項意識功能，協作時默契極佳。' : 'Full overlap across all four conscious functions builds natural trust.',
      zh ? '彼此最能理解對方對環境與界線的細微需求。' : 'Intuitive respect for each other’s boundaries and recharge needs.'
    );
    tips.push(
      zh ? '容易同時忽略相同的劣勢功能盲點，重要決策建議多找不同型態把關。' : 'Shared blind spots can compound—invite an outside perspective on major bets.',
      zh ? '記得適度分工，避免在同一個步驟上互相重複用力。' : 'Divide ownership explicitly so you don’t duplicate the same effort.'
    );
  } else {
    if (sameSN) {
      strengths.push(zh ? `共同偏好「${codeA[1] === 'N' ? '直覺抽象' : '實感具體'}」語言，討論問題很容易對上頻道。` : `Shared ${codeA[1] === 'N' ? 'intuitive, big-picture' : 'concrete, observant'} lens makes conversations click quickly.`);
    } else {
      strengths.push(zh ? '一方看長線脈絡、一方顧眼前細節，互補後更容易兼顧全局與落地。' : 'Combining big-picture framing with grounded detail sharpens both vision and execution.');
      tips.push(zh ? '討論時先對齊「現在談願景還是落地步驟」，避免雞同鴨講。' : 'Name whether you are brainstorming possibilities or locking real-world facts first.');
    }
    if (uniqueMirrors.length) {
      strengths.push(zh ? `具備 ${uniqueMirrors.join('、')} 認知鏡像，彼此的強項恰好照見對方未開發的視角。` : `Mirrored functions (${uniqueMirrors.join(', ')}) let each partner naturally stretch the other.`);
    } else if (shared.length) {
      strengths.push(zh ? `共用 ${shared.slice(0, 2).join('、')} 意識功能，價值與判斷基礎容易取得共識。` : `Shared ${shared.slice(0, 2).join(' & ')} functions create intuitive alignment on decisions.`);
    } else {
      strengths.push(zh ? '幾乎沒有重疊的意識盲區，兩人合體能覆蓋非常廣的認知光譜。' : 'Distinct functional stacks give your pair unusually wide collective coverage.');
    }
    if (!sameEI) {
      strengths.push(zh ? '一外一內形成自然節奏平衡：有人破冰串聯，有人沉潛收斂。' : 'One extraverted and one introverted partner balance outward momentum with deep reflection.');
      tips.push(zh ? '提前約定「一起互動多久」與「各自獨處多久」，把能量差異變成互補。' : 'Agree upfront on social time vs. quiet recharge time so neither feels drained.');
    } else {
      strengths.push(zh ? `同樣屬於${codeA[0] === 'I' ? '內向蓄能' : '外向互動'}節奏，對社交密度的期待容易一致。` : `Matching ${codeA[0] === 'I' ? 'quiet recharge' : 'social momentum'} habits minimize scheduling friction.`);
    }
    if (!sameTF) {
      tips.push(zh ? '遇到意見不合時，先問「你想先被理解感受，還是一起拆解解方？」' : 'In conflict, ask early: “Do you want empathy first, or help troubleshooting?”');
    }
    if (!sameJP) {
      tips.push(zh ? '把時程切成「不可動的核心節點」與「保留彈性的探索空間」。' : 'Anchor only the must-keep deadlines and leave open buffer around the rest.');
    }
  }

  // Ensure always 3 strengths and 2 tips cleanly.
  while (strengths.length < 3) {
    strengths.push(zh ? '彼此保持好奇與尊重，能把認知差異轉化為視角資產。' : 'Curiosity and respect turn differing habits into a richer shared toolkit.');
  }
  while (tips.length < 2) {
    tips.push(zh ? '定期用簡短回顧確認彼此目前的壓力與需求，別靠猜測。' : 'Check in briefly on workload and energy rather than assuming silent alignment.');
  }

  return {
    a: codeA,
    b: codeB,
    score,
    tierKey,
    shared,
    mirrors: uniqueMirrors,
    strengths: strengths.slice(0, 3),
    tips: tips.slice(0, 2)
  };
}

if (typeof module !== 'undefined') {
  module.exports = {
    MBTI_ORDER, FN_ORDER, MBTI_UI, COGNITIVE_FUNCTIONS, SLOT_NOTES,
    MBTI_TYPES, MBTI_QUESTIONS, baselineFunctionsForType, scoreMbtiAnswers, computeCompatibility
  };
}
