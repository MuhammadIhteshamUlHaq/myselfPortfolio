const HEX = /^#[0-9a-f]{6}$/i;

function luminance(hex) {
  const channel = (i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5);
}

/** Apply the accent colours chosen in Website Settings. */
export function applyTheme(settings = {}) {
  const root = document.documentElement.style;
  const accent = HEX.test(settings.accent_color) ? settings.accent_color : null;
  const accent2 = HEX.test(settings.accent_color_2) ? settings.accent_color_2 : null;
  if (accent) {
    root.setProperty('--accent', accent);
    // Pick readable text for filled accent buttons.
    root.setProperty('--on-accent', luminance(accent) > 0.18 ? '#07080b' : '#ffffff');
  }
  if (accent2) root.setProperty('--accent-2', accent2);

  if (settings.favicon_url) {
    const link = document.querySelector('link[rel="icon"]');
    if (link) {
      link.removeAttribute('type');
      link.href = settings.favicon_url;
    }
  }
}
