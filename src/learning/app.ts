import './learning.css'
import './workbench.css'
import type { Chapter } from './chapter'
import { checkpoints } from './storage'
import { play, type Workbench } from './player'
import { equivalents } from '../levels/equivalents'
import { workbench } from '../levels/equivalents/view'
import { report } from '../levels/equivalents/report'

const query = new URLSearchParams(location.search)
const root = document.createElement('div')
root.id = 'academy'
document.body.append(root)

function register<S>(chapter: Chapter<S>, board: Workbench<S>, result: (scene: S) => string) {
  const { progress, warning, save } = checkpoints(chapter)
  const href = '?chapter=' + encodeURIComponent(chapter.id)
  const count = chapter.stages.length
  function open() {
    const stage = Number(query.get('stage')) - 1
    if (chapter.stages[stage] && stage <= progress.completed) {
      play(root, chapter, progress, board, result, stage, save, warning)
      return
    }
    document.title = chapter.title + ' · Circuit Master'
    const rows = chapter.stages.map(({ tier, title, steps }, i) => {
      const index = progress.cursors[i]
      const locked = i > progress.completed
      const action = locked
        ? 'Locked'
        : index
          ? 'Resume ' + (index + 1) + '/' + steps.length
          : i < progress.completed
            ? 'Replay'
            : 'Start →'
      const inner = `<b>${i < progress.completed ? '✓' : '0' + (i + 1)}</b>
        <span><small>${tier}</small>${title}</span><strong>${action}</strong>`
      return locked
        ? '<div aria-disabled="true">' + inner + '</div>'
        : '<a href="' + href + '&stage=' + (i + 1) + '">' + inner + '</a>'
    })
    root.innerHTML = `<section class="catalog case">
      <a href="?chapters">‹ All chapters</a>
      <h1>${chapter.title}</h1>
      <p>Chapter ${chapter.id} · ${progress.completed} of ${count} complete. Finish each stage to unlock the next.</p>
      <div class="course-list">${rows.join('')}</div>
      ${warning ? `<p id="storage">${warning}</p>` : ''}</section>`
  }
  const card = `<a href="${href}"><b>${chapter.id}</b>
    <span><small>Advanced chapter</small>${chapter.title}</span>
    <strong>${progress.completed} / ${count} ›</strong></a>`
  return { id: chapter.id, card, open }
}

const chapters = [register(equivalents, workbench, report)]
const active = chapters.find((c) => c.id === query.get('chapter'))
if (active) active.open()
else {
  document.title = 'Chapters · Circuit Master'
  root.innerHTML = `<section class="catalog case">
    <small>Circuit Master</small><h1>Choose a chapter</h1>
    <p>Start wherever you like. Your chapter progress stays in this browser.</p>
    <div class="course-list">
      <a href="./"><b>01</b><span><small>Starter workbench</small>Light the red LED</span><strong>Play ›</strong></a>
      ${chapters.map((c) => c.card).join('')}
    </div></section>`
}

// Rebuild the chapter menu after browser back/forward cache restores an older page.
window.addEventListener('pageshow', (e) => {
  if (e.persisted) location.reload()
})
