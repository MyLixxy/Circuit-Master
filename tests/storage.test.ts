import { afterEach, expect, test, vi } from 'vitest'
import { checkpoints } from '../src/learning/storage'
import { submit } from '../src/learning/chapter'
import { equivalents as chapter } from '../src/levels/equivalents'

function memory() {
  const data = new Map<string, string>()
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => data.set(key, value),
  }
}
afterEach(() => { vi.unstubAllGlobals() })

test('saved cursors are chapter and version specific, stale tabs cannot lock later stages', () => {
  vi.stubGlobal('window', { localStorage: memory() })
  const first = checkpoints(chapter), replay = checkpoints(chapter)
  first.progress.completed = 2
  first.progress.cursors[2] = 4
  first.save(2)
  submit(chapter, replay.progress, 0, 'A')
  replay.save(0)
  expect(checkpoints(chapter).progress).toMatchObject({ completed: 2, cursors: [1, 0, 4, 0, 0, 0, 0] })
  expect(checkpoints({ ...chapter, id: '002' }).progress.completed).toBe(0)
  expect(checkpoints({ ...chapter, version: 2 }).progress.completed).toBe(0)
})

test('restricted storage falls back to the tab and reports when saving is unavailable', () => {
  vi.stubGlobal('window', {
    get localStorage() { throw Error('Restricted') },
    sessionStorage: memory(),
  })
  const run = checkpoints(chapter)
  submit(chapter, run.progress, 0, 'A')
  expect(run.save(0)).toMatch(/tab only/)
  expect(checkpoints(chapter).progress.cursors[0]).toBe(1)
  vi.stubGlobal('window', {})
  expect(checkpoints(chapter).warning).toMatch(/Enable browser storage/)
})
