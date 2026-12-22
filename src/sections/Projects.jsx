import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useContent } from '../context/ContentContext';
import SectionHeading from '../components/SectionHeading';
import Reveal from '../components/Reveal';
import ProjectMedia from '../components/ProjectMedia';
import ProjectLinks from '../components/ProjectLinks';
import StatusBadge from '../components/StatusBadge';
import { EmptyState } from '../components/StateViews';

function Showcase({ project, number, detailPath }) {
  return (
    <article className="showcase">
      <Reveal className="showcase-media">
        <Link to={detailPath} className="media-frame" tabIndex={-1} aria-hidden="true">
          <ProjectMedia project={project} />
          <span className="media-hint">
            View details <ArrowRight size={14} />
          </span>
        </Link>
      </Reveal>

      <Reveal className="showcase-body" delay={0.1}>
        <p className="showcase-meta">
          <span className="showcase-number">{number}</span>
          {[project.category, project.year].filter(Boolean).join(' · ')}
        </p>
        <h3 className="showcase-title">
          <Link to={detailPath}>{project.title}</Link>
        </h3>
        <StatusBadge>{project.project_status}</StatusBadge>
        <p className="showcase-description">{project.short_description}</p>
        {project.technologies.length > 0 && (
          <ul className="tag-list" aria-label="Technologies">
            {project.technologies.map((tech) => (
              <li key={tech} className="tag">
                {tech}
              </li>
            ))}
          </ul>
        )}
        <div className="showcase-actions">
          <Link to={detailPath} className="btn btn-outline btn-sm">
            View details
            <ArrowRight size={15} aria-hidden="true" />
            <span className="sr-only"> about {project.title}</span>
          </Link>
          <ProjectLinks project={project} />
        </div>
      </Reveal>
    </article>
  );
}

function CompactProject({ project, detailPath, delay }) {
  return (
    <Reveal as="article" className="compact-project" delay={delay}>
      <Link to={detailPath} className="media-frame" tabIndex={-1} aria-hidden="true">
        <ProjectMedia project={project} />
      </Link>
      <h3>
        <Link to={detailPath}>{project.title}</Link>
      </h3>
      <p>{project.short_description}</p>
      <p className="compact-tech">{project.technologies.slice(0, 4).join(' · ')}</p>
      <div className="showcase-actions">
        <ProjectLinks project={project} />
      </div>
    </Reveal>
  );
}

export default function Projects() {
  const { content, basePath } = useContent();
  const { projects, settings, contact } = content;
  const heading = settings.sections.projects ?? {};
  const featured = projects.filter((p) => p.is_featured);
  const showcases = featured.length ? featured : projects;
  const others = featured.length ? projects.filter((p) => !p.is_featured) : [];
  const path = (project) => `${basePath}/projects/${project.slug}`;

  return (
    <section id="projects" className="section section-alt" aria-labelledby="projects-title">
      <div className="container">
        <SectionHeading
          id="projects-title"
          index="02"
          eyebrow={heading.eyebrow || 'Work'}
          title={heading.title || 'Selected Projects'}
          subtitle={heading.subtitle}
        />

        {projects.length === 0 ? (
          <EmptyState title="Projects are on the way" description="Check back soon.">
            {contact.github_url && (
              <a className="btn btn-outline btn-sm" href={contact.github_url} target="_blank" rel="noopener noreferrer">
                Visit GitHub
              </a>
            )}
          </EmptyState>
        ) : (
          <div className="showcases">
            {showcases.map((project, i) => (
              <Showcase key={project.id} project={project} number={String(i + 1).padStart(2, '0')} detailPath={path(project)} />
            ))}
          </div>
        )}

        {others.length > 0 && (
          <>
            <Reveal as="h3" className="mini-title more-title">
              More projects
            </Reveal>
            <div className="compact-grid">
              {others.map((project, i) => (
                <CompactProject key={project.id} project={project} detailPath={path(project)} delay={(i % 3) * 0.08} />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
