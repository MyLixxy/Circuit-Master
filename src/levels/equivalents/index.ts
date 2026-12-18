import type { Chapter } from '../../learning/chapter'
import { equivalent, loaded } from '../../sim/equivalents'
import { divider, fmt, port, type Lab } from './lab'
import { Lesson, build, verifyLoads } from './lesson'
import { tutorial, measure, resistance } from './tutorials'

function guided() {
  const l = new Lesson(divider(9, 300, 600, 5), 700)
  l.pick(
    'RL',
    'Prepare a new port',
    'Build a Thévenin model for this two-source circuit. Tap the load to remove it before measuring.',
    'Only RL sits outside the network. Follow the leads from A and B.',
    'The port is open. Both sources contribute to its voltage.',
    { load: undefined },
  )
  measure(l, 'thevenin')
  resistance(l, 'thevenin')
  build(l, 'thevenin', false)
  verifyLoads(l, [300, 1300])
  return l.finish('Easy', 'Replace a two-source network')
}

function concepts() {
  const l = new Lesson(divider(12, 300, 600, 10), 400)
  l.choose('Read the port', 'Is the voltage across this connected RL equal to Vth?', 1, [
    [
      'Yes, the supply stays fixed',
      'The supply fixes V1. Current through the internal resistance changes the port voltage.',
    ],
    [
      'No, RL draws current',
      'This network has positive internal resistance. Load current causes an internal voltage drop.',
    ],
  ])
  l.pick(
    'RL',
    'Prepare for Vth',
    'Remove only the component that prevents an open-port measurement.',
    'R1 and R2 belong to the original network. Trace the branch outside A–B.',
    'Removing RL leaves zero external current.',
    { load: undefined },
  )
  l.choose(
    'A virtual short',
    'In the model A and B are joined by a zero-volt meter. Which branch carries zero current?',
    2,
    [
      ['R1', 'V1 still places 12 V across R1. Its other end is now at B potential.'],
      ['I1', 'An active ideal current source maintains its specified current even at zero volts.'],
      ['R2', 'R2 spans A and B. Zero volts divided by 600 Ω gives zero current.'],
    ],
    { meter: 'mA' },
  )
  l.choose(
    'Test the resistance',
    'Remove the meter. Which simulated replacements let you find RN?',
    0,
    [
      [
        'Link V1 and open I1',
        'A link has zero voltage and a gap carries zero current. The resistors now share both nodes.',
      ],
      ['Open both', 'Opening V1 would lose the R1 path, changing the resistance.'],
      ['Link both', 'Linking I1 would bypass R2. Zero current requires an open branch.'],
    ],
    { meter: undefined, sourcesOff: true },
  )
  l.choose(
    'What stays the same?',
    'When Norton and Thévenin models are equivalent, what must match for every resistive load?',
    1,
    [
      [
        'Internal power loss',
        'The Norton resistor dissipates power even at open circuit. The Thévenin series resistor then carries no current.',
      ],
      [
        'Port voltage and load current',
        'The terminal voltage–current relation is preserved. Internal power need not match.',
      ],
    ],
  )
  return l.finish('Medium', 'Reason about the terminals')
}

function analysis(tier: 'Hard' | 'Expert' | 'Mastery') {
  const hard = tier === 'Hard',
    final = tier === 'Mastery'
  const net = hard ? divider(15, 600, 400) : final ? divider(18, 600, 300, 10, 6) : divider(10, 500, 500, 0, 5)
  const l = new Lesson(net)
  const t = equivalent(net, port, 'thevenin'),
    n = equivalent(net, port, 'norton')
  const load = hard ? 360 : final ? 550 : 750
  const prediction = loaded(net, port, load)
  const hint = hard ? 'With the port open, use the voltage divider. R2 is the lower leg.' : undefined
  if (hard) {
    l.calculate(
      'Open voltage',
      'Calculate the open-circuit voltage from A to B.',
      t.value,
      'V',
      'Multiply the supply voltage by the fraction of total series resistance below A.',
      '15 × 400 / (600 + 400) gives ' + fmt(t.value) + ' V.',
      hint,
    )
  }
  l.calculate(
    'Port resistance',
    'Calculate the equivalent resistance seen at A–B.',
    t.ohms,
    'Ω',
    'Replace ideal voltage sources with zero-volt links in the model and open any current sources. Identify the paths left across A–B.',
    'R1 and R2 become parallel. Their product divided by their sum gives ' + fmt(t.ohms) + ' Ω.',
    hard ? 'Each resistor touches A. What happens at the other end after V1 becomes a link?' : undefined,
  )
  l.calculate(
    'Short current',
    'Calculate the simulated short current from A to B in mA.',
    n.value * 1000,
    'mA',
    hard
      ? 'Divide Vth by Rth and convert A to mA.'
      : 'At VA = VB, each voltage source feeds A through its own resistor. Add the signed contributions including any current source.',
    hard
      ? '6 V / 240 Ω gives 25 mA.'
      : (final ? '30 mA from V1, 20 mA from V2 and 10 mA from I1' : '20 mA from V1 and 10 mA from V2') +
          ' give ' +
          fmt(n.value * 1000) +
          ' mA.',
  )
  if (!hard)
    l.calculate(
      'Find Vth',
      'Determine the open voltage at A relative to B.',
      t.value,
      'V',
      'A Norton source drives the whole short current through RN when the load is absent. Check the current units.',
      'IN × RN gives ' + fmt(t.value) + ' V. Neither supply alone sets the output.',
    )
  l.calculate(
    'Predict the load',
    'What current will a ' + load + ' Ω load draw from A to B in mA?',
    prediction.amps * 1000,
    'mA',
    'The load and Thévenin resistance carry the same current. Include both resistances in the denominator.',
    'The load draws ' + fmt(prediction.amps * 1000) + ' mA, giving ' + fmt(prediction.volts) + ' V across it.',
    hard ? 'IL = Vth / (Rth + RL). Convert amperes to milliamperes.' : undefined,
  )
  if (hard) return l.finish(tier, 'Calculate a loaded divider')
  if (final) {
    l.calculate(
      'Match for maximum power',
      'Choose RL in Ω that maximizes the power delivered to the load.',
      t.ohms,
      'Ω',
      'Use PL = Vth² RL / (Rth + RL)². The maximum occurs when the two positive resistances match.',
      'RL = Rth. A smaller load loses voltage, a larger one loses current.',
    )
    l.calculate(
      'Power limit',
      'Calculate the maximum load power in mW.',
      (loaded(net, port, t.ohms).volts ** 2 / t.ohms) * 1000,
      'mW',
      'A matched load receives half the open voltage. Square that voltage, divide by RL and convert W to mW.',
      '6 V across 200 Ω gives 180 mW. This is load power, not the total power drawn from the original sources.',
    )
  }
  build(l, final ? 'norton' : 'thevenin', false)
  verifyLoads(l, [load, t.ohms])
  return l.finish(tier, final ? 'Match a three-source supply' : 'Analyze two voltage sources')
}

export const equivalents: Chapter<Lab> = {
  id: '001',
  version: 1,
  title: 'Thévenin & Norton',
  reference: [
    'Vth = Voc. IN = Isc. Rth = RN = Req.',
    'Vth = IN × Req. IL = Vth / (Req + RL).',
    'Parallel paths add conductance. 1/Req = 1/R1 + 1/R2.',
    'PL = VL × IL. One ampere is 1,000 mA.',
    'Measure VA − VB. Positive load current flows from A to B. The Norton arrow feeds A from B.',
    'In the model only, replace independent voltage sources by links and current sources by gaps to find Req.',
  ],
  stages: [
    tutorial('thevenin'),
    tutorial('norton'),
    guided(),
    concepts(),
    analysis('Hard'),
    analysis('Expert'),
    analysis('Mastery'),
  ],
}
