import * as m from 'motion/react-m';

export const EASE = [0.22, 1, 0.36, 1];

/** Fade-and-rise once the element scrolls into view. */
export default function Reveal({ as = 'div', delay = 0, y = 22, amount = 0.2, children, ...props }) {
  const Component = m[as] ?? m.div;
  return (
    <Component
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount, margin: '0px 0px -40px 0px' }}
      transition={{ duration: 0.6, ease: EASE, delay }}
      {...props}
    >
      {children}
    </Component>
  );
}
