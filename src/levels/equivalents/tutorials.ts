import { equivalent, convert } from '../../sim/equivalents'
import { divider, fmt, port, type Form } from './lab'
import { Lesson, build, verifyLoads } from './lesson'

function disconnect(l: Lesson, form: Form) {
  const th = form === 'thevenin'
  l.pick(
    'A',
    'Find the output',
    (th
      ? 'Thévenin replaces a linear network with a voltage source and a series resistor.'
      : 'Norton replaces a linear network with a current source and a parallel resistor.') +
      ' A load sees only two terminals. Tap A, the upper output beside the load.',
    'Find the red post on the load side. The supply is internal to the network.',
    'A is the positive reference for the output voltage.',
    { probes: 'A' },
    'Look for RL at the right. Follow its upper lead.',
  )
  l.pick(
    'B',
    'Choose the return',
    'Tap B to set the return. Our voltage is VA − VB and positive load current runs from A to B.',
    'Select the lower post shared by the source and load.',
    'We want the same voltage and current at A–B for any load. In a linear network these pairs lie on a straight line. Two numbers describe it.',
    { probes: 'AB' },
  )
  l.pick(
    'RL',
    'Isolate the network',
    'Tap RL to unplug the load. ' +
      (th ? 'We want the voltage with zero external current.' : 'The virtual ammeter will replace this branch.'),
    'Leave internal components in place. Remove the resistor to the right of both posts.',
    'The load draws zero current. R1 and R2 still have an internal path, so their current can be nonzero.',
    { load: undefined },
  )
}

export function measure(l: Lesson, form: Form) {
  const th = form === 'thevenin'
  const model = equivalent(l.net, port, form)
  l.choose(
    th ? 'Measure open voltage' : 'Measure short current',
    th
      ? 'Connect a virtual voltmeter across A and B. Its ideal infinite resistance draws no current. Which meter measures Vth?'
      : 'Only in this simulation, place a zero-volt link from A to B. It measures Isc through the link. Never bridge a live physical supply with a wire or ammeter.',
    th ? 0 : 1,
    [
      [
        'Voltmeter · V',
        th
          ? 'Vth = ' + fmt(model.value) + ' V. With RL removed, Vth equals the voltage across R2.'
          : 'An ideal voltmeter leaves the port open. Isc requires zero port voltage.',
      ],
      [
        'Virtual short · mA',
        th
          ? 'This forces A and B to the same voltage. We need zero external current instead.'
          : 'Isc = IN = ' +
            fmt(model.value * 1000) +
            ' mA from A to B. R2 sees 0 V. V1 feeds 12 V / 300 Ω = 40 mA, and I1 adds 10 mA.',
      ],
      [
        'Ohmmeter · Ω',
        'This tests resistance with independent sources deactivated. Here the sources must contribute.',
      ],
    ],
    { meter: th ? 'V' : 'mA' },
  )
}

export function resistance(l: Lesson, form: Form) {
  const { ohms } = equivalent(l.net, port, form)
  l.pick(
    'V1',
    'Prepare the model',
    'Tap V1 to remove the meter and select the independent voltage source. We zero the sources in the model to isolate how much the voltage changes per ampere of load current.',
    'The voltage source is on the left. Do not remove a resistor.',
    'Deactivate means set the source value to zero. Keep the passive network intact.',
    { meter: undefined, selected: 'V1' },
  )
  l.choose(
    'Zero the voltage',
    'Choose the ideal replacement for V1 in the model. Never short a physical battery.',
    1,
    [
      ['Open gap', 'An open gap fixes current at zero and may still have voltage across it.'],
      ['0 V link', 'A zero-volt source holds both ends at the same potential. An ideal link does that.'],
    ],
    { voltageOff: true, selected: undefined },
  )
  if (l.net.some((e) => e.kind === 'current')) {
    l.pick(
      'I1',
      'Find the second source',
      'Tap the independent current source. Its current must also be set to zero.',
      'Look for I1 with an arrow. R1 and R2 remain in the network.',
      'An ideal current source specifies current regardless of its terminal voltage.',
      { selected: 'I1' },
    )
    l.choose(
      'Zero the current',
      'Which replacement forces zero current but allows a voltage across its ends?',
      0,
      [
        ['Open gap', 'An open gap carries zero current, just like a zero-ampere source.'],
        ['0 V link', 'A link allows current to flow. That is how a voltage source is deactivated.'],
      ],
      { sourcesOff: true, selected: undefined },
    )
  }
  l.choose(
    'Look into A–B',
    'Choose Ω to apply a virtual test current at the empty port. Vtest / Itest gives the resistance. In a real lab, isolate power and discharge stored energy before measuring resistance.',
    1,
    [
      ['Voltmeter · V', 'With independent sources at zero, a passive voltmeter alone supplies no test current.'],
      [
        'Ohmmeter · Ω',
        'Rth = RN = ' + fmt(ohms) + ' Ω. R1 and R2 now share both nodes, so their conductances add.',
      ],
    ],
    { sourcesOff: true, meter: 'Ω' },
  )
}

export function conversion(l: Lesson) {
  const n = equivalent(l.net, port, 'norton'),
    t = convert(n)
  l.calculate(
    'Norton → Thévenin',
    'With the load open, all source current goes through RN. Use Vth = IN × RN. Find Vth in volts.',
    t.value,
    'V',
    'Convert mA to A, then multiply by the parallel resistance in Ω.',
    fmt(n.value * 1000) + ' mA × ' + fmt(n.ohms) + ' Ω ÷ 1,000 = ' + fmt(t.value) + ' V.',
    'Resistance is unchanged by conversion.',
  )
  l.calculate(
    'Thévenin → Norton',
    'Reverse it. A simulated short puts Vth across Rth. Find IN = Vth / Rth in mA.',
    n.value * 1000,
    'mA',
    'Divide volts by ohms, then multiply by 1,000 for mA.',
    'The same port gives ' + fmt(n.value * 1000) + ' mA. The internal source changes, the load response does not.',
  )
}

export function tutorial(form: Form) {
  const th = form === 'thevenin'
  const l = new Lesson(divider(12, 300, 600, th ? 0 : 10), 400)
  disconnect(l, form)
  measure(l, form)
  resistance(l, form)
  build(l, form, true)
  if (!th) conversion(l)
  verifyLoads(l, [200, 800])
  return l.finish('Tutorial', th ? 'Thévenin’s theorem' : 'Norton’s theorem')
}
