import { expect, test } from 'vitest'
import { check, readProgress, submit } from '../src/learning/chapter'
import { equivalents as chapter } from '../src/levels/equivalents'
import { displayed, reading } from '../src/levels/equivalents/lab'
import { layout } from '../src/levels/equivalents/layout'

test('the chapter is available directly while subsequent stages require mastery of earlier steps', () => {
  const p = readProgress(chapter, null)
  expect(p.completed).toBe(0)
  expect(() => submit(chapter, p, 1, 'A')).toThrow()
  expect(submit(chapter, p, 0, 'V1')).toMatch(/red post/)
  expect(p.cursors[0]).toBe(0)
  expect(submit(chapter, p, 0, 'A')).toBeUndefined()
  expect(readProgress(chapter, JSON.stringify(p)).cursors[0]).toBe(1)
  expect(readProgress(chapter, 'broken').completed).toBe(0)
  expect(readProgress(chapter, '{"completed":100,"cursors":[-1,20]}')).toEqual(readProgress(chapter, null))
})

test('both tutorials show measured values, source replacements and true two-load results', () => {
  for (const i of [0, 1]) {
    const steps = chapter.stages[i].steps
    const meters = steps.filter((s) => s.after.meter && s.before.meter !== s.after.meter)
    expect(meters.map((s) => reading(s.after))).toEqual([i ? '50 mA' : '8 V', '200 Ω'])
    expect(meters.every((s) => !s.after.load)).toBe(true)
    const passive = meters[1].after
    const net = displayed(passive, true)
    expect(net.find((e) => e.kind === 'voltage')?.value).toBe(0)
    expect(net.some((e) => e.kind === 'current')).toBe(false)
    const final = steps.at(-1)!.after
    const parts = displayed(final, false)
    expect(parts.map((e) => e.id)).toEqual(i ? ['In', 'Rn'] : ['Vth', 'Rth'])
    expect(final.comparisons?.map((r) => r.ohms)).toEqual([200, 800])
    final.comparisons?.forEach(({ ohms, matches, original }) => {
      expect(matches).toBe(true)
      expect(original.amps).toBeCloseTo((i ? 10 : 8) / (200 + ohms), 10)
    })
  }
})

test('every stage can be completed and replayed via accessible targets without losing progress', () => {
  const p = readProgress(chapter, null)
  expect(chapter.stages.map((s) => s.tier)).toEqual([
    'Tutorial',
    'Tutorial',
    'Easy',
    'Medium',
    'Hard',
    'Expert',
    'Mastery',
  ])
  for (const [i, stage] of chapter.stages.entries()) {
    for (const [j, { task, before }] of stage.steps.entries()) {
      expect(p.cursors[i]).toBe(j)
      if (task.type === 'touch') {
        expect(layout(before, false).devices.some((d) => d.id === task.target)).toBe(true)
      }
      if (task.type === 'choice') {
        task.options.forEach((o, k) => {
          if (k !== task.answer) expect(check(task, String(k))).toBe(o.why)
        })
      }
      expect(submit(chapter, p, i, 'invalid')).toBeTruthy()
      expect(p.cursors[i]).toBe(j)
      const input =
        task.type === 'touch' ? task.target : task.type === 'choice' ? String(task.answer) : task.answer.toFixed(2)
      expect(submit(chapter, p, i, input)).toBeUndefined()
    }
    expect(p.completed).toBe(i + 1)
  }
  const restored = readProgress(chapter, JSON.stringify(p))
  expect(submit(chapter, restored, 0, 'A')).toBeUndefined()
  expect(restored.completed).toBe(chapter.stages.length)
  expect(restored.cursors[0]).toBe(1)
})

test('independent calculations accept rounded answers, reject invalid numbers and explain units', () => {
  const expected = [
    [6, 240, 25, 10],
    [250, 30, 7.5, 7.5, 7.5, 250],
    [200, 60, 12, 16, 200, 180, 60, 200],
  ]
  chapter.stages.slice(-3).forEach((stage, i) => {
    const answers = stage.steps.flatMap(({ task }) => (task.type === 'number' ? [task.answer] : []))
    expect(answers).toHaveLength(expected[i].length)
    answers.forEach((n, j) => expect(n).toBeCloseTo(expected[i][j], 9))
  })
  const t = { type: 'number', unit: 'mA', answer: 100 / 3, retry: 'Review Ohm’s law.' } as const
  expect(check(t, '33,33')).toBeUndefined()
  expect(check(t, '0.033333')).toMatch(/amperes/)
  expect(check(t, '-33.33')).toMatch(/direction/)
  for (const bad of ['NaN', 'Infinity', '0x21', '33.32', '', '33.33mA']) expect(check(t, bad)).toBeTruthy()
})
