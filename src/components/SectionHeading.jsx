import Reveal from './Reveal';
import { highlight } from '../utils/markdown';

export default function SectionHeading({ id, index, eyebrow, title, subtitle }) {
  return (
    <Reveal as="header" className="section-head">
      {eyebrow && (
        <p className="eyebrow">
          {index && <span className="eyebrow-index">{index}</span>}
          {eyebrow}
        </p>
      )}
      <h2 id={id} className="section-title">
        {highlight(title)}
      </h2>
      {subtitle && <p className="section-subtitle">{subtitle}</p>}
    </Reveal>
  );
}
