import { Link } from 'react-router-dom';
import type { CSSProperties } from 'react';
import type { Project } from '../../lib/api';

type AlbumRailProps = {
  projects: Project[];
};

function initialsOf(title: string) {
  return title
    .replace(/[^a-zA-Z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

/**
 * A fanned row of album sleeves, one per project, each with a record tucked
 * inside. Hovering or focusing a sleeve lifts it, slides its record out and
 * spreads the sleeves after it so the cover can be seen in full.
 */
export function AlbumRail({ projects }: AlbumRailProps) {
  if (projects.length === 0) return null;
  const mid = (projects.length - 1) / 2;

  return (
    <ul className="album-rail" aria-label="Projects">
      {projects.map((project, index) => {
        const offset = index - mid;
        const style = {
          '--tilt': `${offset * 2.5}deg`,
          '--drop': `${Math.abs(offset) * 6}px`,
          zIndex: index + 1,
        } as CSSProperties;

        return (
          <li key={project._id} className="album-rail__item" style={style}>
            <Link
              to={`/projects/${project.slug}`}
              className="album-rail__link"
              aria-label={`${project.title}: view project`}
            >
              <span className="album-rail__record" aria-hidden="true">
                <span className="album-rail__label">{initialsOf(project.title)}</span>
              </span>

              <span className="album-rail__sleeve">
                {project.coverImage?.url ? (
                  <img
                    src={project.coverImage.url}
                    alt=""
                    loading="lazy"
                    className="album-rail__cover"
                  />
                ) : (
                  <span className="album-rail__placeholder" aria-hidden="true">
                    {initialsOf(project.title)}
                  </span>
                )}
                <span className="album-rail__caption">
                  <strong>{project.title}</strong>
                  <small>{project.category || 'Project'}</small>
                </span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
