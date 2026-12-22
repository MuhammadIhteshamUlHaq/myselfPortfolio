import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import * as m from 'motion/react-m';
import { ArrowLeft, ArrowRight, Check, Expand } from 'lucide-react';
import { useContent } from '../context/ContentContext';
import Lightbox from '../components/Lightbox';
import ProjectLinks from '../components/ProjectLinks';
import ProjectMedia from '../components/ProjectMedia';
import StatusBadge from '../components/StatusBadge';
import Reveal, { EASE } from '../components/Reveal';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { Markdown } from '../utils/markdown';
import NotFound from './NotFound';

export default function ProjectDetail() {
  const { slug } = useParams();
  const { content, basePath } = useContent();
  const [shot, setShot] = useState(null);

  const projects = content.projects;
  const index = projects.findIndex((p) => p.slug === slug);
  const project = projects[index];
  const next = projects.length > 1 ? projects[(index + 1) % projects.length] : null;

  useDocumentMeta(
    project
      ? { title: `${project.title} — ${content.profile.full_name}`, description: project.short_description }
      : {},
  );

  if (!project) return <NotFound what="project" />;

  const screenshots = project.screenshots.filter((s) => s?.url);

  return (
    <article className="project-page">
      <m.header
        className="container project-header"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: EASE }}
      >
        <Link className="back-link" to={{ pathname: basePath || '/', hash: '#projects' }}>
          <ArrowLeft size={16} aria-hidden="true" />
          All projects
        </Link>
        <p className="eyebrow">{[project.category, project.year].filter(Boolean).join(' · ')}</p>
        <h1 className="project-title">{project.title}</h1>
        <p className="project-lead">{project.short_description}</p>
        <div className="project-actions">
          <StatusBadge>{project.project_status}</StatusBadge>
          <ProjectLinks project={project} size="md" />
        </div>
      </m.header>

      <m.div
        className="container project-cover"
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: EASE, delay: 0.1 }}
      >
        <div className="media-frame">
          <ProjectMedia project={project} eager />
        </div>
      </m.div>

      <div className="container project-body">
        <Reveal amount={0.05}>
          <Markdown source={project.description || project.short_description} className="prose" />
        </Reveal>
        <aside className="project-aside">
          {project.features.length > 0 && (
            <Reveal>
              <h2 className="mini-title">Key features</h2>
              <ul className="feature-list">
                {project.features.map((feature) => (
                  <li key={feature}>
                    <Check size={15} aria-hidden="true" />
                    {feature}
                  </li>
                ))}
              </ul>
            </Reveal>
          )}
          {project.technologies.length > 0 && (
            <Reveal delay={0.05}>
              <h2 className="mini-title">Built with</h2>
              <ul className="tag-list">
                {project.technologies.map((tech) => (
                  <li key={tech} className="tag">
                    {tech}
                  </li>
                ))}
              </ul>
            </Reveal>
          )}
        </aside>
      </div>

      {screenshots.length > 0 && (
        <div className="container project-gallery">
          <h2 className="mini-title">Screenshots</h2>
          <ul>
            {screenshots.map((image, i) => (
              <Reveal as="li" key={image.url} delay={(i % 3) * 0.06}>
                <button type="button" className="media-frame" onClick={() => setShot(i)}>
                  <img src={image.url} alt={image.alt || `${project.title} screenshot ${i + 1}`} loading="lazy" decoding="async" />
                  <span className="media-hint">
                    Enlarge <Expand size={13} aria-hidden="true" />
                  </span>
                </button>
              </Reveal>
            ))}
          </ul>
        </div>
      )}

      {next && next.id !== project.id && (
        <nav className="container next-project" aria-label="Next project">
          <Link to={`${basePath}/projects/${next.slug}`}>
            <span className="next-label">Next project</span>
            <span className="next-title">
              {next.title}
              <ArrowRight size={24} aria-hidden="true" />
            </span>
          </Link>
        </nav>
      )}

      <Lightbox images={screenshots} index={shot} onChange={setShot} onClose={() => setShot(null)} />
    </article>
  );
}
