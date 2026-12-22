import { useContent } from '../context/ContentContext';
import SectionHeading from '../components/SectionHeading';
import SkillIcon from '../components/SkillIcon';
import Reveal from '../components/Reveal';
import { EmptyState } from '../components/StateViews';

export default function Skills() {
  const { content } = useContent();
  const { skillGroups, settings } = content;
  const heading = settings.sections.skills ?? {};

  return (
    <section id="skills" className="section" aria-labelledby="skills-title">
      <div className="container">
        <SectionHeading
          id="skills-title"
          index="03"
          eyebrow={heading.eyebrow || 'Toolkit'}
          title={heading.title || 'Technical skills'}
          subtitle={heading.subtitle}
        />

        {skillGroups.length === 0 ? (
          <EmptyState title="Skills are being updated" />
        ) : (
          <div className="skill-table">
            {skillGroups.map((group, i) => (
              <Reveal key={group.id} className="skill-row" delay={Math.min(i, 3) * 0.05} amount={0.4}>
                <h3 className="skill-category">
                  <span aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                  {group.name}
                </h3>
                <ul className="skill-list">
                  {group.skills.map((skill) => (
                    <li key={skill.id} className={`skill${skill.is_featured ? ' is-featured' : ''}`}>
                      <SkillIcon icon={skill.icon} iconUrl={skill.icon_url} />
                      {skill.name}
                    </li>
                  ))}
                </ul>
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
