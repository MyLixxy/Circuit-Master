import { fmt, type Lab } from './lab'

export function report(lab: Lab) {
  if (!lab.comparisons) return ''
  return (
    '<table><thead><tr><th>RL</th><th>Original</th><th>Equivalent</th></tr></thead><tbody>' +
    lab.comparisons
      .map(
        ({ ohms, original, replacement }) =>
          '<tr><th>' +
          ohms +
          ' Ω</th>' +
          [original, replacement]
            .map(({ volts, amps }) => '<td>' + fmt(volts) + ' V<br>' + fmt(amps * 1000) + ' mA</td>')
            .join('') +
          '</tr>',
      )
      .join('') +
    '</tbody></table>'
  )
}
