import { reviewHref } from '../utils/reviewRoutes';
import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import SealedReel from './SealedReel';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { Link } from 'react-router-dom';
import projects, { ANON_CLIENT, Project, ProjectBeat, ProjectImage, orderedProjects } from '../data/projects';
import CoverSchematic, { hasSchematic } from './CoverSchematic';
import { getHomeHref, getProjectsHref } from '../utils/homeSession';
import OverlayCard from './OverlayCard';
import LinkedInLink from './LinkedInLink';
import OutboundLink, { outboundKind } from './OutboundLink';
import { PlayDraftDownload, PlayDraftLaunch } from './PlayDraftRelease';
import { useUnlock } from '../context/UnlockContext';
import { SITE, EMAIL_HREF } from '../data/site';
import { playgroundHref, PLAYGROUND_CTA } from '../data/playground';
import { AUTHOR } from '../data/seo';
import { usePageMeta } from '../hooks/usePageMeta';
import { useReveal } from '../hooks/useReveal';
import ProjectOverview from './ProjectOverview';
import FramedViewport from './FramedViewport';
import OverlayButton from './OverlayButton';
import { ProjectContext } from './ProjectBrand';
import WheelRackLibraryTour from './WheelRackLibraryTour';
import BrandIntro from './BrandIntro';
import '../styles/styles.scss';

/* ─── Lightbox ─── */
interface LightboxState { src: string; alt: string; index: number; }

const Lightbox: React.FC<{
  images: { src: string; alt: string }[];
  current: LightboxState;
  onClose: () => void;
  onNav: (index: number) => void;
  triggerRef?: React.RefObject<HTMLElement | null>;
}> = ({ images, current, onClose, onNav, triggerRef }) => {
  const closeRef = useRef<HTMLButtonElement>(null);
  const prevRef = useRef<HTMLButtonElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);

  // Move focus to close button on open; restore to trigger on close.
  // Capture the trigger element at mount (it's stable for the lightbox's life)
  // so the cleanup doesn't read a ref that may have changed.
  useEffect(() => {
    closeRef.current?.focus();
    const trigger = triggerRef?.current;
    return () => {
      trigger?.focus();
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keyboard: Escape/Arrows + Tab trap
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      // Closes the picture only: left alone, the study's own dialog took the
      // same press and closed too.
      if (e.key === 'Escape') { e.preventDefault(); onClose(); return; }
      if (e.key === 'ArrowRight') { onNav((current.index + 1) % images.length); return; }
      if (e.key === 'ArrowLeft') { onNav((current.index - 1 + images.length) % images.length); return; }

      if (e.key === 'Tab') {
        // Collect focusable buttons inside the dialog
        const focusable: HTMLButtonElement[] = [closeRef.current!].filter(Boolean);
        if (images.length > 1) {
          if (prevRef.current) focusable.push(prevRef.current);
          if (nextRef.current) focusable.push(nextRef.current);
        }
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey) {
          if (document.activeElement === first) { e.preventDefault(); last.focus(); }
        } else {
          if (document.activeElement === last) { e.preventDefault(); first.focus(); }
        }
      }
    };
    document.addEventListener('keydown', handler);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handler);
      document.body.style.overflow = '';
    };
  }, [current.index, images.length, onClose, onNav]);

  return (
    <div
      className="cs-lightbox"
      role="dialog"
      aria-modal="true"
      aria-label="Image lightbox"
      onClick={onClose}
    >
      <OverlayButton glyph="close" label="Close lightbox" ref={closeRef} className="cs-lightbox__close" onClick={onClose} />
      <div className="cs-lightbox__content" onClick={(e) => e.stopPropagation()}>
        <img src={current.src} alt={current.alt} className="cs-lightbox__img" />
      </div>
      {images.length > 1 && (
        <>
          <OverlayButton glyph="previous" label="Previous image" ref={prevRef} className="cs-lightbox__prev" onClick={(e) => { e.stopPropagation(); onNav((current.index - 1 + images.length) % images.length); }} />
          <OverlayButton glyph="next" label="Next image" ref={nextRef} className="cs-lightbox__next" onClick={(e) => { e.stopPropagation(); onNav((current.index + 1) % images.length); }} />
          <div className="cs-lightbox__counter" aria-live="polite" aria-atomic="true">{current.index + 1} / {images.length}</div>
        </>
      )}
    </div>
  );
};


/* ─── Helpers ─── */
const allLightboxImages = (project: Project): { src: string; alt: string }[] => {
  const imgs: { src: string; alt: string }[] = [];
  const addSection = (sectionImages?: ProjectImage[]) => {
    if (sectionImages) sectionImages.forEach((img) => {
      // Skip videos — lightbox only handles images
      if (img.src && !img.isVideo) imgs.push({ src: img.src, alt: img.alt });
      if (img.publicSrc && !img.isVideo) imgs.push({ src: img.publicSrc, alt: img.publicAlt ?? img.alt });
    });
  };
  addSection(project.problemImages);
  if (project.studyHero) addSection([project.studyHero]);
  addSection(project.gapsImages);
  addSection(project.constraintsImages);
  // Approach: subsections or legacy flat images
  if (project.approachSubsections) {
    project.approachSubsections.forEach((sub) => {
      addSection(sub.images);
      addSection(sub.variants?.map((variant) => variant.image));
    });
  }
  addSection(project.approachImages);
  addSection(project.publicPlan?.images);
  addSection(project.outcomeImages);
  addSection(project.outcomeGridImages);
  return imgs.filter((img, index) => imgs.findIndex((other) => other.src === img.src) === index);
};

const SECTION_LABELS = ['Problem', 'Gaps & Opportunity', 'Constraints', 'Approach', 'Outcome'];

/**
 * Employer and product names, stripped from any copy still visible while locked.
 *
 * Gating the sections wasn't enough on its own — the problem statement and the
 * next/prev pager both name the client in their own prose. Rather than gate the
 * last readable section too (which would leave the page with nothing to index),
 * the name is swapped for a neutral stand-in and the narrative survives intact.
 */
// Only the employer's own name. "WheelRack" is deliberately NOT in here: it's a
// publicly launched product at wheelrack.com, so redacting it would mangle
// titles and page identity to hide something that isn't hidden.
const CLIENT_PATTERN = /\bTire\s?Rack(?:’s|'s)?/g;

// ANON_CLIENT, the descriptor that stands in for the client on a locked page,
// now lives in data/projects.ts so the homepage navigator can use the same one.

const redactClient = (text: string, locked: boolean): string => {
  if (!locked) return text;
  return text.replace(CLIENT_PATTERN, (match) =>
    /(’s|'s)$/.test(match) ? 'the client’s' : 'the client'
  );
};


/**
 * Stands in for the gated middle of a locked case study.
 *
 * The problem and the outcome stay readable — those are the parts worth finding
 * in search, and they say enough to be worth the click. What sits between them
 * is the process: how the constraints were read, what the approach was, the
 * component work. That's the employer's, not the portfolio's, so it's the part
 * that locks.
 *
 * Rendered identically at prerender time, so a crawler sees exactly what a
 * logged-out visitor sees. No cloaking.
 */
const CaseStudyLocked: React.FC<{ onUnlock: () => void }> = ({ onUnlock }) => (
  <section className="cs__section cs__locked">
    <div className="cs__locked-inner">
      <span className="cs__locked-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"
             strokeLinecap="round" strokeLinejoin="round">
          <rect x="4" y="10.5" width="16" height="10.5" rx="2" />
          <path d="M8 10.5V7a4 4 0 0 1 8 0v3.5" />
        </svg>
      </span>
      <h2 className="cs__locked-heading">Detailed case study available on request</h2>
      <p className="cs__locked-body">
        This overview is public. Project screens and implementation details are password
        protected because they include employer or client work.
      </p>
      <div className="cs__locked-actions">
        <a href={`${EMAIL_HREF}?subject=${encodeURIComponent('Case study access')}`} className="cs__locked-request">
          Request access
        </a>
        <button type="button" className="cs__locked-action" onClick={onUnlock}>
          Enter password
        </button>
      </div>
    </div>
  </section>
);

/**
 * The beat — the one full-bleed moment a study earns. Mother-style scale
 * courage for a metric, COLLINS-style evidence for an artifact; either way it
 * breaks the reading column exactly once, directly after the explanation that
 * earned it. Deliberately not a `.cs__section`: it doesn't count in the
 * numbering, doesn't scroll-reveal, and needs no motion at all.
 */
const CaseStudyBeat: React.FC<{ beat: ProjectBeat }> = ({ beat }) => {
  if (beat.kind === 'metric' && beat.value) {
    return (
      <aside className="cs__beat cs__beat--metric">
        <p className="cs__beat-value">{beat.value}</p>
        {beat.label && <p className="cs__beat-label">{beat.label}</p>}
        {beat.context && <p className="cs__beat-context">{beat.context}</p>}
      </aside>
    );
  }
  if (beat.kind === 'image' && beat.src) {
    return (
      <figure className="cs__beat cs__beat--image">
        <img src={beat.src} alt={beat.alt ?? ''} loading="lazy" />
        {beat.caption && <figcaption className="cs__beat-caption">{beat.caption}</figcaption>}
      </figure>
    );
  }
  return null;
};

/* ─── Section Image Renderer ─── */
// Muted autoplay loop clip with a pause/play control (WCAG 2.2.2).
const InlineVideo: React.FC<{ src: string; poster?: string; alt: string }> = ({ src, poster, alt }) => {
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = React.useState(true);

  const toggle = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play();
      setPlaying(true);
    } else {
      v.pause();
      setPlaying(false);
    }
  };

  return (
    <>
      <video
        ref={videoRef}
        src={src}
        poster={poster}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        aria-label={alt}
      />
      <button
        type="button"
        className="cs__video-toggle"
        onClick={toggle}
        aria-label={playing ? 'Pause video' : 'Play video'}
      >
        {playing ? (
          <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" focusable="false">
            <rect x="2.5" y="2" width="3" height="10" rx="1" fill="currentColor" />
            <rect x="8.5" y="2" width="3" height="10" rx="1" fill="currentColor" />
          </svg>
        ) : (
          <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" focusable="false">
            <path d="M3.5 2.2v9.6a.6.6 0 0 0 .92.5l7.2-4.8a.6.6 0 0 0 0-1l-7.2-4.8a.6.6 0 0 0-.92.5z" fill="currentColor" />
          </svg>
        )}
      </button>
    </>
  );
};

const ArtifactImage: React.FC<{ image: ProjectImage; priority?: boolean }> = ({ image, priority }) => {
  const crop = image.crop;
  return crop ? (
    <span className="cs__artifact-crop" style={{ aspectRatio: `${crop.width} / ${crop.height}` }}>
      <img width={crop.sourceWidth} height={crop.sourceHeight} src={image.src} alt={image.alt} loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : undefined}
        style={{ width: `${crop.sourceWidth / crop.width * 100}%`, height: 'auto', left: `${-crop.x / crop.width * 100}%`, top: `${-crop.y / crop.height * 100}%` }} />
    </span>
  ) : <img src={image.src} alt={image.alt} loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : undefined} />;
};

const SectionImages: React.FC<{
  images: ProjectImage[];
  allImages: { src: string; alt: string }[];
  onOpen: (src: string, alt: string, index: number, trigger?: HTMLElement | null) => void;
  isUnlocked?: boolean;
  onOverlayClick?: () => void;
  /** Whole study is gated — render no imagery at all, not even the safe frames. */
  locked?: boolean;
}> = ({ images: rawImages, allImages, onOpen, isUnlocked, onOverlayClick, locked }) => {
  const reduceMotion = useReducedMotion();
  // A figure with a `publicSrc` shows that portfolio-owned drawing until the
  // study is unlocked, then the employer artifact it stands for. The drawing
  // keeps the section readable for a locked visitor without putting the
  // artifact at a public URL ahead of the gate.
  const images = (rawImages || []).map((img) =>
    !isUnlocked && img.publicSrc
      ? { ...img, src: img.publicSrc, alt: img.publicAlt ?? img.alt, caption: img.publicCaption ?? img.caption }
      : img
  );
  if (locked) return null;
  if (!images || images.length === 0) return null;

  const findGlobalIndex = (src: string) => allImages.findIndex((img) => img.src === src);

  const shouldSkipImage = (img: ProjectImage): boolean => {
    // Skip overlay images without src when unlocked
    return !!(img.isOverlay && !img.src && isUnlocked);
  };

  const renderImg = (img: ProjectImage) => {
    // Show overlay card if locked
    if (img.isOverlay && img.overlayText && !isUnlocked) {
      return <OverlayCard text={img.overlayText} altText={img.alt} onClick={onOverlayClick} />;
    }
    // Skip rendering overlay images that don't have a src (when unlocked)
    if (shouldSkipImage(img)) {
      return null;
    }
    // Inline video — short prototype clips, muted autoplay loop (NOT clickable)
    if (img.isVideo) {
      // Reduced motion: show the poster still instead of autoplaying motion
      if (reduceMotion && img.videoPoster) {
        const stillEl = <img src={img.videoPoster} alt={img.alt} />;
        return img.mobile ? (
          <div className="cs__phone-frame cs__phone-frame--video">
            <div className="cs__phone-notch" />
            {stillEl}
          </div>
        ) : (
          <div className="cs__img-wrap cs__img-wrap--video">{stillEl}</div>
        );
      }
      const videoEl = <InlineVideo src={img.src!} poster={img.videoPoster} alt={img.alt} />;
      return img.mobile ? (
        <div className="cs__phone-frame cs__phone-frame--video">
          <div className="cs__phone-notch" />
          {videoEl}
        </div>
      ) : (
        <div className="cs__img-wrap cs__img-wrap--video">{videoEl}</div>
      );
    }
    // A full-page board inside a scrolling viewport; the image inside opens full.
    if (img.frame) {
      return <FramedViewport kind={img.frame} src={img.src!} alt={img.alt} />;
    }
    // Render actual images — wrapped in a button for keyboard accessibility
    if (img.mobile) {
      return (
        <button
          type="button"
          className="cs__phone-frame"
          aria-label={`Open ${img.alt} at full size`}
          onClick={(e) => onOpen(img.src!, img.alt, findGlobalIndex(img.src!), e.currentTarget)}
        >
          <div className="cs__phone-notch" />
          <img src={img.src} alt="" loading="lazy" />
        </button>
      );
    }
    return (
      <button
        type="button"
        className="cs__img-wrap"
        aria-label={`Open ${img.alt} at full size`}
        onClick={(e) => onOpen(img.src!, img.alt, findGlobalIndex(img.src!), e.currentTarget)}
      >
        <ArtifactImage image={img} />
        <span className="cs__zoom-hint">&#x26F6; View full</span>
      </button>
    );
  };

  const elements: React.ReactNode[] = [];
  let i = 0;
  while (i < images.length) {
    const img = images[i];
    if (shouldSkipImage(img)) {
      i++;
      continue;
    }
    if (img.layout === 'full') {
      // Optional width constraint — small marks/icons that shouldn't fill the column
      const constrainedStyle = img.maxWidth ? { maxWidth: img.maxWidth, margin: '0 auto' } : undefined;
      elements.push(
        <figure
          key={i}
          className={`cs__figure cs__figure--full${img.mobile ? ' cs__figure--mobile' : ''}${img.maxWidth ? ' cs__figure--constrained' : ''}`}
          style={constrainedStyle}
        >
          {renderImg(img)}
          {img.caption && <figcaption className="cs__caption">{img.caption}</figcaption>}
        </figure>
      );
      i++;
    } else {
      const next = images[i + 1];
      if (next && next.layout === 'half' && !shouldSkipImage(next)) {
        elements.push(
          <div key={i} className="cs__image-pair">
            <figure className={`cs__figure cs__figure--half${img.mobile ? ' cs__figure--mobile' : ''}`}>
              {renderImg(img)}
              {img.caption && <figcaption className="cs__caption">{img.caption}</figcaption>}
            </figure>
            <figure className={`cs__figure cs__figure--half${next.mobile ? ' cs__figure--mobile' : ''}`}>
              {renderImg(next)}
              {next.caption && <figcaption className="cs__caption">{next.caption}</figcaption>}
            </figure>
          </div>
        );
        i += 2;
      } else {
        elements.push(
          <figure key={i} className={`cs__figure cs__figure--half cs__figure--solo${img.mobile ? ' cs__figure--mobile' : ''}`}>
            {renderImg(img)}
            {img.caption && <figcaption className="cs__caption">{img.caption}</figcaption>}
          </figure>
        );
        i++;
      }
    }
  }
  return <div className="cs__section-images">{elements}</div>;
};

const ArtifactSequence: React.FC<{
  variants: NonNullable<NonNullable<Project['approachSubsections']>[number]['variants']>;
  allImages: { src: string; alt: string }[];
  onOpen: React.ComponentProps<typeof SectionImages>['onOpen'];
  caption?: string;
}> = ({ variants, allImages, onOpen, caption }) => {
  const [selected, setSelected] = useState(0);
  return (
    <div className="cs__artifact-sequence">
      <p className="cs__caption">{caption ?? 'Explore the designed component states'}</p>
      <div className="cs__artifact-controls" role="group" aria-label="Product component states">
        {variants.map((variant, index) => (
          <button key={variant.label} type="button" aria-pressed={selected === index} onClick={() => setSelected(index)}>
            {variant.label}
          </button>
        ))}
      </div>
      <div aria-live="polite" aria-atomic="true">
        <SectionImages images={[variants[selected].image]} allImages={allImages} onOpen={onOpen} />
      </div>
    </div>
  );
};

/* ─── Main Component ─── */
interface CaseStudyPageProps {
  slug: string;
  detailOnly?: boolean;
}

/**
 * The results grid and its qualifying note.
 *
 * Pulled out of the Outcome section because it has to render on both sides of
 * the password gate. Employer studies used to lock sections 02-05 wholesale,
 * which took the metrics with them — so a visitor arriving from LinkedIn saw a
 * homepage card advertising "+50% conversion lift", clicked it, and hit a wall
 * where the number should have been. The gate was scoped to `stream`, not to
 * sensitivity: if a figure is safe enough to publish on the card, it is safe on
 * the page. What stays gated is what the gate was actually for — client
 * imagery, process detail, live URLs, and the named client.
 *
 * That last one is why this runs redactClient over the note and the metric
 * strings. It did not, and WheelRack's outcomeNote names the client outright —
 * so a locked page anonymised the header to ANON_CLIENT and then printed the
 * real name two paragraphs below it.
 *
 * Takeaways render here too, beneath the note, for the same reason: on a
 * locked study they are the only place a visitor meets a decision behind the
 * numbers. Same redaction, no heading.
 */
const OutcomeMetrics: React.FC<{ project: Project; locked: boolean }> = ({ project, locked }) => (
  <>
              <div className="cs__results-grid">
                {project.metrics.map((metric) => (
                  <div key={metric.label} className="cs__result-card">
                    <span className="cs__result-value">{redactClient(metric.value, locked)}</span>
                    <span className="cs__result-label">{redactClient(metric.label, locked)}</span>
                  </div>
                ))}
              </div>
              {(project.outcomeNote || project.resultsNote) && (
                <p className="cs__results-note">
                  {redactClient(project.outcomeNote || project.resultsNote || '', locked)}
                </p>
              )}
              {project.takeaways && project.takeaways.length > 0 && (
                <ul className="cs__takeaways">
                  {project.takeaways.map((item, i) => (
                    <li key={i}>{redactClient(item, locked)}</li>
                  ))}
                </ul>
              )}
  </>
);

const CaseStudyPage: React.FC<CaseStudyPageProps> = ({ slug, detailOnly = false }) => {
  const projectIndex = projects.findIndex((p) => p.slug === slug);
  const project = projects[projectIndex];

  // Match the prerendered directory URL in the canonical and sitemap.
  const pageUrl = `${SITE.portfolioUrl}/work/${slug}/`;
  const socialImage = `${SITE.portfolioUrl}/images/social/cs-${slug}.jpg`;
  usePageMeta(
    project
      ? {
          title: `${project.seoTitle ?? project.title} | Ryan DeBoer`,
          description: project.summary,
          canonical: pageUrl,
          ogImage: socialImage,
          ogType: 'article',
          jsonLd: {
            '@context': 'https://schema.org',
            '@type': 'CreativeWork',
            '@id': `${pageUrl}#project`,
            name: project.seoTitle ?? project.title,
            headline: project.title,
            description: project.summary,
            url: pageUrl,
            image: socialImage,
            temporalCoverage: project.year,
            keywords: project.tags,
            creator: AUTHOR,
            author: AUTHOR,
          },
        }
      : { title: 'Case study | Ryan DeBoer' },
    undefined,
    !detailOnly
  );

  const [lightbox, setLightbox] = useState<LightboxState | null>(null);
  const [thesisRef, thesisVisible] = useReveal<HTMLDivElement>(0.3);
  // The reel, so a brand intro (BrandIntro) can start it as its plate lifts.
  const reelRef = useRef<HTMLVideoElement>(null);

  // One unlock covers every protected surface on the site — the password gates
  // the person, not the page. A direct visit to a locked study shows its public
  // view without a prompt; the prompt is raised by a reading link
  // (usePanelNavigation) and drawn by UnlockChrome. Here a locked overlay only
  // needs to be able to open it.
  const { unlocked: isUnlocked, openPrompt } = useUnlock();

  // Employer/client studies gate their middle sections and all imagery. The
  // self-built work is Ryan's to publish, so it never locks.
  const locked = !isUnlocked && project?.stream === 'professional';

  // Scroll-reveal for content sections — extends the homepage's 520ms reveal
  // grammar to the case-study pages (they previously rendered flat). Each
  // section fades up once as it enters the viewport; reduced-motion renders
  // everything settled immediately. No markup changes — sections are queried.
  useEffect(() => {
    const sections = Array.from(
      document.querySelectorAll<HTMLElement>('.cs .cs__section')
    );
    if (sections.length === 0) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      sections.forEach((s) => s.classList.add('cs__section--in'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('cs__section--in');
            observer.unobserve(entry.target);
          }
        });
      },
      // Low threshold — sections are tall; a sliver entering should reveal them
      { threshold: 0.05, rootMargin: '0px 0px -8% 0px' }
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, [slug, isUnlocked]);

  const handleOverlayClick = () => {
    if (!isUnlocked) openPrompt();
  };

  const lbTriggerRef = useRef<HTMLElement | null>(null);
  const lbImages = useMemo(() => project ? allLightboxImages(project) : [], [project]);
  const openLightbox = useCallback((src: string, alt: string, index: number, trigger?: HTMLElement | null) => {
    // Stash the triggering element so focus can return to it when the lightbox closes.
    lbTriggerRef.current = trigger ?? null;
    setLightbox({ src, alt, index });
  }, []);
  const closeLightbox = useCallback(() => setLightbox(null), []);
  const navLightbox = useCallback((index: number) => {
    const img = lbImages[index];
    if (img) setLightbox({ src: img.src, alt: img.alt, index });
  }, [lbImages]);

  if (!project) {
    return (
      <div className="cs">
        <div className="cs__container">
          <p>Project not found.</p>
          <Link to={getProjectsHref()} className="cs__back">&larr; Back to all work</Link>
        </div>
      </div>
    );
  }

  // "Next project" cycles through visible projects only, so a hidden,
  // direct-link-only case study is never surfaced via the bottom nav of a
  // public project, and in WORK_ORDER, so the pager walks the same sequence
  // the homepage and the navigator show.
  const visibleProjects = orderedProjects();
  const visibleIndex = visibleProjects.findIndex((p) => p.slug === project.slug);
  const nextProject: Project | undefined =
    visibleIndex >= 0
      ? visibleProjects[(visibleIndex + 1) % visibleProjects.length]
      : undefined;
  const prevProject: Project | undefined =
    visibleIndex >= 0
      ? visibleProjects[(visibleIndex - 1 + visibleProjects.length) % visibleProjects.length]
      : undefined;

  if (project.overview && !locked && !detailOnly) {
    return <ProjectOverview project={project} />;
  }

  return (
    <article className={`cs${detailOnly ? ' cs--detail-only' : ''}`}>
      {/* Fixed nav */}
      {!detailOnly && <nav className="cs__nav" aria-label="Case study">
        <Link to={getHomeHref()} className="cs__nav-logo">Ryan DeBoer</Link>
        <Link to={getProjectsHref()} className="cs__nav-back">&larr; All Projects</Link>
      </nav>}

      <div className="cs__container">
        {!detailOnly && <>
        {/* ==================== Header ==================== */}
        <header className="cs__header">
          <span className="cs__eyebrow">
            Case Study
            {project.stream && (
              <span className={`cs__stream-chip cs__stream-chip--${project.stream} bracketed`}>
                {project.stream === 'professional' ? 'Shipped' : 'Self-Built'}
              </span>
            )}
            {project.stream && (
              <span className="cs__stream-name">
                {project.stream === 'professional'
                  ? 'Professional & Published'
                  : 'Passion-Driven Self Creation'}
              </span>
            )}
          </span>
          {/* The client is the thing under NDA — withheld until unlock. Every
              seoTitle is already client-neutral, so nothing indexable is lost. */}
          <span className="cs__client">
            {locked ? ANON_CLIENT : project.client}
          </span>
          <h1 className="cs__title">{project.title}</h1>
          {project.thesis && (
            <div ref={thesisRef} className={`cs__thesis${thesisVisible ? ' is-visible' : ''}`}>
              <p className="cs__thesis-text">{redactClient(project.thesis, locked)}</p>
            </div>
          )}
          {project.context && (
            <ProjectContext project={project} locked={locked} className="cs__context">
              {locked && project.publicContext ? project.publicContext : redactClient(project.context, locked)}
            </ProjectContext>
          )}
          {project.summary && (
            <p className="cs__summary">{redactClient(project.summary, locked)}</p>
          )}
          {!locked && project.ownership && <p className="cs__ownership">{project.ownership}</p>}
          {project.slug === 'playdraft' && <PlayDraftLaunch />}
          <div className="cs__tags">
            {project.tags.map((tag) => (
              <span key={tag} className="cs__tag">{tag}</span>
            ))}
          </div>
        </header>

        {project.publicPreview && (
          <figure className="cs__featured-image" style={{ maxWidth: project.publicPreview.maxWidth, margin: '0 auto' }}>
            <img src={project.publicPreview.src} alt={project.publicPreview.alt} />
            <figcaption className="cs__caption">{project.publicPreview.caption}</figcaption>
          </figure>
        )}

        {/* ==================== Featured Image (optional) ==================== */}
        {/* Opener studies keep the visual thread from the index: the card the
            visitor clicked becomes the frame that opens. Unlocked, the plate
            resolves into the real media within 700ms of arrival — pure CSS,
            pointer-events none, so it never blocks a click or a scroll.
            Reduced motion arrives resolved. The corner tab keeps the working
            one glance away after the resolve. */}
        {/* A study with a sealed reel shows its public reel while locked and the
            sealed one, the real components, once the password opens it. */}
        {project.sealedReel && project.featuredReel && (
          <SealedReel reel={project.featuredReel} sealed={project.sealedReel} locked={locked} />
        )}
        {!locked && !project.sealedReel && project.featuredReel && (
          <figure className="cs__featured-image cs__featured-image--video">
            {/* The brand plate draws in over the reel's poster, then the reel
                starts muted; without the plate the reel waits to be played. */}
            <div className="cs__reel">
              <video
                ref={reelRef}
                src={project.featuredReel.src}
                poster={project.featuredReel.poster}
                aria-label={project.featuredReel.alt}
                controls
                playsInline
                preload={project.reelIntro ? 'auto' : 'metadata'}
              >
                {project.featuredReel.captions && <track kind="captions" src={project.featuredReel.captions} srcLang="en" label="English" />}
              </video>
              {project.reelIntro && (
                <BrandIntro brand={project.reelIntro} onDone={() => {
                  const v = reelRef.current;
                  if (!v) return;
                  v.muted = true;
                  v.play()?.catch(() => {});
                }} />
              )}
            </div>
            {project.featuredReel.caption && (
              <figcaption className="cs__caption">{project.featuredReel.caption}</figcaption>
            )}
          </figure>
        )}
        {!locked && project.studyHero && (
          <figure className="cs__featured-image cs__featured-image--artifact">
            <ArtifactImage image={project.studyHero} priority />
            <figcaption className="cs__caption">{project.studyHero.caption}</figcaption>
          </figure>
        )}
        {!locked && !project.studyHero && !project.featuredReel && project.featured && (
          <div
            className={`cs__featured-image${
              project.openerSchematic && hasSchematic(project.slug) ? ' cs__featured-image--opener' : ''
            }`}
          >
            {/* Above-the-fold hero image — prioritize as the likely LCP element. */}
            <img src={project.featured} alt={project.title} fetchPriority="high" />
            {project.openerSchematic && hasSchematic(project.slug) && (
              <>
                <div className="cs__opener-plate" aria-hidden="true">
                  <CoverSchematic slug={project.slug} />
                </div>
                <div className="cs__opener-tab" aria-hidden="true">
                  <CoverSchematic slug={project.slug} />
                </div>
              </>
            )}
          </div>
        )}
        {/* Locked opener studies had no featured frame at all — the plate is
            pure gain: the study opens drawn, never absent. Annotations render
            resolved here; at page scale they are content, not a hover reward. */}
        {locked && project.openerSchematic && hasSchematic(project.slug) && (
          <div className="cs__featured-image cs__featured-image--plate" aria-hidden="true">
            <CoverSchematic slug={project.slug} />
          </div>
        )}

        {/* ==================== Meta Bar (horizontal) ==================== */}
        <div className="cs__meta-bar">
          <div className="cs__meta-item">
            <span className="cs__meta-label">Role</span>
            <span className="cs__meta-value">{project.role}</span>
          </div>
          <div className="cs__meta-item">
            <span className="cs__meta-label">Tools</span>
            <span className="cs__meta-value">{project.tools.join(', ')}</span>
            <Link to="/talent-tree/" className="cs__meta-link">Where these sit in my skill tree <span aria-hidden="true">→</span></Link>
          </div>
          <div className="cs__meta-item">
            <span className="cs__meta-label">Timeline</span>
            <span className="cs__meta-value">{project.timeline}</span>
          </div>
          <div className="cs__meta-item">
            <span className="cs__meta-label">Year</span>
            <span className="cs__meta-value">{project.year}</span>
          </div>
        </div>

        </>}

        {/* ==================== NEW SECTION LAYOUT ==================== */}
        {/* The only case-study layout. The pre-2026 "Brief / Challenge /
            Solution" arm lived here behind a `hasNewFormat` ternary until the
            last project migrated; it had been unreachable ever since, which is
            the worst state for a branch to be in — still compiled, still read
            during every edit, never rendered. */}
          <>
            {/* --- 01 Problem --- */}
            {project.problem && project.problem.length > 0 && (
              <section className="cs__section">
                <div className="cs__section-header">
                  <span className="cs__section-number">01</span>
                  <span className="cs__micro-label">The Problem</span>
                  <h2 className="cs__section-heading">{project.compactStory ? 'The dealer experience' : SECTION_LABELS[0]}</h2>
                  {project.annotations?.problem && (
                    <p className="cs__section-aside">{project.annotations.problem}</p>
                  )}
                </div>
                {project.problemPunch && (
                  <p className="cs__punch">{redactClient(project.problemPunch, locked)}</p>
                )}
                <ul className="cs__section-bullets">
                  {project.problem.map((item, i) => (
                    <li key={i}>{redactClient(item, locked)}</li>
                  ))}
                </ul>
                <SectionImages images={project.problemImages || []} allImages={lbImages} onOpen={openLightbox} isUnlocked={isUnlocked} onOverlayClick={handleOverlayClick} locked={locked} />
              </section>
            )}

            {/* --- 02–05: process AND outcome. Locked on employer/client studies.
                    The outcome carries live client URLs, partner-adoption figures,
                    and the metrics — the parts a client is least likely to want
                    public — so it locks with the rest. --- */}
            {locked ? (
              <>
                {/* The approach, drawn: a locked visitor still sees the shape
                    of the process under its own heading. Each figure resolves
                    to its public drawing (ProjectImage.publicSrc); the boards
                    stay behind the lock panel that follows. */}
                {project.publicPlan && (
                  <section className="cs__section cs__section--alt cs__section--plan">
                    <div className="cs__section-header">
                      <span className="cs__section-number">04</span>
                      <span className="cs__micro-label">How It Came Together</span>
                      <h2 className="cs__section-heading">{SECTION_LABELS[3]}</h2>
                      {project.annotations?.approach && (
                        <p className="cs__section-aside">{project.annotations.approach}</p>
                      )}
                    </div>
                    <p className="cs__punch">{redactClient(project.publicPlan.lead, locked)}</p>
                    <SectionImages images={project.publicPlan.images} allImages={lbImages} onOpen={openLightbox} isUnlocked={false} onOverlayClick={handleOverlayClick} />
                  </section>
                )}
                <CaseStudyLocked onUnlock={() => openPrompt()} />
                {/* Metric beats restate numbers already public in
                    OutcomeMetrics, so they survive the gate. Image beats are
                    media and stay behind it with the rest. */}
                {project.beat?.kind === 'metric' && <CaseStudyBeat beat={project.beat} />}
                {/* Outcome survives the gate — see OutcomeMetrics. The heading
                    is kept so the numbers arrive with their context instead of
                    floating under the lock panel. */}
                <section className="cs__section cs__section--outcome">
                  <div className="cs__section-header">
                    <span className="cs__section-number">{project.compactStory ? '03' : '05'}</span>
                    <span className="cs__micro-label">What Changed</span>
                    <h2 className="cs__section-heading">{SECTION_LABELS[4]}</h2>
                  </div>
                  <OutcomeMetrics project={project} locked={locked} />
                </section>
              </>
            ) : (<>

            {/* --- 02 Gaps & Opportunity --- */}
            {project.gaps && project.gaps.length > 0 && (
              <section className="cs__section cs__section--alt">
                <div className="cs__section-header">
                  <span className="cs__section-number">02</span>
                  <span className="cs__micro-label">What Was Missing</span>
                  <h2 className="cs__section-heading">{SECTION_LABELS[1]}</h2>
                  {project.annotations?.gaps && (
                    <p className="cs__section-aside">{project.annotations.gaps}</p>
                  )}
                </div>
                {project.gapsPunch && (
                  <p className="cs__punch">{project.gapsPunch}</p>
                )}
                <ul className="cs__section-bullets">
                  {project.gaps.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
                <SectionImages images={project.gapsImages || []} allImages={lbImages} onOpen={openLightbox} isUnlocked={isUnlocked} onOverlayClick={handleOverlayClick} />
              </section>
            )}

            {/* --- 03 Constraints --- */}
            {project.constraints && project.constraints.length > 0 && (
              <section className="cs__section">
                <div className="cs__section-header">
                  <span className="cs__section-number">03</span>
                  <span className="cs__micro-label">Real-World Context</span>
                  <h2 className="cs__section-heading">{SECTION_LABELS[2]}</h2>
                  {project.annotations?.constraints && (
                    <p className="cs__section-aside">{project.annotations.constraints}</p>
                  )}
                </div>
                {project.constraintsPunch && (
                  <p className="cs__punch">{project.constraintsPunch}</p>
                )}
                <ul className="cs__section-bullets">
                  {project.constraints.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
                <SectionImages images={project.constraintsImages || []} allImages={lbImages} onOpen={openLightbox} isUnlocked={isUnlocked} onOverlayClick={handleOverlayClick} />
              </section>
            )}

            {/* --- Insight Callout (moment frame) --- */}
            {project.insightCallout && (
              <div className="cs__callout">
                <span className="cs__callout-marker">Key Insight</span>
                <p className="cs__callout-text">{project.insightCallout}</p>
              </div>
            )}

            {/* --- 04 Approach --- */}
            {project.approachSubsections && project.approachSubsections.length > 0 ? (
              <section className="cs__section cs__section--alt">
                <div className="cs__section-header">
                  <span className="cs__section-number">{project.compactStory ? '02' : '04'}</span>
                  <span className="cs__micro-label">How It Came Together</span>
                  <h2 className="cs__section-heading">{project.compactStory ? 'Building the shared system' : SECTION_LABELS[3]}</h2>
                  {project.annotations?.approach && (
                    <p className="cs__section-aside">{project.annotations.approach}</p>
                  )}
                </div>
                <div className="cs__approach-subs">
                  {project.approachSubsections.map((sub, i, subs) => (
                    <React.Fragment key={sub.key}>
                    {sub.part && sub.part !== subs[i - 1]?.part && <h3 className="cs__part">{sub.part}</h3>}
                    <div className="cs__approach-sub">
                      {sub.systemMarker && (
                        <span className="cs__system-marker">{sub.systemMarker}</span>
                      )}
                      <h3 className="cs__approach-sub-label">{sub.label}</h3>
                      <p className="cs__approach-sub-desc">{sub.description}</p>
                      {sub.libraryTour && <WheelRackLibraryTour />}
                      {sub.variants && <ArtifactSequence variants={sub.variants} allImages={lbImages} onOpen={openLightbox} caption={sub.variantsCaption} />}
                      {sub.bullets && sub.bullets.length > 0 && (
                        <ul className="cs__approach-sub-list">
                          {sub.bullets.map((item, i) => (
                            <li key={i}>{item}</li>
                          ))}
                        </ul>
                      )}
                      {sub.codeBlock && (
                        <figure className="cs__code-block">
                          {sub.codeBlock.filename && (
                            <div className="cs__code-filename">{sub.codeBlock.filename}</div>
                          )}
                          <pre className={`cs__code${sub.codeBlock.language ? ` language-${sub.codeBlock.language}` : ''}`}>
                            <code>{sub.codeBlock.code}</code>
                          </pre>
                          {sub.codeBlock.caption && (
                            <figcaption className="cs__caption">{sub.codeBlock.caption}</figcaption>
                          )}
                        </figure>
                      )}
                      {sub.promptRows && sub.promptRows.length > 0 && (
                        <figure className="cs__prompt-rows">
                          <dl className="cs__prompt-list">
                            {sub.promptRows.map((row) => (
                              <div className="cs__prompt-row" key={row.prompt}>
                                <dt className="cs__prompt-text">{row.prompt}</dt>
                                <dd className="cs__prompt-outcome">{row.outcome}</dd>
                              </div>
                            ))}
                          </dl>
                          {sub.promptRowsCaption && (
                            <figcaption className="cs__caption">{sub.promptRowsCaption}</figcaption>
                          )}
                        </figure>
                      )}
                      {sub.images && sub.images.length > 0 && (
                        <div className={`cs__approach-sub-images${sub.gridColumns ? ` cs__approach-sub-images--col-${sub.gridColumns}` : ''}`}>
                          <SectionImages images={sub.images} allImages={lbImages} onOpen={openLightbox} isUnlocked={isUnlocked} onOverlayClick={handleOverlayClick} />
                        </div>
                      )}
                      {sub.quote && (
                        <figure className="cs__quote">
                          <blockquote><p>{sub.quote.text}</p></blockquote>
                          <figcaption>{sub.quote.name}<span>{sub.quote.role}</span></figcaption>
                        </figure>
                      )}
                    </div>
                    </React.Fragment>
                  ))}
                </div>
              </section>
            ) : project.approachSteps && project.approachSteps.length > 0 ? (
              <section className="cs__section cs__section--alt">
                <div className="cs__section-header">
                  <span className="cs__section-number">04</span>
                  <span className="cs__micro-label">How It Came Together</span>
                  <h2 className="cs__section-heading">{SECTION_LABELS[3]}</h2>
                  {project.annotations?.approach && (
                    <p className="cs__section-aside">{project.annotations.approach}</p>
                  )}
                </div>
                <ol className="cs__approach-steps">
                  {project.approachSteps.map((step, i) => (
                    <li key={i} className="cs__approach-step">
                      <span className="cs__approach-step-num">{String(i + 1).padStart(2, '0')}</span>
                      <div className="cs__approach-step-content">
                        <h4 className="cs__approach-step-label">{step.label}</h4>
                        <p className="cs__approach-step-desc">{step.description}</p>
                      </div>
                    </li>
                  ))}
                </ol>
                <SectionImages images={project.approachImages || []} allImages={lbImages} onOpen={openLightbox} isUnlocked={isUnlocked} onOverlayClick={handleOverlayClick} />
              </section>
            ) : null}

            {/* The beat — after the approach that earns it, before the outcome
                that cashes it. */}
            {project.beat && <CaseStudyBeat beat={project.beat} />}

            {/* --- 05 Outcome --- */}
            <section className="cs__section cs__section--outcome">
              <div className="cs__section-header">
                  <span className="cs__section-number">{project.compactStory ? '03' : '05'}</span>
                <span className="cs__micro-label">What Changed</span>
                <h2 className="cs__section-heading">{SECTION_LABELS[4]}</h2>
                {project.annotations?.outcome && (
                  <p className="cs__section-aside">{project.annotations.outcome}</p>
                )}
              </div>
              <OutcomeMetrics project={project} locked={locked} />
              <SectionImages images={project.outcomeImages || []} allImages={lbImages} onOpen={openLightbox} isUnlocked={isUnlocked} onOverlayClick={handleOverlayClick} locked={locked} />

              {/* Outcome grid — scale wall */}
              {!locked && project.outcomeGridImages && project.outcomeGridImages.length > 0 && (
                <div className="cs__outcome-grid">
                  {project.outcomeGridImages.filter(img => img.src).map((img, i) => {
                    return (
                      <figure key={i} className="cs__outcome-grid-item">
                        <button
                          type="button"
                          className="cs__img-wrap"
                          aria-label={`Open ${img.alt} at full size`}
                          onClick={(e) => openLightbox(img.src!, img.alt, lbImages.findIndex((lb) => lb.src === img.src), e.currentTarget)}
                        >
                          <img src={img.src} alt="" loading="lazy" />
                          <span className="cs__zoom-hint">&#x26F6; View full</span>
                        </button>
                        {img.caption && <figcaption className="cs__caption">{img.caption}</figcaption>}
                      </figure>
                    );
                  })}
                </div>
              )}

              {/* Live links */}
              {project.outcomeLiveLinks && project.outcomeLiveLinks.length > 0 && (
                <div className="cs__live-links">
                  <span className="cs__live-links-label">{project.outcomeLiveLinksLabel ?? 'Select pages are live'}</span>
                  <div className="cs__live-links-list">
                    {project.outcomeLiveLinks.map((link, i) => outboundKind(link.url) ? (
                      <OutboundLink key={i} href={link.url} kind={outboundKind(link.url)!} label={link.label} className="cs__live-link" />
                    ) : (
                      <a key={i} href={reviewHref(link.url)} target="_blank" rel="noopener noreferrer" className="cs__live-link">
                        {link.label} &rarr;
                        <span className="sr-only"> (opens in a new tab)</span>
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {/* Where the work goes next: one note, read on the site, not a
                  live link off it. */}
              {project.relatedNote && (
                <div className="cs__related-note">
                  <span className="cs__live-links-label">{project.relatedNote.lead ?? 'Where this is going'}</span>
                  <Link to={project.relatedNote.href} className="cs__live-link">{project.relatedNote.label} &rarr;</Link>
                </div>
              )}

              {/* Scan to install — the QR is decorative to AT; the link
                  beside it carries the same destination for everyone else. */}
              {project.outcomeInstall && (
                <div className="cs__install">
                  <img
                    className="cs__install-qr"
                    src={`/images/qr/${project.outcomeInstall.qr}.svg`}
                    alt=""
                    aria-hidden="true"
                    width="120"
                    height="120"
                    loading="lazy"
                  />
                  <div className="cs__install-copy">
                    <span className="cs__install-label">{project.outcomeInstall.label}</span>
                    <a
                      href={reviewHref(project.outcomeInstall.url)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="cs__install-link"
                    >
                      {project.outcomeInstall.linkText} &rarr;
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                    <p className="cs__install-caption">{project.outcomeInstall.caption}</p>
                  </div>
                </div>
              )}

              {/* Artifacts — internal work with nothing public to link */}
              {project.outcomeArtifacts && project.outcomeArtifacts.length > 0 && (
                <div className="cs__live-links">
                  <span className="cs__live-links-label">Artifacts</span>
                  <div className="cs__live-links-list">
                    {project.outcomeArtifacts.map((artifact) => (
                      <span key={artifact} className="cs__artifact-chip">
                        {artifact}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </section>

            </>)}

            {/* --- Time to Live --- */}
            {project.timeToLive && (
              <div className="cs__time-to-live">
                <span className="cs__time-to-live-label">{project.compactStory ? 'Launch & rollout' : 'Time to Live'}</span>
                <span className="cs__time-to-live-value">{redactClient(project.timeToLive, locked)}</span>
              </div>
            )}
            {project.slug === 'playdraft' && <PlayDraftDownload />}
          </>

        {/* ==================== Continue — quiet close rail (every layout) ==================== */}
        <aside className="cs__continue">
          <span className={`cs__continue-label${project.compactStory ? '' : ' bracketed'}`}>{project.compactStory ? 'Ongoing notes' : 'In Progress'}</span>
          <p className="cs__continue-body">
            Case studies show the resolved work. The thinking behind it lands on LinkedIn first.
          </p>
          <div className="cs__continue-actions">
            <a href={EMAIL_HREF} className="cs__continue-mail">Email me</a>
            <LinkedInLink label="Follow the work in progress" surface="case_study_close" />
            {/* the playground snippet this work grew into */}
            <Link to={playgroundHref(project.slug)} className="cs__continue-mail">
              {PLAYGROUND_CTA}
            </Link>
            <Link to="/design-system" className="cs__continue-mail">
              See this site&rsquo;s own design system
            </Link>
          </div>
        </aside>

        {/* ==================== Keep exploring — prev/next pager ==================== */}
        {(prevProject || nextProject) && (
          <nav className="cs__pager" aria-label="More case studies">
            <p className="cs__pager-heading">Keep exploring the work</p>
            <div className="cs__pager-links">
              {prevProject && prevProject.slug !== project.slug && (
                <Link to={`/work/${prevProject.slug}/`} className="cs__pager-link cs__pager-link--prev">
                  <svg className="cs__pager-arrow" width="54" height="24" viewBox="0 0 54 24" fill="none" aria-hidden="true">
                    <path d="M51 13 C 36 10, 18 12, 5 11" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M5 11 L13 5 M5 11 L14 16" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <span className="cs__pager-copy">
                    <span className="cs__pager-eyebrow">Previous</span>
                    <span className="cs__pager-name">{redactClient(prevProject.title, locked)}</span>
                  </span>
                </Link>
              )}
              {nextProject && nextProject.slug !== project.slug && (
                <Link to={`/work/${nextProject.slug}/`} className="cs__pager-link cs__pager-link--next">
                  <span className="cs__pager-copy">
                    <span className="cs__pager-eyebrow">Next</span>
                    <span className="cs__pager-name">{redactClient(nextProject.title, locked)}</span>
                  </span>
                  <svg className="cs__pager-arrow" width="54" height="24" viewBox="0 0 54 24" fill="none" aria-hidden="true">
                    <path d="M3 13 C 18 10, 36 12, 49 11" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M49 11 L41 5 M49 11 L40 16" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </Link>
              )}
            </div>
          </nav>
        )}
      </div>

      {lightbox && (
        <Lightbox
          images={lbImages}
          current={lightbox}
          onClose={closeLightbox}
          onNav={navLightbox}
          triggerRef={lbTriggerRef}
        />
      )}
    </article>
  );
};

export default CaseStudyPage;
