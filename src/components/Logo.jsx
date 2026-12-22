/** Monogram mark, or the uploaded logo when one is set in Website Settings. */
export default function Logo({ text = 'IH', imageUrl, size = 36 }) {
  if (imageUrl) {
    return <img className="logo-image" src={imageUrl} alt="" width={size} height={size} />;
  }
  return (
    <span className="logo-mark" style={{ '--logo-size': `${size}px` }} aria-hidden="true">
      {text.slice(0, 3)}
    </span>
  );
}
