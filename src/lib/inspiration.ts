export interface Quote {
  prefix: string;
  emphasis: string;
  suffix: string;
  author: string;
}

/**
 * Real quotes from writers and poets in the "noticing / presence" tradition.
 * Each quote highlights one phrase via the prefix/emphasis/suffix split so the
 * underlined span lands on the load-bearing words.
 *
 * Add new quotes by appending to the array — daily rotation handles the rest.
 */
const QUOTES: Quote[] = [
  {
    prefix: "Pay attention. ",
    emphasis: "Be astonished.",
    suffix: " Tell about it.",
    author: "Mary Oliver",
  },
  {
    prefix: "",
    emphasis: "How we spend our days",
    suffix: " is how we spend our lives.",
    author: "Annie Dillard",
  },
  {
    prefix: "",
    emphasis: "Attention",
    suffix: " is the beginning of devotion.",
    author: "Mary Oliver",
  },
  {
    prefix: "",
    emphasis: "Be joyful",
    suffix: " though you have considered all the facts.",
    author: "Wendell Berry",
  },
  {
    prefix: "",
    emphasis: "Live the questions",
    suffix: " now.",
    author: "Rainer Maria Rilke",
  },
  {
    prefix: "It's not what you look at that matters, ",
    emphasis: "it's what you see",
    suffix: ".",
    author: "Henry David Thoreau",
  },
  {
    prefix: "What you seek ",
    emphasis: "is seeking you",
    suffix: ".",
    author: "Rumi",
  },
  {
    prefix: "Each day is ",
    emphasis: "a little life",
    suffix: ".",
    author: "Arthur Schopenhauer",
  },
  {
    prefix: "",
    emphasis: "Live each season",
    suffix: " as it passes.",
    author: "Henry David Thoreau",
  },
  {
    prefix: "Wherever you are, ",
    emphasis: "be all there",
    suffix: ".",
    author: "Jim Elliot",
  },
  {
    prefix: "In every walk with nature one receives ",
    emphasis: "far more than he seeks",
    suffix: ".",
    author: "John Muir",
  },
  {
    prefix: "The afternoon knows ",
    emphasis: "what the morning never suspected",
    suffix: ".",
    author: "Robert Frost",
  },
];

/**
 * Daily-stable inspiration quote. Seeded by day-of-year so a user opening
 * the dashboard multiple times in a day sees the same quote, but it changes
 * day-to-day. Same date → same quote, even across server renders.
 */
export function getTodayQuote(now: Date = new Date()): Quote {
  const start = new Date(now.getFullYear(), 0, 0);
  const dayOfYear = Math.floor((now.getTime() - start.getTime()) / 86_400_000);
  return QUOTES[dayOfYear % QUOTES.length];
}
