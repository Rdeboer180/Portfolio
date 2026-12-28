import React from 'react';
import { Link } from 'react-router-dom';
import { EMAIL_HREF, OPEN_TO } from '../data/site';
import CopyEmail from './CopyEmail';
import LinkedInLink from './LinkedInLink';
import { PLAYGROUND_PATH } from '../data/playground';

const Footer: React.FC = () => {
  return (
    <footer id="contact" className="footer ink-ground" role="contentinfo">
      <div className="footer__container">
        <div className="footer__top">
          <div className="footer__cta">
            <span className="footer__eyebrow">Get in touch</span>
            <p className="footer__lead">{OPEN_TO}</p>
            <CopyEmail />
          </div>
          <div className="footer__actions" data-button-row="">
            <a href={EMAIL_HREF} className="btn btn--primary btn--md">
              Email me
            </a>
            <LinkedInLink label="Connect on LinkedIn" surface="footer" variant="button" />
          </div>
        </div>
        <div className="footer__bottom">
          <p className="footer__copy">
            &copy; {new Date().getFullYear()} Ryan DeBoer
          </p>
          <div className="footer__meta-links">
            <Link to="/resume/" className="footer__site-index">Résumé</Link>
            <Link to="/notes/" className="footer__site-index">Notes</Link>
            <Link to={PLAYGROUND_PATH} className="footer__site-index">Playground</Link>
            <Link to="/talent-tree/" className="footer__site-index">Skill tree</Link>
            <Link to="/design-system/" className="footer__site-index">Design system</Link>
            <Link to="/sitemap/" className="footer__site-index">Site index</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
