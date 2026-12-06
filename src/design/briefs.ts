/** Subjects the sentence offers in its first blank, drawn at random on each visit. */
export const BRIEFS = [
  'a neighborhood bike repair shop',
  'a climate data startup',
  'a two-person pottery studio',
  'a night bakery that delivers by bicycle',
  'a public library for seeds',
  'a ferry line between two small islands',
  'a repair cafe for old radios',
  'a youth chess league',
  'a rooftop beekeeping cooperative',
  'a law firm for independent musicians',
  'a tide forecasting app for surfers',
  'a secondhand bookshop with one cat',
  'a community darkroom',
  'a soup kitchen run by retired chefs',
  'a moving company for pianos only',
  'an observatory open on cloudy nights',
  'a barber shop inside a train station',
  'a tool library for one apartment block',
  'a radio station for long-haul truckers',
  'a kite school on a windy coast',
  'a typewriter repair service',
  'a tea room that only opens when it rains',
  'a marathon for people who walk',
  'a nursery for rare houseplants',
];

/** `count` different subjects, in a random order. */
export function drawBriefs(count: number): string[] {
  const pool = [...BRIEFS];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, count);
}

