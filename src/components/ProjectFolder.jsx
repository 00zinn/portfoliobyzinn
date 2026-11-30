import React, { useEffect, useRef, useState, useCallback } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  ExternalLink,
  FileCode,
  Folder,
  FolderOpen,
  Github,
  X,
} from 'lucide-react';
import gsap from 'gsap';
import { LangTypeText } from './LangTypeText';

function stripForbiddenBrand(value) {
  if (typeof value !== 'string') return '';
  return value
    .replace(/\s*\(\s*win\.dev\s*\)/gi, '')
    .replace(/\bwin\.dev\b/gi, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

export function ProjectFolder({
  projects = [],
  lang = 'vi',
  labels = {},
  className = '',
}) {
  const isEn = String(lang || 'vi').toLowerCase() === 'en';

  const [isWindowOpen, setIsWindowOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);

  const flapRef = useRef(null);
  const sheetRefs = useRef([]);
  const backdropRef = useRef(null);
  const windowPanelRef = useRef(null);
  const fileItemRefs = useRef([]);
  const inspectorRef = useRef(null);

  const isClosingRef = useRef(false);
  const reducedMotionRef = useRef(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    reducedMotionRef.current = mq.matches;

    const handleMotionChange = (e) => {
      reducedMotionRef.current = e.matches;
    };

    if (mq.addEventListener) {
      mq.addEventListener('change', handleMotionChange);
    } else {
      mq.addListener(handleMotionChange);
    }

    return () => {
      if (mq.removeEventListener) {
        mq.removeEventListener('change', handleMotionChange);
      } else {
        mq.removeListener(handleMotionChange);
      }
      document.body.style.overflow = '';
    };
  }, []);

  // Hover tilt on the on-page 3D Folder
  const handleFolderMouseEnter = () => {
    if (isWindowOpen || reducedMotionRef.current) return;
    if (flapRef.current) {
      gsap.to(flapRef.current, {
        rotateX: -18,
        duration: 0.34,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    }
    const sheets = sheetRefs.current.filter(Boolean);
    sheets.forEach((sheet, idx) => {
      gsap.to(sheet, {
        y: -(6 + idx * 3),
        duration: 0.34,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    });
  };

  const handleFolderMouseLeave = () => {
    if (isWindowOpen || reducedMotionRef.current) return;
    if (flapRef.current) {
      gsap.to(flapRef.current, {
        rotateX: 0,
        duration: 0.32,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    }
    const sheets = sheetRefs.current.filter(Boolean);
    if (sheets.length > 0) {
      gsap.to(sheets, {
        y: 0,
        duration: 0.32,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    }
  };

  const openWindow = useCallback(() => {
    isClosingRef.current = false;
    setSelectedProject(null);
    setIsWindowOpen(true);

    if (!reducedMotionRef.current && flapRef.current) {
      gsap.to(flapRef.current, {
        rotateX: -28,
        duration: 0.38,
        ease: 'power3.out',
        overwrite: 'auto',
      });
    }
  }, []);

  const closeWindow = useCallback(() => {
    if (isClosingRef.current) return;
    isClosingRef.current = true;

    // Immediately restore background scroll
    document.body.style.overflow = '';

    const sheets = sheetRefs.current.filter(Boolean);
    if (flapRef.current) {
      gsap.to(flapRef.current, {
        rotateX: 0,
        duration: reducedMotionRef.current ? 0 : 0.35,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    }
    if (sheets.length > 0) {
      gsap.to(sheets, {
        y: 0,
        duration: reducedMotionRef.current ? 0 : 0.3,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    }

    if (
      reducedMotionRef.current ||
      !windowPanelRef.current ||
      !backdropRef.current
    ) {
      setIsWindowOpen(false);
      setSelectedProject(null);
      isClosingRef.current = false;
      return;
    }

    const tl = gsap.timeline({
      onComplete: () => {
        document.body.style.overflow = '';
        setIsWindowOpen(false);
        setSelectedProject(null);
        isClosingRef.current = false;
      },
    });

    tl.to(
      windowPanelRef.current,
      {
        scale: 0.9,
        opacity: 0,
        duration: 0.22,
        ease: 'power2.in',
      },
      0
    ).to(
      backdropRef.current,
      {
        opacity: 0,
        duration: 0.22,
        ease: 'power2.in',
      },
      0
    );
  }, []);

  // Body scroll lock, Escape key listener, and GSAP Desktop Window open animation
  useEffect(() => {
    if (!isWindowOpen) {
      document.body.style.overflow = '';
      return undefined;
    }

    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeWindow();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    if (reducedMotionRef.current) {
      if (backdropRef.current) gsap.set(backdropRef.current, { opacity: 1 });
      if (windowPanelRef.current) {
        gsap.set(windowPanelRef.current, { scale: 1, opacity: 1 });
      }
      return () => {
        window.removeEventListener('keydown', handleKeyDown);
        document.body.style.overflow = '';
      };
    }

    const ctx = gsap.context(() => {
      if (backdropRef.current) {
        gsap.fromTo(
          backdropRef.current,
          { opacity: 0 },
          { opacity: 1, duration: 0.28, ease: 'power2.out' }
        );
      }
      if (windowPanelRef.current) {
        gsap.fromTo(
          windowPanelRef.current,
          { scale: 0.88, opacity: 0 },
          {
            scale: 1,
            opacity: 1,
            duration: 0.45,
            ease: 'power3.out',
            clearProps: 'transform',
          }
        );
      }
    });

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
      ctx.revert();
    };
  }, [isWindowOpen, closeWindow]);

  // Animate Desktop File Grid icons (stagger: 0.06) or In-Window File Inspector on view switch
  useEffect(() => {
    if (!isWindowOpen) return undefined;

    if (!selectedProject) {
      const items = fileItemRefs.current.filter(Boolean);
      if (items.length === 0) return undefined;

      if (reducedMotionRef.current) {
        gsap.set(items, { opacity: 1, y: 0 });
        return undefined;
      }

      const ctx = gsap.context(() => {
        gsap.fromTo(
          items,
          { opacity: 0, y: 16 },
          {
            opacity: 1,
            y: 0,
            duration: 0.35,
            stagger: 0.06,
            ease: 'power2.out',
            clearProps: 'transform',
          }
        );
      });
      return () => ctx.revert();
    }

    if (inspectorRef.current) {
      if (reducedMotionRef.current) {
        gsap.set(inspectorRef.current, { opacity: 1, y: 0 });
        return undefined;
      }

      const ctx = gsap.context(() => {
        gsap.fromTo(
          inspectorRef.current,
          { opacity: 0, y: 12 },
          {
            opacity: 1,
            y: 0,
            duration: 0.32,
            ease: 'power2.out',
            clearProps: 'transform',
          }
        );
      });
      return () => ctx.revert();
    }

    return undefined;
  }, [isWindowOpen, selectedProject]);

  const countBadge = String(projects.length).padStart(2, '0');
  const pathTitleText = labels.pathTitle || 'Desktop / Projects';
  const itemsCountText = isEn
    ? `${projects.length} ${projects.length === 1 ? 'item' : 'items'}`
    : `${projects.length} ${labels.filesUnit || 'tệp'}`;
  const closeWindowAria =
    labels.closeWindowAria || (isEn ? 'Close window' : 'Đóng cửa sổ');
  const backToFilesText =
    labels.backToFiles ||
    labels.backToMenu ||
    (isEn ? 'Back' : 'Quay lại');

  const explorerPortal =
    isWindowOpen && typeof document !== 'undefined'
      ? createPortal(
          <div
            ref={backdropRef}
            role="dialog"
            aria-modal="true"
            aria-label={pathTitleText}
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                closeWindow();
              }
            }}
            className="fixed inset-0 z-[1500] flex items-center justify-center p-3 sm:p-6 backdrop-blur-md bg-black/70"
          >
            {/* OS-Style Minimalist Desktop File Explorer Window */}
            <div
              ref={windowPanelRef}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-4xl max-h-[88vh] rounded-2xl bg-[#111111] border border-white/[0.15] shadow-[0_36px_100px_rgba(0,0,0,0.92)] flex flex-col overflow-hidden text-left will-change-transform"
            >
              {/* Window Title Bar */}
              <div className="grid grid-cols-3 items-center gap-2 px-4 sm:px-5 py-3.5 bg-[#161618] border-b border-white/[0.1] shrink-0 select-none">
                {/* Left: 3 OS Window Control Buttons (Button 1 = Interactive Close) */}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={closeWindow}
                    aria-label={closeWindowAria}
                    title={closeWindowAria}
                    className="group/close inline-flex items-center justify-center w-6 h-6 -ml-1 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-white/60 cursor-pointer"
                  >
                    <span className="w-3.5 h-3.5 rounded-full bg-[#2a2a2e] group-hover/close:bg-white border border-white/25 flex items-center justify-center transition-colors">
                      <X
                        size={9}
                        strokeWidth={2.8}
                        className="text-white/80 group-hover/close:text-[#0a0a0a] transition-colors"
                      />
                    </span>
                  </button>
                  <span
                    aria-hidden="true"
                    className="w-3.5 h-3.5 rounded-full bg-[#1e1e22] border border-white/[0.14]"
                  />
                  <span
                    aria-hidden="true"
                    className="w-3.5 h-3.5 rounded-full bg-[#1e1e22] border border-white/[0.14]"
                  />
                </div>

                {/* Center: Monospace Directory Path */}
                <div className="text-center font-mono text-xs sm:text-sm font-medium text-neutral-200 tracking-wide truncate">
                  {pathTitleText}
                </div>

                {/* Right: Monospace Item Count */}
                <div className="text-right font-mono text-[11px] sm:text-xs text-neutral-400 tracking-wide truncate">
                  <LangTypeText text={itemsCountText} />
                </div>
              </div>

              {/* Scrollable Window Content Body */}
              <div className="flex-1 overflow-y-auto overscroll-contain">
                {!selectedProject ? (
                  /* Desktop File Icons Grid */
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-6 p-5 sm:p-8">
                    {projects.map((project, idx) => {
                      const rawTitle = isEn
                        ? project.titleEn || project.title
                        : project.title;
                      const title = stripForbiddenBrand(rawTitle);
                      const isComingSoon = Boolean(project.isComingSoon);
                      const statusText = isComingSoon
                        ? 'COMING SOON'
                        : 'COMPLETED';
                      const numLabel =
                        project.number || String(idx + 1).padStart(2, '0');

                      return (
                        <button
                          key={project.id || idx}
                          ref={(el) => {
                            fileItemRefs.current[idx] = el;
                          }}
                          type="button"
                          onClick={() => setSelectedProject(project)}
                          className="group flex flex-col items-center text-center rounded-xl p-4 hover:bg-white/10 focus-visible:bg-white/10 transition-colors outline-none cursor-pointer"
                        >
                          {/* Desktop File Icon Tile */}
                          <div
                            className={`relative w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-[#18181c] flex items-center justify-center mb-3.5 transition-all duration-200 group-hover:-translate-y-1 shadow-[0_10px_24px_rgba(0,0,0,0.45)] ${
                              isComingSoon
                                ? 'border border-dashed border-white/[0.24] text-neutral-400 group-hover:text-white group-hover:border-white/40'
                                : 'border border-white/[0.16] text-white group-hover:border-white/40'
                            }`}
                          >
                            <FileCode size={36} strokeWidth={1.6} />
                            <span className="absolute -top-2 -right-2 px-1.5 py-0.5 rounded-md bg-[#111111] border border-white/[0.16] font-mono text-[10px] font-semibold text-neutral-300">
                              {numLabel}
                            </span>
                          </div>

                          {/* Short Project Name */}
                          <div className="font-mono text-xs sm:text-sm font-medium text-white leading-snug line-clamp-2 max-w-[18ch]">
                            <LangTypeText text={title} />
                          </div>

                          {/* Status Pill */}
                          <span
                            className={`mt-2 px-2.5 py-0.5 rounded-full font-mono text-[10px] font-semibold tracking-wider uppercase ${
                              isComingSoon
                                ? 'bg-white/[0.04] text-neutral-400 border border-dashed border-white/[0.22]'
                                : 'bg-white text-[#0a0a0a]'
                            }`}
                          >
                            {statusText}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  /* In-Window File Preview / Inspector View */
                  (() => {
                    const modalTitle = stripForbiddenBrand(
                      isEn
                        ? selectedProject.titleEn || selectedProject.title
                        : selectedProject.title
                    );
                    const modalCategory = stripForbiddenBrand(
                      isEn
                        ? selectedProject.categoryEn || selectedProject.category
                        : selectedProject.category
                    );
                    const modalDescription = stripForbiddenBrand(
                      isEn
                        ? selectedProject.descriptionEn ||
                          selectedProject.description
                        : selectedProject.description
                    );
                    const isComingSoon = Boolean(selectedProject.isComingSoon);
                    const hasLiveUrl =
                      !isComingSoon &&
                      selectedProject.liveUrl &&
                      selectedProject.liveUrl !== '#';
                    const hasRepoUrl =
                      !isComingSoon &&
                      selectedProject.repoUrl &&
                      selectedProject.repoUrl !== '#';

                    return (
                      <div ref={inspectorRef} className="flex flex-col">
                        {/* Inspector Navigation Sub-Bar */}
                        <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3 bg-[#141417] border-b border-white/[0.08]">
                          <button
                            type="button"
                            onClick={() => setSelectedProject(null)}
                            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/[0.06] border border-white/[0.14] hover:bg-white/[0.12] hover:border-white/35 font-mono text-xs font-medium text-white transition-colors cursor-pointer"
                          >
                            <ArrowLeft size={14} />
                            <LangTypeText text={backToFilesText} />
                          </button>

                          <div className="flex items-center gap-2.5">
                            <span className="font-mono text-xs text-neutral-400">
                              {selectedProject.number || '01'}
                            </span>
                            <span
                              className={`px-2.5 py-0.5 rounded-full font-mono text-[10px] font-semibold uppercase ${
                                isComingSoon
                                  ? 'bg-white/[0.06] text-neutral-300 border border-dashed border-white/[0.22]'
                                  : 'bg-white text-[#0a0a0a]'
                              }`}
                            >
                              {isComingSoon ? 'COMING SOON' : 'COMPLETED'}
                            </span>
                          </div>
                        </div>

                        {/* File Inspector Body */}
                        <div className="p-5 sm:p-7 space-y-5">
                          {/* Preview Illustration */}
                          {!isComingSoon && selectedProject.image ? (
                            <div className="w-full max-h-64 aspect-[16/9] rounded-xl bg-[#0a0a0a] border border-white/[0.12] overflow-hidden">
                              <img
                                src={selectedProject.image}
                                alt={modalTitle}
                                className="w-full h-full object-cover"
                              />
                            </div>
                          ) : (
                            <div
                              style={{
                                backgroundImage:
                                  'linear-gradient(to right, rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.04) 1px, transparent 1px)',
                                backgroundSize: '28px 28px',
                              }}
                              className="w-full h-40 rounded-xl bg-[#0d0d0f] border border-dashed border-white/[0.16] flex flex-col items-center justify-center gap-2.5"
                            >
                              <FileCode size={32} className="text-white/40" />
                              <span className="font-mono text-xs tracking-widest text-neutral-500 uppercase">
                                COMING SOON
                              </span>
                            </div>
                          )}

                          <div>
                            {modalCategory && (
                              <div className="font-mono text-xs text-neutral-400 mb-1">
                                <LangTypeText text={modalCategory} />
                              </div>
                            )}
                            <div className="font-display text-lg sm:text-2xl font-bold text-white leading-snug">
                              <LangTypeText text={modalTitle} />
                            </div>
                          </div>

                          <p className="font-sans text-sm sm:text-base text-neutral-300 leading-relaxed">
                            <LangTypeText text={modalDescription} />
                          </p>

                          {Array.isArray(selectedProject.techStack) &&
                            selectedProject.techStack.length > 0 && (
                              <div className="pt-1">
                                <div className="font-mono text-[11px] uppercase tracking-wider text-neutral-400 mb-2.5">
                                  <LangTypeText
                                    text={
                                      labels.techStackLabel ||
                                      (isEn ? 'Tech Stack' : 'Công nghệ sử dụng')
                                    }
                                  />
                                </div>
                                <div className="flex flex-wrap gap-2">
                                  {selectedProject.techStack.map((tech) => (
                                    <span
                                      key={tech}
                                      className="px-2.5 py-1 rounded-lg bg-[#18181b] border border-white/[0.12] font-mono text-xs text-neutral-200"
                                    >
                                      {tech}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            )}

                          {/* Action Buttons */}
                          <div className="pt-4 border-t border-white/[0.1] flex flex-wrap items-center gap-3">
                            <a
                              href={hasLiveUrl ? selectedProject.liveUrl : '#'}
                              target={
                                hasLiveUrl &&
                                selectedProject.liveUrl.startsWith('http')
                                  ? '_blank'
                                  : undefined
                              }
                              rel={
                                hasLiveUrl &&
                                selectedProject.liveUrl.startsWith('http')
                                  ? 'noopener noreferrer'
                                  : undefined
                              }
                              onClick={(e) => {
                                if (!hasLiveUrl) {
                                  e.preventDefault();
                                  return;
                                }
                                if (selectedProject.liveUrl.startsWith('#')) {
                                  closeWindow();
                                }
                              }}
                              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-mono text-xs font-semibold transition-colors ${
                                hasLiveUrl
                                  ? 'bg-white text-[#0a0a0a] hover:bg-neutral-200'
                                  : 'bg-white/[0.05] text-neutral-500 border border-white/[0.1] cursor-not-allowed'
                              }`}
                            >
                              <ExternalLink size={14} />
                              <LangTypeText
                                text={
                                  labels.liveDemoBtn ||
                                  (isEn ? 'Live Demo' : 'Xem Demo')
                                }
                              />
                            </a>

                            <a
                              href={hasRepoUrl ? selectedProject.repoUrl : '#'}
                              target={hasRepoUrl ? '_blank' : undefined}
                              rel={
                                hasRepoUrl ? 'noopener noreferrer' : undefined
                              }
                              onClick={(e) => {
                                if (!hasRepoUrl) {
                                  e.preventDefault();
                                }
                              }}
                              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-mono text-xs font-medium border transition-colors ${
                                hasRepoUrl
                                  ? 'bg-[#18181b] text-white border-white/[0.16] hover:border-white/35'
                                  : 'bg-[#151517] text-neutral-500 border-white/[0.1] cursor-not-allowed'
                              }`}
                            >
                              <Github size={14} />
                              <LangTypeText
                                text={
                                  labels.githubBtn ||
                                  (isEn ? 'GitHub Repo' : 'Mã nguồn GitHub')
                                }
                              />
                            </a>
                          </div>
                        </div>
                      </div>
                    );
                  })()
                )}
              </div>
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <div className={`relative w-full flex flex-col items-center ${className}`}>
      {/* Centered On-Page 3D Minimalist Folder */}
      <div
        style={{ perspective: '1000px' }}
        className="relative flex flex-col items-center"
      >
        <button
          type="button"
          onClick={openWindow}
          onMouseEnter={handleFolderMouseEnter}
          onMouseLeave={handleFolderMouseLeave}
          aria-haspopup="dialog"
          aria-expanded={isWindowOpen}
          aria-label={pathTitleText}
          className="group relative w-64 sm:w-72 h-44 sm:h-48 mt-5 text-left outline-none focus-visible:ring-2 focus-visible:ring-white/60 rounded-2xl cursor-pointer [transform-style:preserve-3d]"
        >
          {/* Folder Top-Left Tab */}
          <div
            aria-hidden="true"
            className="absolute -top-4 left-0 w-24 sm:w-28 h-6 rounded-t-xl bg-[#141414] border-t border-x border-white/[0.16]"
          />

          {/* Folder Back Plate */}
          <div
            aria-hidden="true"
            className="absolute inset-0 rounded-2xl rounded-tl-none bg-[#111113] border border-white/[0.16] shadow-[0_24px_60px_rgba(0,0,0,0.75)]"
          />

          {/* Peeking Dark Gray File Sheets inside Slot */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-4 top-2.5 bottom-4 flex flex-col items-center"
          >
            <div
              ref={(el) => {
                sheetRefs.current[2] = el;
              }}
              className="absolute inset-x-3 top-0 h-24 rounded-xl bg-[#1c1c1e] border border-white/[0.12] -rotate-2 will-change-transform"
            />
            <div
              ref={(el) => {
                sheetRefs.current[1] = el;
              }}
              className="absolute inset-x-1.5 top-1.5 h-24 rounded-xl bg-[#202023] border border-white/[0.12] rotate-1 will-change-transform"
            />
            <div
              ref={(el) => {
                sheetRefs.current[0] = el;
              }}
              className="absolute inset-x-0 top-3 h-24 rounded-xl bg-[#242427] border border-white/[0.14] px-3.5 py-2.5 flex flex-col gap-1.5 will-change-transform"
            >
              <span className="w-12 h-1 rounded-full bg-white/20" />
              <span className="w-20 h-1 rounded-full bg-white/10" />
            </div>
          </div>

          {/* 3D Front Folder Flap */}
          <div
            ref={flapRef}
            style={{ transformOrigin: 'bottom center' }}
            className="absolute inset-x-0 bottom-0 h-[84%] rounded-2xl bg-gradient-to-b from-[#1a1a1d] to-[#141414] border border-white/[0.18] group-hover:border-white/30 transition-colors p-5 flex flex-col justify-between shadow-[0_14px_34px_rgba(0,0,0,0.65)] [backface-visibility:hidden] will-change-transform"
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-white/[0.06] border border-white/[0.12] text-white/90">
                {isWindowOpen ? <FolderOpen size={18} /> : <Folder size={18} />}
              </span>
              <span className="px-2.5 py-1 rounded-full bg-[#0d0d0e] border border-white/[0.12] font-mono text-[11px] font-semibold text-neutral-300 tracking-wider">
                {countBadge}
              </span>
            </div>

            <div className="flex items-end justify-between gap-2">
              <span className="font-mono text-sm sm:text-base font-semibold tracking-[0.14em] text-white uppercase">
                PROJECTS
              </span>
              <span
                aria-hidden="true"
                className="w-2 h-2 rounded-full bg-white/70 group-hover:bg-white transition-colors"
              />
            </div>
          </div>
        </button>
      </div>

      {explorerPortal}
    </div>
  );
}

export default ProjectFolder;
