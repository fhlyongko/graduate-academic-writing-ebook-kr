const EPUB = "대학원생을_위한_학술영어_논문작성_개정확장판.epub";
const PDF = "대학원생을_위한_학술영어_논문작성_개정확장판.pdf";

let book;
let page = 1;
let zoom = 1;

const reader = document.querySelector('.reader');
const sidebar = document.querySelector('.sidebar');
const stage = document.querySelector('.reading-stage');
const pageInput = document.querySelector('#page-input');
const pageImage = document.querySelector('.paper-page img');
const chapterLabel = document.querySelector('.chapter-label span');
const progressLabel = document.querySelector('.chapter-label small');
const progress = document.querySelector('.progress');
const progressBar = document.querySelector('.progress span');
const nav = document.querySelector('.sidebar nav');
const search = document.querySelector('.search input');

document.querySelectorAll('.epub-link').forEach(link => link.href = EPUB);
document.querySelectorAll('.pdf-link').forEach(link => link.href = PDF);

function currentChapter() {
  return [...book.chapters].reverse().find(chapter => chapter.page <= page) || book.chapters[0];
}

function openPage(next) {
  page = Math.max(1, Math.min(book.pageCount, Math.trunc(Number(next)) || 1));
  try { localStorage.setItem('academic-ebook-page', String(page)); } catch {}
  history.replaceState(null, '', `#page-${page}`);
  sidebar.classList.remove('open');
  render();
  stage.scrollTo({top: 0, behavior: 'smooth'});
}

function renderNav(query = '') {
  const q = query.trim().toLowerCase();
  const selected = currentChapter();
  nav.replaceChildren(...book.chapters.filter(chapter => q.length < 2 || chapter.title.toLowerCase().includes(q)).map(chapter => {
    const button = document.createElement('button');
    if (chapter.id === selected.id) button.className = 'active';
    button.innerHTML = `<span>${String(chapter.page).padStart(2, '0')}</span><strong></strong>`;
    button.querySelector('strong').textContent = chapter.title;
    button.addEventListener('click', () => openPage(chapter.page));
    return button;
  }));
}

function render() {
  const chapter = currentChapter();
  const percent = Math.round(page / book.pageCount * 100);
  pageInput.value = page;
  pageImage.src = `pages/page-${String(page).padStart(3, '0')}.jpg`;
  pageImage.alt = `${book.title} ${page}쪽`;
  chapterLabel.textContent = chapter.title;
  progressLabel.textContent = `${percent}% 읽음`;
  progress.setAttribute('aria-label', `독서 진행률 ${percent}%`);
  progressBar.style.width = `${percent}%`;
  document.querySelector('[data-action="prev"]').disabled = page === 1;
  document.querySelector('[data-action="next"]').disabled = page === book.pageCount;
  renderNav(search.value);
}

document.querySelector('.menu-toggle').addEventListener('click', () => sidebar.classList.add('open'));
document.querySelector('.sidebar-head button').addEventListener('click', () => sidebar.classList.remove('open'));
document.querySelector('.scrim').addEventListener('click', () => sidebar.classList.remove('open'));
document.querySelector('.wordmark').addEventListener('click', () => openPage(1));
document.querySelector('[data-action="prev"]').addEventListener('click', () => openPage(page - 1));
document.querySelector('[data-action="next"]').addEventListener('click', () => openPage(page + 1));
pageInput.addEventListener('change', event => openPage(event.target.value));
pageInput.addEventListener('keydown', event => { if (event.key === 'Enter') { event.preventDefault(); openPage(event.target.value); } });
window.addEventListener('hashchange', () => { const match = location.hash.match(/^#page-(\d+)$/); if (book && match) openPage(match[1]); });
search.addEventListener('input', event => renderNav(event.target.value));
document.querySelector('[data-action="zoom-out"]').addEventListener('click', () => { zoom = Math.max(.75, zoom - .1); reader.style.setProperty('--zoom', zoom); document.querySelector('#zoom-label').textContent = `${Math.round(zoom * 100)}%`; });
document.querySelector('[data-action="zoom-in"]').addEventListener('click', () => { zoom = Math.min(1.35, zoom + .1); reader.style.setProperty('--zoom', zoom); document.querySelector('#zoom-label').textContent = `${Math.round(zoom * 100)}%`; });
document.querySelector('[data-action="theme"]').addEventListener('click', event => { const night = reader.dataset.theme === 'night'; reader.dataset.theme = night ? 'paper' : 'night'; event.currentTarget.textContent = night ? '◐' : '☀'; });

fetch('book-data.json').then(response => {
  if (!response.ok) throw new Error(`book-data ${response.status}`);
  return response.json();
}).then(data => {
  book = data;
  const hashPage = Number(location.hash.replace('#page-', ''));
  let savedPage = 0;
  try { savedPage = Number(localStorage.getItem('academic-ebook-page')); } catch {}
  openPage(hashPage >= 1 ? hashPage : savedPage >= 1 ? savedPage : 1);
}).catch(error => {
  chapterLabel.textContent = '전자책 데이터를 불러오지 못했습니다.';
  console.error(error);
});
