import { GraduationCap, MapPin, Sparkle } from 'lucide-react';
import { useContent } from '../context/ContentContext';
import SectionHeading from '../components/SectionHeading';
import Portrait from '../components/Portrait';
import Reveal from '../components/Reveal';
import { Markdown } from '../utils/markdown';

export default function About() {
  const { content } = useContent();
  const { profile, settings, education } = content;
  const heading = settings.sections.about ?? {};
  const study = education[0];
  const image = profile.about_image_url || profile.photo_url;
  // Don't stack the same picture twice on small screens.
  const duplicate = !profile.about_image_url || profile.about_image_url === profile.photo_url;

  const facts = [
    study && {
      Icon: GraduationCap,
      label: 'Education',
      value: [study.degree, study.field_of_study].filter(Boolean).join(' · '),
      detail: study.institution,
    },
    profile.location && { Icon: MapPin, label: 'Based in', value: profile.location },
    profile.available && profile.availability_label && { Icon: Sparkle, label: 'Status', value: profile.availability_label },
  ].filter(Boolean);

  return (
    <section id="about" className="section" aria-labelledby="about-title">
      <div className="container">
        <SectionHeading id="about-title" index="01" eyebrow={heading.eyebrow || 'About'} title={heading.title || 'About me'} />

        <div className="about-grid">
          <Reveal className={`about-portrait${duplicate ? ' is-duplicate' : ''}`}>
            <Portrait src={image} name={profile.full_name} monogram={settings.logo_text} />
            {profile.tagline && <p className="about-tagline">“{profile.tagline}”</p>}
          </Reveal>

          <div className="about-body">
            {profile.intro && (
              <Reveal as="p" className="about-lead">
                {profile.intro}
              </Reveal>
            )}
            <Reveal delay={0.05}>
              <Markdown source={profile.bio} className="prose about-prose" />
            </Reveal>

            {facts.length > 0 && (
              <Reveal as="dl" className="facts" delay={0.1}>
                {facts.map(({ Icon, label, value, detail }) => (
                  <div key={label} className="fact">
                    <dt>
                      <Icon size={15} aria-hidden="true" />
                      {label}
                    </dt>
                    <dd>
                      {value}
                      {detail && <span>{detail}</span>}
                    </dd>
                  </div>
                ))}
              </Reveal>
            )}

            {profile.interests.length > 0 && (
              <Reveal className="about-interests" delay={0.1}>
                <h3 className="mini-title">Interests</h3>
                <ul className="tag-list">
                  {profile.interests.map((interest) => (
                    <li key={interest} className="tag">
                      {interest}
                    </li>
                  ))}
                </ul>
              </Reveal>
            )}
          </div>
        </div>

        {profile.journey.length > 0 && (
          <div className="journey">
            <Reveal as="h3" className="mini-title">
              The journey so far
            </Reveal>
            <ol className="journey-list">
              {profile.journey.map((step, i) => (
                <Reveal as="li" key={`${step.period}-${step.title}`} delay={i * 0.08} className="journey-step">
                  <span className="journey-period">{step.period}</span>
                  <h4>{step.title}</h4>
                  {step.description && <p>{step.description}</p>}
                </Reveal>
              ))}
            </ol>
          </div>
        )}
      </div>
    </section>
  );
}
