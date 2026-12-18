export type Tier = 'Tutorial' | 'Easy' | 'Medium' | 'Hard' | 'Expert' | 'Mastery'
export interface Option {
  label: string
  why?: string
}
type Task =
  | { type: 'touch'; target: string; retry: string }
  | { type: 'choice'; options: Option[]; answer: number }
  | { type: 'number'; answer: number; unit: string; retry: string }
export interface Step<Scene> {
  title: string
  prompt: string
  hint?: string
  task: Task
  explanation: string
  before: Scene
  after: Scene
}
export interface Stage<Scene> {
  title: string
  tier: Tier
  steps: readonly Step<Scene>[]
}
export interface Chapter<Scene> {
  id: string
  version: number
  title: string
  reference: string[]
  stages: readonly Stage<Scene>[]
}

export function check(task: Task, input: string): string | undefined {
  if (task.type === 'touch') return task.target === input ? undefined : task.retry
  if (task.type === 'choice') {
    if (input === String(task.answer)) return
    return task.options[Number(input)]?.why ?? 'Choose a different option.'
  }
  const raw = input.trim().replace(',', '.')
  if (!/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(raw) || !Number.isFinite(Number(raw)))
    return 'Enter a number in ' + task.unit + ' without the unit. You can use a decimal point or comma.'
  const value = Number(raw)
  if (Math.abs(value - task.answer) <= 0.005000001) return
  if (value * task.answer < 0)
    return 'Check the reference direction. Reversing the probes reverses the sign. ' + task.retry
  if (task.unit === 'mA' && Math.abs(value * 1000 - task.answer) < 0.01)
    return 'That looks like amperes. Multiply by 1,000 to express the current in mA.'
  return task.retry
}

// The cursor is the first unanswered step. A completed stage always stays unlocked,
// even while replaying it. Store cursors independently so replays cannot erase later work.
export interface Progress {
  completed: number
  cursors: number[]
}
export function readProgress(chapter: Chapter<unknown>, raw: string | null): Progress {
  let saved
  try {
    saved = JSON.parse(raw || '{}')
  } catch {
    saved = null
  }
  const stages = chapter.stages
  const n = saved?.completed
  const completed = Number.isInteger(n) && n >= 0 && n <= stages.length ? n : 0
  return {
    completed,
    cursors: stages.map(({ steps }, i) => {
      const k = saved?.cursors?.[i]
      if (i <= completed && Number.isInteger(k) && k >= 0 && k < steps.length) return k
      return 0
    }),
  }
}
export function submit<Scene>(chapter: Chapter<Scene>, progress: Progress, index: number, input: string) {
  const stage = chapter.stages[index]
  if (!stage || index > progress.completed) throw Error('Complete the preceding stage first')
  const step = progress.cursors[index]
  const error = check(stage.steps[step].task, input)
  if (error) return error
  const last = step + 1 === stage.steps.length
  progress.cursors[index] = last ? 0 : step + 1
  if (last) progress.completed = Math.max(progress.completed, index + 1)
}
