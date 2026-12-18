const query = new URLSearchParams(location.search)
if (query.has('chapters') || query.has('chapter')) {
  document.body.classList.add('learning')
  import('./learning/app')
} else import('./main')
