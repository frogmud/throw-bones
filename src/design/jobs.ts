import { useSyncExternalStore } from 'react';
import { APPLICATIONS_MAX, STEPS, inDeckOrder, isApplication, type Application, type DesignSpec } from './spec';

/**
 * The sketches of this visitor. A job lives outside any screen, so one keeps
 * being written while the visitor asks for another or looks at a finished one.
 * Finished sketches are kept in the browser (localStorage), so a deck can open
 * in a tab of its own and follow a trade made on the front page.
 */

export interface Job {
  id: string;
  brief: string;
  state: { kind: 'working'; step: number } | { kind: 'done'; spec: DesignSpec } | { kind: 'error'; message: string };
  /** The applications in the deck. Starts as the ones the sketch suggested; one can be traded for another. */
  picked: Application[];
}

const KEY = 'throw-bones-sketches';
const KEEP = 12;
const FAILED = 'The sketch did not come back.';
// The function gives up at 105 seconds and says so. This is for an answer that never ends at all.
const GIVE_UP_MS = 125_000;

function stored(): Job[] {
  try {
    const saved = JSON.parse(window.localStorage.getItem(KEY) ?? '[]') as Job[];
    if (!Array.isArray(saved)) return [];
    return saved
      .filter((job) => job?.state?.kind === 'done' && job.state.spec?.site && job.state.spec.identity && job.state.spec.motion)
      .map((job) => ({ ...job, picked: (job.picked ?? []).filter(isApplication).slice(0, APPLICATIONS_MAX) }));
  } catch {
    return [];
  }
}

let jobs: Job[] = stored();
let offline = false;
const listeners = new Set<() => void>();
const tell = () => listeners.forEach((listener) => listener());

function publish(next: Job[]) {
  jobs = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(jobs.filter((job) => job.state.kind === 'done').slice(0, KEEP)));
  } catch {
    // Storage unavailable: the sketches last as long as the page.
  }
  tell();
}

// Another tab changed the list: take its finished sketches, keep this tab's unfinished ones.
window.addEventListener('storage', (event) => {
  if (event.key !== KEY) return;
  jobs = [...jobs.filter((job) => job.state.kind !== 'done'), ...stored()];
  tell();
});

const update = (id: string, state: Job['state'], picked?: Application[]) =>
  publish(jobs.map((job) => (job.id === id ? { ...job, state, picked: picked ?? job.picked } : job)));

function setOffline(next: boolean) {
  if (offline === next) return;
  offline = next;
  tell();
}

/** Asks the endpoint whether it can work at all. Called once, when the landing page opens. */
let asked = false;
export function checkDesk() {
  if (asked) return;
  asked = true;
  fetch('/api/design')
    .then((response) => response.json())
    .then((body) => setOffline(body?.ok !== true))
    .catch(() => setOffline(true));
}

const newId = () => Math.random().toString(36).slice(2, 10);

export function startJob(brief: string): string {
  const id = newId();
  publish([{ id, brief, state: { kind: 'working', step: 0 }, picked: [] }, ...jobs]);
  void run(id, brief);
  return id;
}

/** Asks again for a sketch that failed, in the same row. */
export function retryJob(id: string) {
  const job = jobs.find((j) => j.id === id);
  if (!job || job.state.kind !== 'error') return;
  update(id, { kind: 'working', step: 0 });
  void run(id, job.brief);
}

export const dismissJob = (id: string) => publish(jobs.filter((job) => job.id !== id));

/** Trades one application of a finished sketch for another; the deck stays the same length. */
export function swapApplication(id: string, from: Application, to: Application) {
  publish(
    jobs.map((job) =>
      job.id === id && job.picked.includes(from) && !job.picked.includes(to)
        ? { ...job, picked: inDeckOrder(job.picked.map((a) => (a === from ? to : a))) }
        : job,
    ),
  );
}

async function run(id: string, brief: string) {
  const control = new AbortController();
  const giveUp = setTimeout(() => control.abort(), GIVE_UP_MS);
  let answered = false;
  try {
    const response = await fetch('/api/design', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ brief }),
      signal: control.signal,
    });
    answered = true;
    // A refusal before the work starts is plain JSON; the work itself is a stream of lines.
    if (!response.ok || !response.body) {
      const body = await response.json().catch(() => null);
      // No answer at all, or no key behind it: the desk is out, not busy.
      if (!body?.error || response.status === 503) setOffline(true);
      update(id, { kind: 'error', message: body?.error ?? FAILED });
      return;
    }
    setOffline(false);
    const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
    let pending = '';
    let settled = false;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      pending += value;
      const lines = pending.split('\n');
      pending = lines.pop() ?? '';
      for (const line of lines) {
        if (!line.trim()) continue;
        const event = JSON.parse(line) as { step?: string; spec?: DesignSpec; error?: string };
        if (event.step) {
          const step = STEPS.findIndex((s) => s.id === event.step);
          if (step > 0) update(id, { kind: 'working', step });
        } else if (event.spec?.mark) {
          settled = true;
          const suggested = inDeckOrder([...new Set((event.spec.applications ?? []).filter(isApplication))].slice(0, APPLICATIONS_MAX));
          update(id, { kind: 'done', spec: { ...event.spec, applications: suggested } }, suggested);
        } else if (event.error) {
          settled = true;
          update(id, { kind: 'error', message: event.error });
        }
      }
    }
    if (!settled) update(id, { kind: 'error', message: FAILED });
  } catch {
    // Nothing came back at all: the desk is out. A stream that broke part way is one bad sketch.
    if (!answered && !control.signal.aborted) setOffline(true);
    update(id, { kind: 'error', message: control.signal.aborted ? 'The sketch took too long.' : FAILED });
  } finally {
    clearTimeout(giveUp);
  }
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const useJobs = () => useSyncExternalStore(subscribe, () => jobs);
export const useOffline = () => useSyncExternalStore(subscribe, () => offline);
