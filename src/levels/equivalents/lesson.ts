import type { Step, Stage, Tier } from '../../learning/chapter'
import type { Network } from '../../sim/linear'
import { equivalent, verify } from '../../sim/equivalents'
import { type Lab, type Form, fmt, port } from './lab'

export class Lesson {
  scene: Lab
  steps: Step<Lab>[] = []
  constructor(
    readonly net: Network,
    load?: number,
  ) {
    this.scene = { net, load }
  }
  add(
    title: string,
    prompt: string,
    task: Step<Lab>['task'],
    explanation: string,
    change: Partial<Lab> = {},
    hint?: string,
  ) {
    const before = this.scene
    this.scene = { ...before, ...change }
    this.steps.push({ title, prompt, task, explanation, before, after: this.scene, hint })
  }
  pick(
    target: string,
    title: string,
    prompt: string,
    retry: string,
    explanation: string,
    change: Partial<Lab> = {},
    hint?: string,
  ) {
    this.add(title, prompt, { type: 'touch', target, retry }, explanation, change, hint)
  }
  choose(
    title: string,
    prompt: string,
    answer: number,
    options: [string, string][],
    change: Partial<Lab> = {},
    hint?: string,
  ) {
    this.add(
      title,
      prompt,
      { type: 'choice', answer, options: options.map(([label, why]) => ({ label, why })) },
      options[answer][1],
      change,
      hint,
    )
  }
  calculate(
    title: string,
    prompt: string,
    answer: number,
    unit: string,
    retry: string,
    explanation: string,
    hint?: string,
  ) {
    this.add(title, prompt, { type: 'number', answer, unit, retry }, explanation, {}, hint)
  }
  finish(tier: Tier, title: string): Stage<Lab> {
    return { tier, title, steps: this.steps }
  }
}

export function build(l: Lesson, form: Form, guided: boolean) {
  const series = form === 'thevenin'
  const model = equivalent(l.net, port, form)
  const name = series ? 'Thévenin' : 'Norton'
  const source = series ? 'voltage' : 'current'
  const value = series ? model.value : model.value * 1000
  const unit = series ? 'V' : 'mA'
  const resistance = model.ohms
  l.choose(
    'Choose the source',
    'Build a ' + name + ' replacement at A–B. Which source belongs in it?',
    series ? 0 : 1,
    [
      [
        'Voltage source',
        series
          ? 'An ideal voltage source sets the open voltage.'
          : 'A voltage source in series describes Thévenin. Norton starts with the short current.',
      ],
      [
        'Current source',
        series
          ? 'This would start a Norton model. Thévenin starts with open voltage.'
          : 'A current source supplies the measured short current. Its arrow points from B toward A.',
      ],
    ],
    {},
    guided ? 'Use the same quantity you measured first.' : undefined,
  )
  l.calculate(
    'Set the source',
    'Set the ' + source + ' source in ' + unit + '. ' + (guided ? 'Use the first port measurement.' : ''),
    value,
    unit,
    series
      ? 'Use the voltage at A with no load, not the supply voltage.'
      : 'Use the total current delivered into the A–B link, including every active source.',
    'The source setting is ' + fmt(value) + ' ' + unit + '.',
  )
  l.scene = { net: l.net, model, assembly: 'source' }
  l.pick(
    'source',
    'Fit the source',
    'Tap the empty source socket to install the ' +
      fmt(value) +
      ' ' +
      unit +
      ' module. ' +
      (series ? 'Its positive end will feed A through the series branch.' : 'Its arrow feeds A from B.'),
    'Choose the empty module socket on the left. A and B are external terminals.',
    'The source is seated. The internal resistance still has to be connected.',
    { assembly: 'resistor' },
  )
  l.calculate(
    'Set the resistance',
    'Choose the internal resistance in Ω.' +
      (guided ? ' Use the resistance looking into A–B with independent sources deactivated.' : ''),
    resistance,
    'Ω',
    'Exclude the load. Find the resistance seen from A–B with sources deactivated.',
    'Both equivalents use the same ' + fmt(resistance) + ' Ω port resistance.',
  )
  l.pick(
    series ? 'series' : 'parallel',
    'Wire the resistor',
    'Tap the series or parallel slot for the ' +
      fmt(resistance) +
      ' Ω resistor. ' +
      (guided
        ? series
          ? 'A series drop should reduce output voltage as load current rises.'
          : 'A parallel path should take the current the load does not draw.'
        : ''),
    series
      ? 'A parallel resistor would leave the ideal voltage fixed under load. Place it in series.'
      : 'A series resistor cannot split source current. The load and internal resistor must share both nodes.',
    series
      ? 'Current to the load now passes through the series resistor.'
      : 'The top link closes. Source current can now split between the resistor and a load.',
    { assembly: 'built' },
  )
}

export function verifyLoads(l: Lesson, loads: number[]) {
  const model = l.scene.model!
  const results = verify(l.net, port, model, loads)
  results.forEach(({ ohms, original, matches }, i) => {
    if (!matches) throw Error('Chapter equivalent fails load verification')
    l.scene = { ...l.scene, socket: ohms, load: undefined }
    l.pick(
      'RL',
      i ? 'Change the load' : 'Test the replacement',
      'Tap the load socket to connect ' + ohms + ' Ω to both circuits in turn. Compare load voltage and current.',
      'Use the rightmost socket across A–B. The internal resistor stays in place.',
      'Both deliver ' +
        fmt(original.volts) +
        ' V and ' +
        fmt(original.amps * 1000) +
        ' mA. ' +
        (i
          ? 'Two distinct points agree on the straight line V = Vth − I × Rth. The circuits agree at the port, even if internal power differs.'
          : 'One matching operating point alone does not establish equivalence. Try another load.'),
      { socket: undefined, load: ohms, comparisons: results.slice(0, i + 1) },
    )
  })
}
