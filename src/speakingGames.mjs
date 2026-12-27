import { extraWords } from './speakingWordsExtra.mjs'
import { extraSentences } from './speakingSentencesExtra.mjs'
import { advancedSentences } from './speakingSentencesAdvanced.mjs'
import { moreWords } from './speakingWordsMore.mjs'
import { moreSentences } from './speakingSentencesMore.mjs'

// Original, local practice bank. Each item defines a spelling or one sentence
// and a meaning-first hint. Punctuation is supplied after the sentence is built.
const word = (id, answer, clue, hint, rhythm) => ({ id, answer, clue, hint, rhythm })
const sentence = (id, answer, clue, hint, rhythm, also = []) => ({
  id,
  answer,
  clue,
  hint,
  rhythm,
  also,
})

export const speakingGameLevels = [
  ['beginner', 'Beginner'],
  ['intermediate', 'Intermediate'],
  ['advanced', 'Advanced'],
]

export const speakingGameModes = [
  ['word', 'Word Builder'],
  ['sentence', 'Sentence Builder'],
]

const bank = {
  word: {
    beginner: [
      word(
        'interview',
        'interview',
        'A meeting where someone asks about your skills and experience.',
        'It starts with I and ends with W.',
        'IN-ter-view',
      ),
      word(
        'team',
        'team',
        'A group working toward the same goal.',
        'Four letters. It rhymes with “dream”.',
        'team',
      ),
      word(
        'build',
        'build',
        'To make a project or put its pieces together.',
        'It starts with B. The U is written but not heard separately.',
        'build',
      ),
      word(
        'learn',
        'learn',
        'To gain new knowledge or improve a skill.',
        'It starts with L. The middle letters are E and A.',
        'learn',
      ),
      word(
        'skill',
        'skill',
        'An ability you develop through practice.',
        'Keep both L tiles at the end.',
        'skill',
      ),
      word(
        'hello',
        'hello',
        'A friendly greeting you might say at the start of a call.',
        'It starts with H and has two L letters.',
        'hel-LO',
      ),
    ],
    intermediate: [
      word(
        'explain',
        'explain',
        'To make an idea clear to someone else.',
        'It starts with EX. It ends like “train”.',
        'ex-PLAIN',
      ),
      word(
        'feedback',
        'feedback',
        'Comments about what worked and what to improve.',
        'It joins the words “feed” and “back”.',
        'FEED-back',
      ),
      word(
        'deadline',
        'deadline',
        'The latest time or date to finish a task.',
        'The second half is “line”.',
        'DEAD-line',
      ),
      word(
        'feature',
        'feature',
        'A function or part of a product that people can use.',
        'It starts with FEA and ends with TURE.',
        'FEA-ture',
      ),
      word(
        'improve',
        'improve',
        'To make a result better than it was before.',
        'It starts with IM and ends with E.',
        'im-PROVE',
      ),
      word(
        'prepare',
        'prepare',
        'To get ready for a future task or event.',
        'Start with PRE, then add PARE.',
        'pre-PARE',
      ),
    ],
    advanced: [
      word(
        'collaborate',
        'collaborate',
        'To work with other people on a shared task.',
        'It begins with COLLAB and ends with ATE.',
        'col-LAB-o-rate',
      ),
      word(
        'prioritize',
        'prioritize',
        'To decide what deserves attention first.',
        'Its beginning is “prior”.',
        'pri-OR-i-tize',
      ),
      word(
        'reliable',
        'reliable',
        'Something you can depend on consistently.',
        'It starts with RE and ends with ABLE.',
        're-LI-a-ble',
      ),
      word(
        'efficient',
        'efficient',
        'Getting the needed result without wasting time or effort.',
        'It starts with EF. There are two F letters.',
        'ef-FI-cient',
      ),
      word(
        'responsibility',
        'responsibility',
        'A job or duty you have agreed to take care of.',
        'It starts with RE and ends with BILITY.',
        're-spon-si-BIL-i-ty',
      ),
      word(
        'clarification',
        'clarification',
        'An explanation that makes an unclear point easier to understand.',
        'Look for CLAR at the beginning and FICATION at the end.',
        'clar-i-fi-CA-tion',
      ),
    ],
  },
  sentence: {
    beginner: [
      sentence(
        'learning-java',
        'I am learning Java.',
        'Say what you are studying right now.',
        'Start with “I am”. Put the subject you study at the end.',
        'I am learning / Java.',
      ),
      sentence(
        'practice-english',
        'I practice English every day.',
        'Describe a regular habit.',
        'Put the action after “I”. The time phrase can go at the end.',
        'I practice English / every day.',
        ['Every day I practice English.'],
      ),
      sentence(
        'start-project',
        'We started a new project.',
        'Tell someone about a team action in the past.',
        'Start with the group, then the past-tense action.',
        'We started / a new project.',
      ),
      sentence(
        'ready-call',
        'I am ready for the call.',
        'Let someone know you are prepared to speak.',
        'Put “ready” before “for”.',
        'I am ready / for the call.',
      ),
      sentence(
        'ask-question',
        'Can I ask a question?',
        'Ask politely for a chance to speak.',
        'Start with “Can” to make it a question.',
        'Can I ask / a question?',
      ),
      sentence(
        'fixed-bug',
        'I fixed a small bug.',
        'Describe a small accomplishment.',
        'Start with the person who did the work. “Small” describes “bug”.',
        'I fixed / a small bug.',
      ),
    ],
    intermediate: [
      sentence(
        'checked-output',
        'We checked the output before sharing it.',
        'Explain the order of two actions.',
        'Put the action that happened first before “before”.',
        'We checked the output / before sharing it.',
        ['Before sharing it, we checked the output.'],
      ),
      sentence(
        'repeat-question',
        'Could you repeat the last question?',
        'Ask a speaker to say something again.',
        'Start with “Could you”. Keep “the last question” together.',
        'Could you repeat / the last question?',
      ),
      sentence(
        'reason-tests',
        'I wrote tests to catch simple mistakes.',
        'Explain why you wrote tests.',
        'The reason starts with “to catch”.',
        'I wrote tests / to catch simple mistakes.',
        ['To catch simple mistakes, I wrote tests.'],
      ),
      sentence(
        'review-help',
        'Could you review my project plan?',
        'Politely ask someone to look over your work.',
        'The object is “my project plan”.',
        'Could you review / my project plan?',
      ),
      sentence(
        'next-step',
        'Our next step is to test the app.',
        'Tell your team what comes next.',
        'Start with “Our next step”.',
        'Our next step / is to test the app.',
      ),
      sentence(
        'small-examples',
        'Small examples help me understand new ideas.',
        'Explain how you learn an unfamiliar topic.',
        'Start with what helps you, then say what it helps you do.',
        'Small examples help me / understand new ideas.',
      ),
    ],
    advanced: [
      sentence(
        'reproduce-issue',
        'I reproduced the issue before suggesting a fix.',
        'Describe a careful debugging process.',
        'Put “the issue” after “reproduced”; the suggested action comes later.',
        'I reproduced the issue / before suggesting a fix.',
        ['Before suggesting a fix, I reproduced the issue.'],
      ),
      sentence(
        'compare-options',
        'We compared both options and chose the simpler design.',
        'Say what the team compared before it chose a design.',
        'Start with what the team compared; end with what it chose.',
        'We compared both options / and chose the simpler design.',
      ),
      sentence(
        'availability',
        'I can share the results once the review is complete.',
        'Explain when someone can expect the results.',
        '“Once” introduces the condition. Start with what you can share.',
        'I can share the results / once the review is complete.',
        ['Once the review is complete, I can share the results.'],
      ),
      sentence(
        'constraints',
        'I would clarify the requirements before estimating the work.',
        'Explain what you would do before giving a time estimate.',
        'Keep “clarify the requirements” together.',
        'I would clarify the requirements / before estimating the work.',
        ['Before estimating the work, I would clarify the requirements.'],
      ),
      sentence(
        'while-testing',
        'While my teammate tested the app, I updated the documentation.',
        'Describe two things the team did at the same time.',
        '“While” starts the supporting clause. The action you took comes next.',
        'While my teammate tested the app / I updated the documentation.',
        ['I updated the documentation while my teammate tested the app.'],
      ),
      sentence(
        'tradeoff-speed',
        'The simpler approach worked well but used more memory.',
        'State a trade-off between simplicity and memory use.',
        'Put “but” between the positive result and its drawback.',
        'The simpler approach worked well / but used more memory.',
        ['The simpler approach used more memory but worked well.'],
      ),
    ],
  },
}

for (const [level] of speakingGameLevels) {
  bank.word[level].push(...extraWords[level], ...moreWords[level])
  bank.sentence[level].push(
    ...(level === 'advanced' ? advancedSentences : extraSentences[level]),
    ...moreSentences[level],
  )
}
export const gameChallenges = (mode, level) => bank[mode]?.[level] || []
export const gameModeTotal = (mode) =>
  speakingGameLevels.reduce((sum, [level]) => sum + gameChallenges(mode, level).length, 0)

export const sentenceTokens = (text) =>
  text
    .trim()
    .split(/\s+/)
    .map((token) => token.replace(/[.!?,;:]+$/, ''))

const arrangement = (mode, text) =>
  mode === 'word'
    ? Array.from(text.trim().toUpperCase())
    : sentenceTokens(text).map((token) => token.toLowerCase())

export function correctArrangement(mode, item, tokens) {
  const actual = tokens.map((token) => token.toLowerCase()).join('\0')
  return [item.answer, ...(item.also || [])].some(
    (answer) =>
      arrangement(mode, answer)
        .map((token) => token.toLowerCase())
        .join('\0') === actual,
  )
}

export function resolvedGameAnswer(mode, item, tokens) {
  if (mode === 'word') return item.answer
  return (
    [item.answer, ...(item.also || [])].find(
      (answer) =>
        arrangement(mode, answer).join('\0') === tokens.map((token) => token.toLowerCase()).join('\0'),
    ) || item.answer
  )
}

export function gameTiles(mode, item, attempt = 0) {
  const original = mode === 'word' ? arrangement(mode, item.answer) : sentenceTokens(item.answer)
  const tiles = original.map((text, index) => ({ id: index, text }))
  // Deterministic Fisher–Yates keeps the same tiles between renders.
  let state =
    Array.from(item.id).reduce(
      (hash, char) => Math.imul(hash ^ char.codePointAt(0), 16777619),
      2166136261,
    ) ^
    (attempt + 1)
  for (let i = tiles.length - 1; i > 0; i--) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    const j = Math.floor((state / 4294967296) * (i + 1))
    ;[tiles[i], tiles[j]] = [tiles[j], tiles[i]]
  }
  // Repeated letters can leave text unchanged even if tile IDs were shuffled.
  if (
    correctArrangement(
      mode,
      item,
      tiles.map((tile) => tile.text),
    )
  ) {
    for (let a = 0; a < tiles.length - 1; a++) {
      for (let b = a + 1; b < tiles.length; b++) {
        ;[tiles[a], tiles[b]] = [tiles[b], tiles[a]]
        if (
          !correctArrangement(
            mode,
            item,
            tiles.map((tile) => tile.text),
          )
        )
          return tiles
        ;[tiles[a], tiles[b]] = [tiles[b], tiles[a]]
      }
    }
  }
  return tiles
}
