/** What the design endpoint returns: a brand sketch the page draws with BONES. */

export const ACCENTS = {
  red: '#E90441',
  blue: '#3b82f6',
  cyan: '#06b6d4',
  green: '#22c55e',
  yellow: '#f3d24a',
  violet: '#c850e0',
  pink: '#ec4899',
} as const;
export type Accent = keyof typeof ACCENTS;

/**
 * Where a logo can go. The sketch carries what every one of these needs, and
 * chooses the four that suit the brand; the visitor can trade any of them for another.
 * `a` is the word as it reads in a sentence.
 */
export const APPLICATIONS = [
  { id: 'website', label: 'Website', a: 'a website' },
  { id: 'motion', label: 'Motion graphic', a: 'a motion graphic' },
  { id: 'billboard', label: 'Billboard', a: 'a billboard' },
  { id: 'station', label: 'Station poster', a: 'a station poster' },
  { id: 'building', label: 'Building sign', a: 'a building sign' },
  { id: 'wayfinding', label: 'Wayfinding', a: 'wayfinding' },
  { id: 'tower', label: 'Water tower', a: 'a water tower' },
  { id: 'livery', label: 'Livery', a: 'a van livery' },
  { id: 'shirt', label: 'T-shirt', a: 'a t-shirt' },
  { id: 'hat', label: 'Hat', a: 'a hat' },
  { id: 'tote', label: 'Tote bag', a: 'a tote bag' },
  { id: 'pins', label: 'Pins', a: 'pins' },
  { id: 'sticker', label: 'Stickers', a: 'stickers' },
  { id: 'badge', label: 'Work badge', a: 'a work badge' },
  { id: 'identity', label: 'Visual identity', a: 'a visual identity' },
] as const;
export type Application = (typeof APPLICATIONS)[number]['id'];
/** A deck shows this many. The sketch chooses them; the visitor can trade one for another. */
export const APPLICATIONS_MAX = 4;
export const isApplication = (value: unknown): value is Application => APPLICATIONS.some((a) => a.id === value);

/** Applications in the order the deck shows them. */
export const inDeckOrder = (picked: readonly Application[]): Application[] =>
  APPLICATIONS.map((a) => a.id).filter((id) => picked.includes(id));

/** How BONES is set for this brand. Every value is a step the system already has. */
export interface Theme {
  ground: 'paper' | 'ink' | 'tint';
  corners: 'sharp' | 'soft' | 'round';
  display: 'sans' | 'mono' | 'pixel';
  weight: 'light' | 'bold';
  button: 'ink' | 'accent';
}

export const LAYOUTS = ['classic', 'centered', 'split', 'index'] as const;
export type Layout = (typeof LAYOUTS)[number];

export interface DesignSpec {
  /** The brand's name, as the brief gave it or as invented for it. */
  name: string;
  /** One sentence on what the brand is. */
  descriptor: string;
  /** The mark: a whole <svg viewBox="0 0 64 64"> using only currentColor and var(--accent). */
  mark: string;
  /** Two or three sentences on the idea behind the mark. */
  rationale: string;
  accent: Accent;
  theme: Theme;
  /** The applications the sketch thinks suit this brand. */
  applications: Application[];
  /** A few words in the brand's voice, for the billboard, the poster, the van and the shirt. */
  line: string;
  /** Someone who works there, for the badge. */
  staff: { name: string; title: string };
  site: {
    layout: Layout;
    nav: string[];
    headline: string;
    sub: string;
    cta: string;
    sections: { title: string; body: string }[];
  };
  motion: {
    /** How the mark arrives. */
    move: 'draw' | 'rise' | 'pop' | 'wipe';
    tempo: 'slow' | 'brisk';
    /** A few words that land after the mark. */
    line: string;
    /** One sentence on why it moves this way. */
    note: string;
  };
  identity: {
    tone: string[];
    headline: string;
    paragraph: string;
    principles: { title: string; body: string }[];
  };
}

export const BRIEF_MAX = 300;

/** The steps the endpoint reports while a sketch is written, in order, with the words the page shows. */
export const STEPS = [
  { id: 'brief', label: 'Reading the brief' },
  { id: 'idea', label: 'Finding the idea' },
  { id: 'name', label: 'Naming it' },
  { id: 'mark', label: 'Drawing the mark' },
  { id: 'rationale', label: 'Writing down why' },
  { id: 'theme', label: 'Setting the system' },
  { id: 'applications', label: 'Choosing where it goes' },
  { id: 'rest', label: 'Making the rest' },
] as const;
