import { initials } from '../utils/format';

export default function ProjectMedia({ project, eager = false }) {
  if (project.thumbnail_url) {
    return (
      <img
        src={project.thumbnail_url}
        alt={`${project.title} preview`}
        width="1600"
        height="1000"
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
      />
    );
  }
  return (
    <div className="media-fallback" role="img" aria-label={`${project.title} (no preview image)`}>
      <span>{initials(project.title)}</span>
    </div>
  );
}
