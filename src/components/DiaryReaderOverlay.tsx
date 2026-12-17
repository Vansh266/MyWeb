import { ArrowLeft, ArrowRight, BookOpen, ExternalLink, X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { DIARY_PAGES } from '../config/portfolio';
import { usePortfolioStore } from '../store/usePortfolioStore';

export function DiaryReaderOverlay() {
  const diaryOpen = usePortfolioStore((s) => s.diaryOpen);
  const activePageIndex = usePortfolioStore((s) => s.activePageIndex);
  const closeDiary = usePortfolioStore((s) => s.closeDiary);
  const setActivePageIndex = usePortfolioStore((s) => s.setActivePageIndex);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (diaryOpen && !dialog.open) {
      dialog.showModal();
    } else if (!diaryOpen && dialog.open) {
      dialog.close();
    }
  }, [diaryOpen]);

  useEffect(() => {
    if (!diaryOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' && activePageIndex < DIARY_PAGES.length - 1) {
        setActivePageIndex(activePageIndex + 1);
      } else if (e.key === 'ArrowLeft' && activePageIndex > 0) {
        setActivePageIndex(activePageIndex - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [diaryOpen, activePageIndex, setActivePageIndex]);

  const page = DIARY_PAGES[activePageIndex] ?? DIARY_PAGES[0];

  return (
    <dialog
      ref={dialogRef}
      className="diary-dialog"
      aria-labelledby="diary-page-title"
      onCancel={(e) => {
        e.preventDefault();
        closeDiary();
      }}
    >
      <div className="diary-paper">
        <div className="diary-topbar">
          <button
            type="button"
            className="diary-toc-btn"
            onClick={() => setActivePageIndex(0)}
            disabled={activePageIndex === 0}
          >
            <BookOpen size={15} aria-hidden="true" />
            <span>Contents</span>
          </button>

          <span className="diary-page-indicator">
            Page {activePageIndex + 1} of {DIARY_PAGES.length} · Use ← → keys
          </span>

          <button
            type="button"
            className="diary-close-btn"
            onClick={closeDiary}
            aria-label="Close diary and return to desk"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <article key={page.id} className="diary-body">
          {page.numberLabel && (
            <span className="diary-year">Chapter {page.numberLabel}</span>
          )}
          <h2 id="diary-page-title" className="diary-title">
            {page.title}
          </h2>
          {page.subtitle && <p className="diary-subtitle">{page.subtitle}</p>}
          <p className="diary-summary">{page.summary}</p>

          {/* 00. CONTENTS */}
          {page.kind === 'toc' && (
            <nav aria-label="Diary Table of Contents">
              <ol className="diary-toc-list">
                {DIARY_PAGES.map((entry, idx) => {
                  if (idx === 0) return null;
                  return (
                    <li key={entry.id}>
                      <button
                        type="button"
                        className="diary-toc-link"
                        onClick={() => setActivePageIndex(idx)}
                      >
                        <span className="toc-index">
                          {entry.numberLabel ?? `0${idx}`}
                        </span>
                        <span className="toc-name">{entry.title}</span>
                        <span className="toc-kind">{entry.subtitle}</span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </nav>
          )}

          {/* 01. PROJECTS */}
          {page.projects && (
            <div className="diary-section-stack">
              {page.projects.map((proj) => (
                <section key={proj.title} className="diary-card-item">
                  <h3 className="diary-item-heading">{proj.title}</h3>
                  <p className="diary-item-meta">{proj.role}</p>
                  <p className="diary-item-desc">{proj.description}</p>
                  <ul className="diary-tags" aria-label="Technologies">
                    {proj.technologies.map((tech) => (
                      <li key={tech} className="diary-tag">
                        {tech}
                      </li>
                    ))}
                  </ul>
                  <div className="diary-links-row">
                    {proj.githubUrl && (
                      <a
                        href={proj.githubUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="diary-external-link"
                      >
                        <span>GitHub</span>
                        <ExternalLink size={13} aria-hidden="true" />
                      </a>
                    )}
                    {proj.liveUrl && (
                      <a
                        href={proj.liveUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="diary-external-link"
                      >
                        <span>Live Demo</span>
                        <ExternalLink size={13} aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </section>
              ))}
            </div>
          )}

          {/* 02 & 03. EXPERIENCE / ACHIEVEMENTS */}
          {page.entries && (
            <div className="diary-section-stack">
              {page.entries.map((entry) => (
                <section key={entry.title} className="diary-card-item">
                  <h3 className="diary-item-heading">{entry.title}</h3>
                  {(entry.organization || entry.period) && (
                    <p className="diary-item-meta">
                      {[entry.organization, entry.period]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                  )}
                  <p className="diary-item-desc">{entry.description}</p>
                </section>
              ))}
            </div>
          )}

          {/* 04. SKILLS & TOOLS */}
          {page.skillGroups && (
            <div className="diary-section-stack">
              {page.skillGroups.map((group) => (
                <section key={group.category} className="diary-card-item">
                  <h3 className="diary-item-heading">{group.category}</h3>
                  <ul className="diary-tags">
                    {group.items.map((skill) => (
                      <li key={skill} className="diary-tag">
                        {skill}
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          )}

          {/* 05. ABOUT ME */}
          {page.highlights && page.highlights.length > 0 && (
            <ul className="diary-highlights">
              {page.highlights.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          )}

          {/* Contact links close the About Me page. */}
          {page.contacts && (
            <ul className="diary-toc-list">
              {page.contacts.map((c) => (
                <li key={c.label}>
                  <a
                    href={c.href}
                    target={c.href.startsWith('http') ? '_blank' : undefined}
                    rel={c.href.startsWith('http') ? 'noreferrer' : undefined}
                    className="diary-toc-link"
                  >
                    <span className="toc-index">{c.label}</span>
                    <span className="toc-name">{c.value}</span>
                    <ExternalLink size={14} aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </article>

        <footer className="diary-footer">
          <button
            type="button"
            className="diary-nav-btn"
            onClick={() => setActivePageIndex(Math.max(0, activePageIndex - 1))}
            disabled={activePageIndex === 0}
          >
            <ArrowLeft size={16} aria-hidden="true" />
            <span>Previous</span>
          </button>

          <button
            type="button"
            className="diary-nav-btn"
            onClick={() =>
              setActivePageIndex(
                Math.min(DIARY_PAGES.length - 1, activePageIndex + 1)
              )
            }
            disabled={activePageIndex === DIARY_PAGES.length - 1}
          >
            <span>Next</span>
            <ArrowRight size={16} aria-hidden="true" />
          </button>
        </footer>
      </div>
    </dialog>
  );
}
