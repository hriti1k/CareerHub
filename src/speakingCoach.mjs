// Local speaking practice: English prompts and a small set of conservative text checks.
export const topics = [
  {
    id: 'daily',
    label: 'Daily conversation',
    prompts: [
      'How has your day been so far? Tell me about one thing you did.',
      'What do you usually do when you have a free evening?',
      'Tell me about a place nearby that you would recommend to a friend.',
      'You are meeting a new classmate. Ask about one thing you have in common.',
      'Tell me about a useful habit you want to build.',
      'Describe a small problem you faced this week and how you handled it.',
      'Compare studying alone with studying in a group. Which do you prefer?',
      'Imagine a friend is visiting your city. How would you plan the afternoon?',
      'Explain how to get from your college gate to your favourite spot on campus.',
      'Ask someone politely to repeat a detail you missed.',
      'Recommend a book, game, or film without giving away the ending.',
      'Explain an everyday task to someone trying it for the first time.',
    ],
  },
  {
    id: 'intro',
    label: 'Self-introduction',
    prompts: [
      'Introduce yourself in three or four sentences. What are you studying or learning?',
      'What is one skill you enjoy using? Give a short example.',
      'Tell me a little about your interests outside study or work.',
      'Describe a project or activity that made you proud.',
      'What would you like to learn next, and why?',
      'Imagine introducing yourself to a new teammate. What would you want them to know?',
      'Give a short introduction for an internship or campus event.',
      'Describe one strength you have been developing. What helped you improve?',
      'Introduce yourself to a mentor and ask one question about what to learn next.',
      'Explain what you enjoy about computer science without using technical jargon.',
      'Introduce yourself before a group presentation. How would you describe your role?',
      'Tell an internship recruiter about one project that reflects your interests.',
    ],
  },
  {
    id: 'interview',
    label: 'Job interview',
    prompts: [
      'Tell me about yourself and why you are interested in this role.',
      'Walk me through a project or assignment. What was your contribution?',
      'Tell me about a challenge you faced while learning a new skill.',
      'Describe a time you received feedback. What did you do with it?',
      'How do you decide what to work on first when a deadline is close?',
      'Tell me about a disagreement during a group project. How did you handle it?',
      'Describe a mistake you made. What would you do differently next time?',
      'What questions would you ask the interviewer to understand this role better?',
      'Walk through a bug you fixed. How did you check that your fix worked?',
      'How would you explain your favourite project to a nontechnical teammate?',
      'Tell me about a time you needed to ask for help. What did you try first?',
      'If you joined a team with an unfamiliar codebase, what would you do in your first week?',
    ],
  },
]

const aliases = new Map([
  ['daily conversation', 'daily'],
  ['self-introduction', 'intro'],
  ['self introduction', 'intro'],
  ['job interview', 'interview'],
])
function topicId(topic) {
  const text = typeof topic === 'string' ? topic : (topic?.id ?? topic?.label)
  const key = typeof text === 'string' ? text.trim().toLowerCase() : ''
  return topics.find(({ id }) => id === key || id === aliases.get(key))?.id ?? 'daily'
}
export function questionFor(topic, index = 0) {
  const prompts = topics.find(({ id }) => id === topicId(topic)).prompts
  const safe = Number.isSafeInteger(index) ? index : 0
  return prompts[((safe % prompts.length) + prompts.length) % prompts.length]
}

const pastBase = {
  went: 'go',
  took: 'take',
  gave: 'give',
  came: 'come',
  knew: 'know',
  made: 'make',
  got: 'get',
  bought: 'buy',
  thought: 'think',
  wrote: 'write',
  spoke: 'speak',
  ate: 'eat',
  did: 'do',
  had: 'have',
  worked: 'work',
  completed: 'complete',
  finished: 'finish',
  studied: 'study',
  helped: 'help',
  learned: 'learn',
  learnt: 'learn',
  liked: 'like',
  wanted: 'want',
}
const replaceMatch = (m, fixed) =>
  /^\p{Lu}/u.test(m[0]) ? fixed.charAt(0).toUpperCase() + fixed.slice(1) : fixed
const rules = [
  {
    pattern: /\b(I|you|he|she|we|they)\s+(builded|goed|buyed|teached|bringed|writed)\b/giu,
    better: (m) =>
      m[1] +
      ' ' +
      {
        builded: 'built',
        goed: 'went',
        buyed: 'bought',
        teached: 'taught',
        bringed: 'brought',
        writed: 'wrote',
      }[m[2].toLowerCase()],
    en: 'This verb has an irregular past tense. Use the corrected form without “-ed”.',
    hi: 'Is verb ka past tense irregular hai. “-ed” ki jagah sahi form bolo.',
  },

  {
    pattern:
      /\b(I|you|we|they)\s+has\s+(been|finished|completed|worked|built|studied|learned|learnt)\b/giu,
    better: (m) => m[1] + ' have ' + m[2],
    en: 'Use “have” with I, you, we, and they.',
    hi: 'I, you, we aur they ke saath “have” use karo.',
  },
  {
    pattern: /\b(he|she|it)\s+have\s+(been|finished|completed|worked|built|studied|learned|learnt)\b/giu,
    better: (m) => m[1] + ' has ' + m[2],
    en: 'Use “has” with he, she, and it.',
    hi: 'He, she aur it ke saath “has” use karo.',
  },
  {
    pattern: /\b(I)\s+(is|are)\s+(a|an|not|currently|learning|studying|working)\b/giu,
    better: (m) => 'I am ' + m[3],
    en: 'Use “am” with “I”.',
    hi: '“I” ke saath “am” use karo.',
  },
  {
    pattern: /\b(we|they)\s+is\s+(not|currently|learning|studying|working)\b/giu,
    better: (m) => m[1] + ' are ' + m[2],
    en: 'Use “are” with we and they.',
    hi: 'We aur they ke saath “are” use karo.',
  },
  {
    pattern: /\b(a)\s+(internship|assignment|example|interview|idea|app)\b/giu,
    better: (m) => replaceMatch(m, 'an ' + m[2]),
    en: 'Use “an” before a vowel sound.',
    hi: 'Vowel sound se pehle “an” use karo.',
  },
  {
    pattern: /\b(look(?:s|ed|ing)?\s+forward\s+to)\s+(meet|hear|learn|work|talk|join)\b/giu,
    better: (m) => m[1] + ' ' + m[2].toLowerCase() + 'ing',
    en: 'After “look forward to”, use the -ing form.',
    hi: '“Look forward to” ke baad verb ka -ing form use karo.',
  },

  {
    pattern: /\bI\s+am\s+(not\s+)?agree\b/giu,
    better: (m) => (m[1] ? 'I do not agree' : 'I agree'),
    en: 'Agree is already a verb here. Use “I agree” or “I do not agree” without “am”.',
    hi: '“Agree” yahan khud ek verb hai. “Am” ki zaroorat nahi: “I agree” ya “I do not agree”.',
  },
  {
    pattern: /\bI['’]m\s+(not\s+)?agree\b/giu,
    better: (m) => (m[1] ? 'I do not agree' : 'I agree'),
    en: 'Agree is already a verb here; it does not need “am”.',
    hi: '“Agree” yahan khud ek verb hai; “am” ki zaroorat nahi.',
  },
  {
    pattern: /\b(he|she|it)\s+don['’]t\b/giu,
    better: (m) => replaceMatch(m, m[1].toLowerCase() + ' doesn’t'),
    en: 'In standard English, use “doesn’t” with he, she, and it.',
    hi: 'Standard English mein he, she aur it ke saath “doesn’t” use karo.',
  },
  {
    pattern: /\b(I|you|we|they)\s+doesn['’]t\b/giu,
    better: (m) => replaceMatch(m, (m[1].toLowerCase() === 'i' ? 'I' : m[1].toLowerCase()) + ' don’t'),
    en: 'Use “don’t” with I, you, we, and they.',
    hi: 'I, you, we aur they ke saath “don’t” use karo.',
  },
  {
    pattern: new RegExp(
      "\\b(did(?:\\s+not|n['’]t))\\s+(" + Object.keys(pastBase).join('|') + ')\\b',
      'giu',
    ),
    better: (m) => m[1] + ' ' + pastBase[m[2].toLowerCase()],
    en: 'After “did not” or “didn’t”, use the base form. “Did” already carries the past tense.',
    hi: '“Did not” ya “didn’t” ke baad verb ka base form use karo. Past tense “did” mein hai.',
  },
  {
    pattern: /\bI\s+have\s+(\d{1,3})\s+years\s+old\b/giu,
    better: (m) => 'I am ' + m[1] + ' years old',
    en: 'Say how old you are with “I am … years old”.',
    hi: 'Age batane ke liye “I am … years old” bolo.',
  },
  {
    pattern:
      /\b(since)\s+((?:\d+|two|three|four|five|six|seven|eight|nine|ten|several|many)\s+(?:days|weeks|months|years))(?=\s*(?:[.!?]|$))/giu,
    better: (m) => replaceMatch(m, 'for ' + m[2]),
    en: 'Use “for” with a duration and “since” with a starting point.',
    hi: 'Duration ke liye “for” aur starting point ke liye “since” use karo.',
  },
]

function quotedRanges(text) {
  return Array.from(text.matchAll(/"[^"\n]*"|“[^”\n]*”|‘[^’\n]*’/gu), (match) => [
    match.index,
    match.index + match[0].length,
  ])
}
function correctionsFor(text, hi) {
  const quotes = quotedRanges(text)
  const matches = rules
    .flatMap((rule) =>
      Array.from(text.matchAll(rule.pattern), (match) => ({
        original: match[0],
        better: rule.better(match),
        why: hi ? rule.hi : rule.en,
        index: match.index,
      })),
    )
    .sort((a, b) => a.index - b.index)
  const corrections = []
  const seen = new Set()
  let end = -1
  for (const { index, ...item } of matches) {
    const next = index + item.original.length
    if (
      index < end ||
      seen.has(item.original.toLowerCase()) ||
      quotes.some(([start, stop]) => start <= index && next <= stop)
    )
      continue
    seen.add(item.original.toLowerCase())
    corrections.push(item)
    end = next
    if (corrections.length === 3) break
  }
  return corrections
}
const practice = {
  daily: {
    followup: 'Can you add one detail about when, where, or how that happened?',
    en: 'Try a short answer, then add one reason or example. Everyday words are enough.',
    hi: 'Pehle short answer bolo, phir ek reason ya example jodo. Simple words kaafi hain.',
  },
  intro: {
    followup: 'What is one skill or interest you would like people to remember about you?',
    en: 'Try three parts: what you do now, one skill or interest, and what you want to learn next.',
    hi: 'Teen cheezein bolo: abhi kya karte ho, ek skill ya interest, aur aage kya seekhna hai.',
  },
  interview: {
    followup: 'What did you personally do, and what happened as a result?',
    en: 'Describe one real situation, your own action, and a result you can explain. It does not have to be a number.',
    hi: 'Ek real situation, tumne kya kiya, aur kya result hua wahi batao. Result ka number hona zaroori nahi.',
  },
}
function nextQuestion(id, text) {
  if (id === 'interview' && /\b(project|app|website|prototype)\b/i.test(text)) {
    return 'What was one decision you made on that project, and why did you choose it?'
  }
  if (id === 'interview' && /\b(feedback|mistake|challenge|difficult|struggle)\b/i.test(text)) {
    return 'What did you change the next time you faced a similar situation?'
  }
  if (id === 'intro' && /\b(study|studying|college|university|course|class)\b/i.test(text)) {
    return 'What is one idea or skill from your studies that you have put into practice?'
  }
  if (id === 'intro' && /\b(enjoy|hobby|hobbies|interest|interested)\b/i.test(text)) {
    return 'What got you interested in that?'
  }
  if (id === 'daily' && /\b(visit|visited|travel|traveled|travelled|trip)\b/i.test(text)) {
    return 'What is one thing you would tell a friend before they go there?'
  }
  return practice[id].followup
}

export function localReview(answer, topic, language = 'en') {
  const id = topicId(topic)
  const text = (typeof answer === 'string' ? answer : '').slice(0, 4000).trim()
  const hi = /^(?:hi(?:[-_]in)?|hindi|hinglish)$/i.test(String(language).trim())
  if (!text) {
    return {
      corrections: [],
      followup: questionFor(id),
      tip: hi
        ? 'Review ke liye pehle ek sentence bolo ya type karo.'
        : 'Say or type one sentence before reviewing.',
    }
  }
  const corrections = correctionsFor(text, hi)
  const tip = hi ? practice[id].hi : practice[id].en
  return {
    corrections,
    followup: nextQuestion(id, text),
    tip: corrections.length
      ? tip
      : (hi
          ? 'Is chhoti grammar check mein koi clear issue nahi mila. '
          : 'This limited grammar check found no clear issue. ') + tip,
  }
}

// Keep the English example in an English voice even when the explanation is Hinglish.
export function spokenReviewSegments(result, language = 'en', max = 2) {
  const hi = language === 'hi'
  const lang = hi ? 'hi-IN' : 'en-IN'
  const corrections = Array.isArray(result?.corrections) ? result.corrections.slice(0, max) : []
  if (!corrections.length) {
    return [
      {
        text: hi
          ? 'Is transcript mein koi saaf grammar ki galti nahi mili.'
          : 'I found no clear grammar error in that transcript.',
        lang,
      },
      { text: result?.tip, lang },
    ].filter((part) => part.text)
  }
  const punctuation = (text) => text.trim().replace(/[.!?]+$/, '') + '.'
  return [
    { text: hi ? 'Ek correction suno.' : 'Here is a correction.', lang },
    ...corrections.flatMap((c) => [
      { text: hi ? 'Tumne bola:' : 'You said:', lang },
      { text: punctuation(c.original), lang: 'en-IN', model: true },
      { text: hi ? 'Aise bolo:' : 'Try saying:', lang },
      { text: punctuation(c.better), lang: 'en-IN', model: true },
      { text: c.why, lang },
    ]),
  ].filter((part) => part.text)
}

export function spokenReview(result, language = 'en', max = 2) {
  return spokenReviewSegments(result, language, max)
    .map((part) => part.text)
    .join(' ')
}

export function mergeTranscriptReview(local, ai) {
  const corrections = []
  const seen = new Set()
  for (const item of [...(ai.corrections || []), ...(local.corrections || [])]) {
    const key = item.original
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, ' ')
      .trim()
    if (!key || seen.has(key)) continue
    seen.add(key)
    corrections.push(item)
    if (corrections.length === 3) break
  }
  return { ...ai, corrections }
}
