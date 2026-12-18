// Partial pivoting on an augmented MNA matrix. Mutates the rows.
export function eliminate(rows: number[][]) {
  for (let i = 0; i < rows.length; i++) {
    let pivot = i
    for (let j = i + 1; j < rows.length; j++) if (Math.abs(rows[j][i]) > Math.abs(rows[pivot][i])) pivot = j
    ;[rows[i], rows[pivot]] = [rows[pivot], rows[i]]
    const d = rows[i][i]
    if (!d) throw Error('Singular circuit')
    rows[i] = rows[i].map((v) => v / d)
    rows.forEach((r, j) => {
      if (i !== j) rows[j] = r.map((v, k) => v - r[i] * rows[i][k])
    })
  }
  return rows.map((r) => r[rows.length])
}
