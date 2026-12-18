import { submit, type Chapter, type Progress } from './chapter'

export type Workbench<S> = (root: HTMLElement, onPick: (target: string) => void) => (scene: S) => void

export function play<S>(
  root: HTMLElement,
  chapter: Chapter<S>,
  progress: Progress,
  board: Workbench<S>,
  report: (scene: S) => string,
  index: number,
  persist: (index: number) => string,
  warning: string,
) {
  const home = '?chapter=' + encodeURIComponent(chapter.id)
  const stage = chapter.stages[index]
  const { steps } = stage
  document.title = stage.title + ' · Circuit Master'
  root.innerHTML = `<div class="lab">
    <div class="lab-head">
      <a href="${home}" aria-label="All stages">‹ ${chapter.id}</a>
      <h1>${stage.title}</h1>
      <button id="notes">Notebook</button>
    </div>
    <div id="instrument"></div>
    <section class="case" id="panel">
      <div id="page">
        <div id="storage" hidden></div>
        <div class="step-line"><small></small><button id="restart">Restart</button></div>
        <progress max="${steps.length}"></progress>
        <h2></h2><p id="prompt"></p><div id="work"></div>
        <div id="feedback" role="status"></div>
        <div id="extra"></div>
      </div>
    </section>
    <div id="caution">Simulation only. Never short a real supply or connect an ammeter across it.</div>
    <dialog><form method="dialog"><button>Close</button></form><h2>Notebook</h2><div></div></dialog>
  </div>`
  const el = (id: string) => root.querySelector<HTMLElement>('#' + id)!
  const draw = board(el('instrument'), (id) => {
    if (!passed && current.task.type === 'touch') answer(id)
    else if (!passed) feedback('Use the answer controls for this step. The circuit is shown for reference.')
  })
  const meter = root.querySelector('progress')!,
    work = el('work'),
    extra = el('extra')
  let cursor = progress.cursors[index],
    current = steps[cursor],
    passed = false
  function feedback(text: string) {
    el('feedback').textContent = text
    el('feedback').className = passed ? 'good' : 'retry'
    if (text) el('feedback').scrollIntoView({ block: 'nearest' })
  }
  function answer(input: string) {
    if (passed) return
    const error = submit(chapter, progress, index, input)
    if (error) {
      feedback(error)
      return
    }
    passed = true
    save()
    draw(current.after)
    meter.value = cursor + 1
    const done = cursor + 1 === steps.length
    work.innerHTML = report(current.after)
    extra.innerHTML = ''
    if (done) {
      const next = index + 1 < chapter.stages.length
      extra.innerHTML = `<h3>✓ ${next ? 'Stage' : 'Chapter'} complete</h3>
        <a class="go" href="${home}${next ? '&stage=' + (index + 2) : ''}">${next ? 'Next stage' : 'Review chapter'} →</a>`
    } else {
      const button = document.createElement('button')
      button.className = 'go'
      button.textContent = 'Continue →'
      button.onclick = () => {
        cursor++
        show()
      }
      extra.append(button)
    }
    feedback(current.explanation)
    extra.scrollIntoView({ block: 'nearest' })
  }
  function show() {
    current = steps[cursor]
    passed = false
    meter.value = cursor
    draw(current.before)
    root.querySelector('small')!.textContent = stage.tier + '  ·  Step ' + (cursor + 1) + ' of ' + steps.length
    root.querySelector('h2')!.textContent = current.title
    el('prompt').textContent = current.prompt
    feedback('')
    work.replaceChildren()
    const task = current.task
    if (task.type === 'touch') work.innerHTML = '<div class="touch">Tap a part on the circuit</div>'
    if (task.type === 'choice')
      task.options.forEach(({ label }, i) => {
        const button = document.createElement('button')
        button.textContent = label
        button.onclick = () => answer(String(i))
        work.append(button)
      })
    if (task.type === 'number') {
      work.innerHTML = `<form><label><input inputmode="decimal" autocomplete="off" aria-label="Answer in ${task.unit}"
        placeholder="0.00" required maxlength="24"> ${task.unit}</label><button>Check</button></form>
        <div class="precision">Round to two decimal places or use the full value.</div>`
      work.querySelector('form')!.onsubmit = (event) => {
        event.preventDefault()
        answer(work.querySelector('input')!.value)
      }
    }
    extra.innerHTML = current.hint ? '<details><summary>Hint</summary><p>' + current.hint + '</p></details>' : ''
    el('page').scrollTop = 0
  }
  el('restart').onclick = () => {
    progress.cursors[index] = cursor = 0
    save()
    show()
  }
  el('notes').onclick = () => {
    const modal = root.querySelector('dialog')!
    const notes = steps.slice(0, cursor + +passed)
    modal.querySelector('div')!.innerHTML =
      '<h3>Formula reference</h3>' +
      chapter.reference.map((line) => '<p>' + line + '</p>').join('') +
      (notes.length ? '<h3>Completed steps</h3>' : '') +
      notes
        .reverse()
        .map((step) => '<p><b>' + step.title + '</b><br>' + step.explanation + '</p>')
        .join('')
    modal.showModal()
    modal.scrollTop = 0
  }
  function displayWarning(message: string) {
    el('storage').hidden = !message
    el('storage').textContent = message
  }
  function save() {
    displayWarning(persist(index))
  }
  displayWarning(warning)
  show()
}
