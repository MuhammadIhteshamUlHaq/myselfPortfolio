import { useEffect, useState } from 'react';
import { AnimatePresence, useReducedMotion } from 'motion/react';
import * as m from 'motion/react-m';
import { EASE } from './Reveal';

export default function RoleRotator({ roles }) {
  const [index, setIndex] = useState(0);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced || roles.length < 2) return undefined;
    const timer = setInterval(() => setIndex((i) => (i + 1) % roles.length), 2600);
    return () => clearInterval(timer);
  }, [reduced, roles.length]);

  if (!roles.length) return null;
  const current = roles[index % roles.length];

  return (
    <p className="role-line">
      <span className="role-prefix" aria-hidden="true" />
      <span className="sr-only">{roles.join(', ')}</span>
      {reduced ? (
        <span aria-hidden="true">{roles.join(' · ')}</span>
      ) : (
        <span className="role-window" aria-hidden="true">
          <AnimatePresence mode="popLayout" initial={false}>
            <m.span
              key={current}
              className="role-word"
              initial={{ y: '105%', opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: '-105%', opacity: 0 }}
              transition={{ duration: 0.45, ease: EASE }}
            >
              {current}
            </m.span>
          </AnimatePresence>
        </span>
      )}
    </p>
  );
}
