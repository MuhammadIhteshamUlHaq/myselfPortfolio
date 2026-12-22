import { Award, ExternalLink, FileText } from 'lucide-react';
import { useContent } from '../context/ContentContext';
import SectionHeading from '../components/SectionHeading';
import Reveal from '../components/Reveal';
import { EmptyState } from '../components/StateViews';
import { formatPeriod, formatPoint, initials } from '../utils/format';

function OrgLogo({ src, name }) {
  return src ? (
    <img className="org-logo" src={src} alt="" width="40" height="40" loading="lazy" />
  ) : (
    <span className="org-logo org-initials" aria-hidden="true">
      {initials(name)}
    </span>
  );
}

function TimelineItem({ period, title, organization, logo, badges, summary, bullets, achievements, delay }) {
  return (
    <Reveal as="li" className="timeline-item" delay={delay}>
      <span className="timeline-node" aria-hidden="true" />
      <p className="timeline-period">{period}</p>
      <div className="timeline-head">
        <OrgLogo src={logo} name={organization} />
        <div>
          <h4>{title}</h4>
          <p className="timeline-org">{organization}</p>
        </div>
      </div>
      {badges.length > 0 && (
        <ul className="tag-list tag-list-sm">
          {badges.map((badge) => (
            <li key={badge} className="tag">
              {badge}
            </li>
          ))}
        </ul>
      )}
      {summary && <p className="timeline-summary">{summary}</p>}
      {bullets?.length > 0 && (
        <ul className="bullets">
          {bullets.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      )}
      {achievements?.length > 0 && (
        <>
          <p className="timeline-subhead">Achievements</p>
          <ul className="bullets">
            {achievements.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </>
      )}
    </Reveal>
  );
}

export default function Experience() {
  const { content } = useContent();
  const { experience, education, certifications, settings } = content;
  const heading = settings.sections.experience ?? {};

  return (
    <section id="experience" className="section section-alt" aria-labelledby="experience-title">
      <div className="container">
        <SectionHeading
          id="experience-title"
          index="04"
          eyebrow={heading.eyebrow || 'Background'}
          title={heading.title || 'Experience & education'}
          subtitle={heading.subtitle}
        />

        {experience.length + education.length === 0 ? (
          <EmptyState title="Nothing to show yet" />
        ) : (
          <div className="timeline-columns">
            {experience.length > 0 && (
              <div>
                <h3 className="column-title">Experience</h3>
                <ol className="timeline">
                  {experience.map((job, i) => (
                    <TimelineItem
                      key={job.id}
                      delay={Math.min(i, 3) * 0.06}
                      period={formatPeriod(job.start_date, job.end_date, {
                        current: job.is_current,
                        precision: job.date_precision,
                      })}
                      title={job.role}
                      organization={job.company}
                      logo={job.logo_url}
                      badges={[job.employment_type, job.location].filter(Boolean)}
                      summary={job.summary}
                      bullets={job.responsibilities}
                      achievements={job.achievements}
                    />
                  ))}
                </ol>
              </div>
            )}
            {education.length > 0 && (
              <div>
                <h3 className="column-title">Education</h3>
                <ol className="timeline">
                  {education.map((school, i) => (
                    <TimelineItem
                      key={school.id}
                      delay={Math.min(i, 3) * 0.06}
                      period={formatPeriod(school.start_date, school.end_date, { precision: school.date_precision })}
                      title={[school.degree, school.field_of_study].filter(Boolean).join(' — ')}
                      organization={school.institution}
                      logo={school.logo_url}
                      badges={[school.location, school.grade && `Grade: ${school.grade}`].filter(Boolean)}
                      summary={school.description}
                    />
                  ))}
                </ol>
              </div>
            )}
          </div>
        )}

        {certifications.length > 0 && (
          <div className="certifications" id="certifications">
            <h3 className="column-title">
              <Award size={16} aria-hidden="true" />
              Certifications
            </h3>
            <ul className="cert-list">
              {certifications.map((cert, i) => (
                <Reveal as="li" key={cert.id} className="cert" delay={(i % 2) * 0.06}>
                  <div>
                    <h4>{cert.title}</h4>
                    <p className="timeline-org">
                      {[cert.issuer, cert.issue_date && formatPoint(cert.issue_date)].filter(Boolean).join(' · ')}
                    </p>
                    {cert.credential_id && <p className="cert-id">ID: {cert.credential_id}</p>}
                  </div>
                  <div className="cert-links">
                    {cert.credential_url && (
                      <a className="btn btn-ghost btn-sm" href={cert.credential_url} target="_blank" rel="noopener noreferrer">
                        Verify <ExternalLink size={14} aria-hidden="true" />
                        <span className="sr-only"> {cert.title}</span>
                      </a>
                    )}
                    {cert.file_url && (
                      <a className="btn btn-ghost btn-sm" href={cert.file_url} target="_blank" rel="noopener noreferrer">
                        Certificate <FileText size={14} aria-hidden="true" />
                        <span className="sr-only"> for {cert.title}</span>
                      </a>
                    )}
                  </div>
                </Reveal>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
