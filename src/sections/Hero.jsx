import { useRef } from 'react';
import { Link } from 'react-router-dom';
import * as m from 'motion/react-m';
import { ArrowDown, ArrowRight, Download, MapPin } from 'lucide-react';
import { useContent } from '../context/ContentContext';
import { useAnchorNav } from '../hooks/useAnchorNav';
import Portrait from '../components/Portrait';
import RoleRotator from '../components/RoleRotator';
import SocialLinks from '../components/SocialLinks';
import { EASE } from '../components/Reveal';
import { highlight } from '../utils/markdown';
import { resumeLink } from '../utils/format';

const container = { show: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } } };
const item = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE } },
};

export default function Hero() {
  const { content } = useContent();
  const { to, onClick } = useAnchorNav();
  const { settings, profile, contact } = content;
  const ref = useRef(null);
  const resume = resumeLink(profile.resume_url, profile.short_name);
  const photo = profile.photo_url;

  const lines = settings.hero_heading.split('\n').filter((l) => l.trim());
  const [greeting, ...statement] = lines.length > 1 ? lines : [null, ...lines];

  // Move the spotlight with the pointer without re-rendering React.
  const onPointerMove = (event) => {
    if (event.pointerType !== 'mouse' || !ref.current) return;
    const bounds = ref.current.getBoundingClientRect();
    ref.current.style.setProperty('--mx', `${event.clientX - bounds.left}px`);
    ref.current.style.setProperty('--my', `${event.clientY - bounds.top}px`);
  };

  return (
    <section id="home" className="hero" ref={ref} onPointerMove={onPointerMove} aria-labelledby="hero-title">
      <div className="hero-backdrop" aria-hidden="true">
        <div className="hero-grid" />
        <div className="hero-grid hero-grid-spot" />
        <div className="hero-glow" />
      </div>

      <div className="container hero-inner">
        <m.div className="hero-copy" variants={container} initial="hidden" animate="show">
          {settings.hero_eyebrow && (
            <m.p className="eyebrow hero-eyebrow" variants={item}>
              {settings.hero_eyebrow}
            </m.p>
          )}
          <m.h1 id="hero-title" className="hero-title" variants={item}>
            {greeting && <span className="hero-greeting">{highlight(greeting)} </span>}
            <span className="hero-statement">{highlight(statement.join(' ') || profile.full_name)}</span>
          </m.h1>
          <m.div variants={item}>
            <RoleRotator roles={settings.hero_roles} />
          </m.div>
          {settings.hero_description && (
            <m.p className="hero-description" variants={item}>
              {settings.hero_description}
            </m.p>
          )}
          <m.div className="hero-buttons" variants={item}>
            <Link className="btn btn-primary" to={to('projects')} onClick={onClick('projects')}>
              Explore My Work
              <ArrowRight size={17} aria-hidden="true" />
            </Link>
            <Link className="btn btn-outline" to={to('contact')} onClick={onClick('contact')}>
              Let’s Connect
            </Link>
            {resume && (
              <a className="btn btn-ghost" {...resume}>
                <Download size={16} aria-hidden="true" />
                Download Resume
              </a>
            )}
          </m.div>
          <m.div className="hero-social" variants={item}>
            <SocialLinks contact={contact} />
            {profile.location && (
              <span className="hero-location">
                <MapPin size={14} aria-hidden="true" />
                {profile.location}
              </span>
            )}
          </m.div>
        </m.div>

        <m.div
          className="hero-visual"
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, ease: EASE, delay: 0.2 }}
        >
          <div className="hero-frame">
            <Portrait src={photo} name={profile.full_name} monogram={settings.logo_text} eager />
            <div className="hero-frame-caption">
              <span className="hero-frame-name">{profile.full_name}</span>
              {profile.headline && <span className="hero-frame-role">{profile.headline}</span>}
            </div>
          </div>
          {profile.available && profile.availability_label && (
            <p className="availability-chip">
              <span className="pulse-dot" aria-hidden="true" />
              {profile.availability_label}
            </p>
          )}
        </m.div>
      </div>

      <Link className="scroll-indicator" to={to('about')} onClick={onClick('about')} aria-label="Scroll to About">
        <span>Scroll</span>
        <ArrowDown size={14} aria-hidden="true" />
      </Link>
    </section>
  );
}
