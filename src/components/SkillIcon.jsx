import { useSyncExternalStore } from 'react';

// The icon registry is loaded on demand: it's only needed below the fold.
let registry = null;
const listeners = new Set();
let loading = null;

export function loadSkillIcons() {
  loading ??= import('../data/skillIcons').then((module) => {
    registry = module.SKILL_ICONS;
    listeners.forEach((notify) => notify());
    return registry;
  });
  return loading;
}

function subscribe(notify) {
  listeners.add(notify);
  loadSkillIcons();
  return () => listeners.delete(notify);
}

export const useSkillIcons = () => useSyncExternalStore(subscribe, () => registry);

// Very dark brand colours would disappear on the dark theme.
function readableColor(hex) {
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const luminance = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  return luminance < 0.3 ? '#e8eaf0' : `#${hex}`;
}

export default function SkillIcon({ icon, iconUrl, size = 18 }) {
  const icons = useSkillIcons();
  if (iconUrl) {
    return <img className="skill-icon" src={iconUrl} alt="" width={size} height={size} loading="lazy" />;
  }
  const entry = icons?.[icon] ?? icons?.code;
  if (!entry) return <span className="skill-icon" style={{ width: size, height: size }} aria-hidden="true" />;
  if (entry.kind === 'generic') {
    const { Icon } = entry;
    return <Icon className="skill-icon" size={size} strokeWidth={1.75} aria-hidden="true" />;
  }
  return (
    <svg
      className="skill-icon"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      aria-hidden="true"
      style={{ '--brand': readableColor(entry.hex) }}
    >
      <path fill="currentColor" d={entry.path} />
    </svg>
  );
}
