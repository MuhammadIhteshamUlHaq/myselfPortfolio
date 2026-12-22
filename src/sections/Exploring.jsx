import { useContent } from '../context/ContentContext';
import SectionHeading from '../components/SectionHeading';
import Reveal from '../components/Reveal';

const stageTone = (stage = '') =>
  /build/i.test(stage) ? 'green' : /learn/i.test(stage) ? 'accent' : 'amber';

export default function Exploring() {
  const { content } = useContent();
  const { profile, settings } = content;
  const items = profile.exploring;
  const heading = settings.sections.exploring ?? {};
  if (!items.length) return null;

  const stages = items.reduce((acc, item) => {
    if (item.stage) acc[item.stage] = (acc[item.stage] || 0) + 1;
    return acc;
  }, {});
  const updated = profile.updated_at
    ? new Date(profile.updated_at).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })
    : null;

  return (
    <section id="exploring" className="section" aria-labelledby="exploring-title">
      <div className="container">
        <SectionHeading
          id="exploring-title"
          index="05"
          eyebrow={heading.eyebrow || 'Now'}
          title={heading.title || 'Currently exploring'}
          subtitle={heading.subtitle}
        />

        <Reveal className="board" amount={0.1}>
          <div className="board-bar">
            <span className="board-name">
              <span className="pulse-dot" aria-hidden="true" />
              focus-board
            </span>
            <ul className="board-legend">
              {Object.entries(stages).map(([stage, count]) => (
                <li key={stage} className={`tone-${stageTone(stage)}`}>
                  <span className="status-dot" aria-hidden="true" />
                  {count} {stage.toLowerCase()}
                </li>
              ))}
            </ul>
            {updated && <span className="board-updated">updated {updated}</span>}
          </div>

          <ul className="board-rows">
            {items.map((item, i) => (
              <Reveal as="li" key={item.title} className="board-row" delay={i * 0.05} y={12}>
                <span className="board-index" aria-hidden="true">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <div className="board-main">
                  <h3>{item.title}</h3>
                  {item.description && <p>{item.description}</p>}
                </div>
                {item.tags?.length > 0 && (
                  <p className="board-tags">{item.tags.join(' / ')}</p>
                )}
                {item.stage && (
                  <span className={`status-badge tone-${stageTone(item.stage)}`}>
                    <span className="status-dot" aria-hidden="true" />
                    {item.stage}
                  </span>
                )}
              </Reveal>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
