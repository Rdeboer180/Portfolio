import { reviewHref } from '../utils/reviewRoutes';
import React from 'react';
import { Link } from 'react-router-dom';
import { SITE } from '../data/site';
import { SEARCH_META } from '../data/seo';
import { RESUME, ResumeBullet, ResumeEntry } from '../data/resume';
import { usePageMeta } from '../hooks/usePageMeta';
import Footer from './Footer';
import NextRow from './NextRow';
import SiteNav from './SiteNav';

const CONTACT = {
  firstName: 'Ryan',
  lastName: 'DeBoer',
  email: SITE.email,
  city: 'Granger, IN',
  title: RESUME.title,
  portfolioUrl: SITE.portfolioUrl,
  linkedinUrl: SITE.linkedinUrl,
};

// vCard text values escape backslashes, commas and semicolons (RFC 2426); the headline has a comma.
const vcardText = (value: string) => value.replace(/[\\,;]/g, char => `\\${char}`);

// Site addresses are typed out the way the PDF types them: rdeboerdesigns.com/work/playdraft/
const SITE_HOST = SITE.portfolioUrl.replace(/^https?:\/\/(www\.)?/, '');

/** A site page shown by its typed address. /lab/ pages are static files outside the router, so they take a plain link. */
const TypedLink: React.FC<{ href: string; className?: string }> = ({ href, className }) => (
  href.startsWith('/lab/')
    ? <a className={className} href={href}>{SITE_HOST}{href}</a>
    : <Link className={className} to={href}>{SITE_HOST}{href}</Link>
);

const BulletCopy: React.FC<{ bullet: ResumeBullet }> = ({ bullet }) => {
  const index = bullet.emphasis ? bullet.text.indexOf(bullet.emphasis) : -1;
  if (!bullet.emphasis || index < 0) return <>{bullet.text}</>;
  return <>{bullet.text.slice(0, index)}<strong>{bullet.emphasis}</strong>{bullet.text.slice(index + bullet.emphasis.length)}</>;
};

const Entry: React.FC<{ entry: ResumeEntry }> = ({ entry }) => (
  <div className="resume-page__job">
    <h3><strong>{entry.name}</strong> · {entry.title}{entry.location && <span className="resume-page__location"> · {entry.location}</span>}</h3>
    <p className="resume-page__date">{entry.dates}</p>
    {entry.summary && <p>{entry.summary}</p>}
    <ul>{entry.bullets.map(bullet => <li key={bullet.text}><BulletCopy bullet={bullet} /></li>)}</ul>
    {entry.href && <p className="resume-page__project-link"><TypedLink href={entry.href} /></p>}
  </div>
);

const ResumePage: React.FC = () => {
  usePageMeta({
    ...SEARCH_META.resume,
    canonical: `${SITE.portfolioUrl}/resume/`,
    ogImage: `${SITE.portfolioUrl}/images/hero/ryan-deboer-og-2026.jpg`,
    ogType: 'profile',
  });

  const handleDownloadVCard = () => {
    const vcard = [
      'BEGIN:VCARD', 'VERSION:3.0', `N:${CONTACT.lastName};${CONTACT.firstName};;;`,
      `FN:${CONTACT.firstName} ${CONTACT.lastName}`, `TITLE:${vcardText(CONTACT.title)}`,
      `EMAIL;TYPE=INTERNET,PREF:${CONTACT.email}`, `URL:${CONTACT.portfolioUrl}`,
      `X-SOCIALPROFILE;TYPE=linkedin:${CONTACT.linkedinUrl}`, `ADR;TYPE=HOME:;;;${CONTACT.city};;;;`, 'END:VCARD',
    ].join('\r\n');
    const url = URL.createObjectURL(new Blob([vcard], { type: 'text/vcard;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Ryan_DeBoer.vcf';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="resume-page">
      <SiteNav current="resume" />
      {/* The page's own actions, under the shared header (11 November 2026). */}
      <div className="resume-page__toolbar">
        <div className="resume-page__nav-actions" data-button-row>
          <a className="btn btn--primary btn--md resume-page__download-btn" href={RESUME.downloadHref} download={RESUME.downloadFilename}>Download résumé <span className="resume-page__download-format">PDF</span></a>
          <button className="btn btn--secondary btn--md resume-page__vcard-btn" onClick={handleDownloadVCard}>Save contact</button>
        </div>
      </div>

      <div className="resume-page__canvas">
        <article className="resume-page__paper" aria-labelledby="resume-name">
          <header className="resume-page__header">
            <h1 id="resume-name" className="resume-page__name">Ryan DeBoer</h1>
            <p className="resume-page__role">{CONTACT.title}</p>
            <div className="resume-page__contact">
              <span>Portfolio: <a href={reviewHref(CONTACT.portfolioUrl)}>{CONTACT.portfolioUrl.replace(/^https?:\/\//, '')}</a> | <span className="resume-page__password">Password: #showWork</span></span>
              <span>{CONTACT.city} · US Remote · Eastern Time · <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a></span>
              <span><a href={CONTACT.linkedinUrl}>{CONTACT.linkedinUrl.replace(/^https?:\/\//, '')}</a> · <span className="resume-page__start">Start here:</span> <TypedLink className="resume-page__start-link" href={RESUME.startHere} /></span>
            </div>
          </header>

          <section className="resume-page__section">
            <h2 className="resume-page__section-title">Summary</h2>
            <p>{RESUME.summary}</p>
          </section>

          <section className="resume-page__section">
            <h2 className="resume-page__section-title">Skills</h2>
            {RESUME.skills.map(skill => <p key={skill.label}><strong>{skill.label}:</strong> {skill.text}</p>)}
            <p>The same skills, weighted by where sixteen years went: <Link to="/talent-tree/?level=16" className="text-link">the skill tree</Link>.</p>
          </section>

          <section className="resume-page__section">
            <h2 className="resume-page__section-title">Experience</h2>
            {RESUME.experience.map(entry => <Entry key={`${entry.name}-${entry.title}`} entry={entry} />)}
          </section>

          <section className="resume-page__section">
            <h2 className="resume-page__section-title">Projects</h2>
            {RESUME.projects.map(entry => <Entry key={entry.name} entry={entry} />)}
          </section>

          <section className="resume-page__section resume-page__education">
            <h2 className="resume-page__section-title">Education</h2>
            {RESUME.education.map(line => <p key={line}>{line}</p>)}
          </section>
          <section className="resume-page__section">
            <h2 className="resume-page__section-title">Selected work &amp; recommendations</h2>
            <ul className="resume-page__work-links">
              {RESUME.selected.map(link => <li key={link.href}>{link.label}: <TypedLink href={link.href} /></li>)}
            </ul>
            <p className="resume-page__note">{RESUME.selectedNote}</p>
            {RESUME.recommendations.map(rec => (
              <figure key={rec.name} className="resume-page__quote">
                <blockquote><p>“{rec.quote}”</p></blockquote>
                <figcaption>{rec.name}, {rec.role}</figcaption>
              </figure>
            ))}
          </section>
        </article>
      </div>
      <NextRow page to="/#projects" title="Systems, products, and tools I’ve shipped" meta="Case studies" />
      <Footer />
    </div>
  );
};

export default ResumePage;
