import { ArrowUpRight } from 'lucide-react';
import { GitHubIcon } from '../assets/BrandIcons';

/** Only renders links that actually exist — no placeholder URLs. */
export default function ProjectLinks({ project, size = 'sm' }) {
  return (
    <>
      {project.github_url && (
        <a className={`btn btn-ghost btn-${size}`} href={project.github_url} target="_blank" rel="noopener noreferrer">
          <GitHubIcon size={15} />
          GitHub
          <span className="sr-only"> repository for {project.title}</span>
        </a>
      )}
      {project.live_url && (
        <a className={`btn btn-ghost btn-${size}`} href={project.live_url} target="_blank" rel="noopener noreferrer">
          Live demo
          <ArrowUpRight size={15} aria-hidden="true" />
          <span className="sr-only"> of {project.title}</span>
        </a>
      )}
    </>
  );
}
