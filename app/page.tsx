"use client";

import { useEffect, useMemo, useState } from "react";
import book from "./book-data.json";

const EPUB = "/대학원생을_위한_학술영어_논문작성_개정확장판.epub";
const PDF = "/대학원생을_위한_학술영어_논문작성_개정확장판.pdf";

export default function Home() {
  const [page, setPage] = useState(1);
  const [menu, setMenu] = useState(false);
  const [theme, setTheme] = useState<"paper" | "night">("paper");
  const [zoom, setZoom] = useState(1);
  const [query, setQuery] = useState("");

  useEffect(() => {
    const hash = Number(window.location.hash.replace("#page-", ""));
    if (hash >= 1 && hash <= book.pageCount) setPage(hash);
    const saved = Number(localStorage.getItem("academic-ebook-page"));
    if (!hash && saved >= 1 && saved <= book.pageCount) setPage(saved);
  }, []);

  useEffect(() => {
    localStorage.setItem("academic-ebook-page", String(page));
    window.history.replaceState(null, "", `#page-${page}`);
    document.querySelector(".reading-stage")?.scrollTo({ top: 0, behavior: "smooth" });
  }, [page]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q.length < 2 ? book.chapters : book.chapters.filter((chapter) => chapter.title.toLowerCase().includes(q));
  }, [query]);

  const currentChapter = [...book.chapters].reverse().find((chapter) => chapter.page <= page) ?? book.chapters[0];
  const progress = Math.round((page / book.pageCount) * 100);

  function openPage(next: number) {
    setPage(Math.max(1, Math.min(book.pageCount, next)));
    setMenu(false);
  }

  return (
    <div className="reader" data-theme={theme} style={{ "--zoom": zoom } as React.CSSProperties}>
      <div className="progress" aria-label={`독서 진행률 ${progress}%`}><span style={{ width: `${progress}%` }} /></div>
      <header className="topbar">
        <button className="menu-toggle" onClick={() => setMenu(true)} aria-label="목차 열기">☰</button>
        <button className="wordmark" onClick={() => openPage(1)}><strong>ACADEMIC WRITING</strong><small>대학원생 필드 가이드</small></button>
        <div className="tools">
          <button onClick={() => setZoom(Math.max(.75, zoom - .1))} aria-label="페이지 축소">−</button>
          <span>{Math.round(zoom * 100)}%</span>
          <button onClick={() => setZoom(Math.min(1.35, zoom + .1))} aria-label="페이지 확대">＋</button>
          <button onClick={() => setTheme(theme === "paper" ? "night" : "paper")} aria-label="화면 테마 전환">{theme === "paper" ? "◐" : "☀"}</button>
          <a href={EPUB} download aria-label="EPUB 내려받기">EPUB ↓</a>
        </div>
      </header>

      <aside className={`sidebar ${menu ? "open" : ""}`}>
        <div className="sidebar-head"><div><span>개정 확장판 · 75쪽</span><h2>목차</h2></div><button onClick={() => setMenu(false)} aria-label="목차 닫기">×</button></div>
        <label className="search"><span>⌕</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="장 제목 검색" aria-label="장 제목 검색" /></label>
        <nav aria-label="전자책 목차">
          {filtered.map((chapter) => <button key={chapter.id} className={currentChapter.id === chapter.id ? "active" : ""} onClick={() => openPage(chapter.page)}><span>{String(chapter.page).padStart(2, "0")}</span><strong>{chapter.title}</strong></button>)}
        </nav>
        <div className="downloads"><p>오프라인에서도 읽기</p><a href={EPUB} download><span>EPUB</span><strong>전자책 내려받기</strong> ↓</a><a href={PDF} download><span>PDF</span><strong>원본 내려받기</strong> ↓</a></div>
      </aside>
      {menu && <button className="scrim" onClick={() => setMenu(false)} aria-label="목차 닫기" />}

      <main className="reading-stage">
        <div className="chapter-label"><span>{currentChapter.title}</span><small>{progress}% 읽음</small></div>
        <figure className="paper-page">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/pages/page-${String(page).padStart(3, "0")}.jpg`} alt={`${book.title} ${page}쪽`} />
        </figure>
        <footer className="page-controls">
          <button onClick={() => openPage(page - 1)} disabled={page === 1}>← <span>이전 쪽</span></button>
          <label><span>쪽</span><input type="number" min="1" max={book.pageCount} value={page} onChange={(event) => openPage(Number(event.target.value))} /><small>/ {book.pageCount}</small></label>
          <button onClick={() => openPage(page + 1)} disabled={page === book.pageCount}><span>다음 쪽</span> →</button>
        </footer>
        <section className="book-note"><span>GRADUATE RESEARCHER&apos;S FIELD GUIDE</span><h1>{book.title}</h1><p>{book.subtitle} · {book.author}</p><div><a href={EPUB} download>EPUB로 소장하기</a><a href={PDF} download>PDF 내려받기</a></div></section>
      </main>
    </div>
  );
}
