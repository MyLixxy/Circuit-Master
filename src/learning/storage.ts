import { readProgress, type Chapter } from './chapter'

// Try tab-local storage when browser policy or a full quota prevents persistent saves.
export function checkpoints(chapter: Chapter<unknown>) {
  const key = 'circuit-master/' + chapter.id + '/v' + chapter.version
  let store: Storage | undefined,
    warning = '',
    raw: string | null = null
  for (const name of ['localStorage', 'sessionStorage'] as const) {
    try {
      const candidate = window[name]
      const previous = candidate.getItem(key)
      raw ??= previous
      candidate.setItem(key, previous ?? '{}')
      store = candidate
      raw = previous ?? raw
      if (name === 'sessionStorage') warning = 'Saved for this tab only.'
      break
    } catch {
      // Accessing window.localStorage itself can throw.
    }
  }
  if (!store) warning = 'Enable browser storage to save progress and unlock later stages.'
  const progress = readProgress(chapter, raw)
  function save(index: number) {
    if (store) {
      try {
        const latest = readProgress(chapter, store.getItem(key))
        latest.completed = Math.max(progress.completed, latest.completed)
        latest.cursors[index] = progress.cursors[index]
        store.setItem(key, JSON.stringify(latest))
      } catch {
        warning = 'Could not save. Check browser storage before leaving this stage.'
      }
    }
    return warning
  }
  return { progress, warning, save }
}
