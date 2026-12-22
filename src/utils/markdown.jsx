/**
 * A small, safe Markdown renderer: builds React elements (never raw HTML) and
 * only allows http(s), mailto and site-relative links.
 * Supports headings, lists, quotes, code blocks, **bold**, *italic*, `code`
 * and [links](url).
 */
const SAFE_URL = /^(https?:\/\/|mailto:|\/(?!\/))/i;
const INLINE = /(\*\*([^*]+)\*\*)|(\*([^*\n]+)\*)|(`([^`]+)`)|(\[([^\]]+)\]\(([^)\s]+)\))/;

function inline(text, keyBase = 'i') {
  const nodes = [];
  let rest = text;
  let n = 0;
  let match = INLINE.exec(rest);
  while (match) {
    if (match.index > 0) nodes.push(rest.slice(0, match.index));
    const key = `${keyBase}-${n}`;
    if (match[1]) nodes.push(<strong key={key}>{inline(match[2], key)}</strong>);
    else if (match[3]) nodes.push(<em key={key}>{inline(match[4], key)}</em>);
    else if (match[5]) nodes.push(<code key={key}>{match[6]}</code>);
    else {
      const [label, url] = [match[8], match[9]];
      nodes.push(
        SAFE_URL.test(url) ? (
          <a key={key} href={url} {...(url.startsWith('http') && { target: '_blank', rel: 'noopener noreferrer' })}>
            {label}
          </a>
        ) : (
          label
        ),
      );
    }
    rest = rest.slice(match.index + match[0].length);
    n += 1;
    match = INLINE.exec(rest);
  }
  if (rest) nodes.push(rest);
  return nodes;
}

const BLOCK_START = /^(#{1,4}\s|\s*[-*]\s|\s*\d+[.)]\s|>|```)/;

function parse(source) {
  const lines = String(source || '').replace(/\r\n?/g, '\n').split('\n');
  const blocks = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      i += 1;
    } else if (line.startsWith('```')) {
      const code = [];
      i += 1;
      while (i < lines.length && !lines[i].startsWith('```')) code.push(lines[i++]);
      i += 1;
      blocks.push({ type: 'code', text: code.join('\n') });
    } else if (/^#{1,4}\s/.test(line)) {
      const [, hashes, text] = line.match(/^(#{1,4})\s+(.*)$/) ?? [];
      blocks.push({ type: 'heading', level: Math.min(4, Math.max(2, hashes?.length ?? 2)), text: text ?? '' });
      i += 1;
    } else if (/^\s*[-*]\s+/.test(line) || /^\s*\d+[.)]\s+/.test(line)) {
      const ordered = /^\s*\d/.test(line);
      const marker = ordered ? /^\s*\d+[.)]\s+/ : /^\s*[-*]\s+/;
      const items = [];
      while (i < lines.length && marker.test(lines[i])) items.push(lines[i++].replace(marker, ''));
      blocks.push({ type: ordered ? 'ol' : 'ul', items });
    } else if (line.startsWith('>')) {
      const quote = [];
      while (i < lines.length && lines[i].startsWith('>')) quote.push(lines[i++].replace(/^>\s?/, ''));
      blocks.push({ type: 'quote', text: quote.join(' ') });
    } else {
      const paragraph = [line];
      i += 1;
      while (i < lines.length && lines[i].trim() && !BLOCK_START.test(lines[i])) paragraph.push(lines[i++]);
      blocks.push({ type: 'p', text: paragraph.join(' ') });
    }
  }
  return blocks;
}

export function Markdown({ source, className = 'prose' }) {
  return (
    <div className={className}>
      {parse(source).map((block, index) => {
        const key = `b${index}`;
        switch (block.type) {
          case 'heading': {
            const Tag = `h${block.level}`;
            return <Tag key={key}>{inline(block.text, key)}</Tag>;
          }
          case 'ul':
          case 'ol': {
            const Tag = block.type;
            return (
              <Tag key={key}>
                {block.items.map((item, j) => (
                  <li key={`${key}-${j}`}>{inline(item, `${key}-${j}`)}</li>
                ))}
              </Tag>
            );
          }
          case 'quote':
            return <blockquote key={key}>{inline(block.text, key)}</blockquote>;
          case 'code':
            return (
              <pre key={key}>
                <code>{block.text}</code>
              </pre>
            );
          default:
            return <p key={key}>{inline(block.text, key)}</p>;
        }
      })}
    </div>
  );
}

/** Render `*highlighted*` words for headings. */
export function highlight(text = '') {
  return String(text)
    .split(/(\*[^*]+\*)/g)
    .filter(Boolean)
    .map((part, i) =>
      part.startsWith('*') && part.endsWith('*') ? (
        <em key={i} className="hl">
          {part.slice(1, -1)}
        </em>
      ) : (
        part
      ),
    );
}

export const stripMarkdown = (text = '') =>
  String(text).replace(/\*\*|\*|`|^#+\s*/gm, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1');
