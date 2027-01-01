const glyphs = {
  create: (
    <>
      <path d="M5 2h15a3 3 0 0 1 3 3v2L12 18l-2 8 8-2 5-5v8a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3V5a3 3 0 0 1 3-3Z" />
      <path className="cutout" d="M7 7h11v2.5H7zm0 5h7v2.5H7z" />
      <path d="m14 19 10-10 4 4-10 10-5 1zm11.5-11.5 1.4-1.4a2 2 0 0 1 2.8 0l1.2 1.2a2 2 0 0 1 0 2.8l-1.4 1.4z" />
    </>
  ),
  templates: (
    <>
      <path d="m5.5 7-3.2.9A2.5 2.5 0 0 0 .5 11l4.1 15q.3 1 1 1.5zm21 0 3.2.9a2.5 2.5 0 0 1 1.8 3.1l-4.1 15q-.3 1-1 1.5z" />
      <rect x="7.5" y="3" width="17" height="26" rx="2.5" />
      <path
        className="cutout"
        d="M16 18c-1-.9-5.5-4-5.5-6.5C10.5 8 14.6 7.4 16 10c1.4-2.6 5.5-2 5.5 1.5C21.5 14 17 17.1 16 18ZM11 21h10v2H11Z"
      />
    </>
  ),
  cards: (
    <>
      <path d="M2 13V11L5 9V5a2 2 0 0 1 2-2h18a2 2 0 0 1 2 2v4l3 2v2l-14 8Z" />
      <path className="cutout" d="M7 5h18v10l-9 5-9-5Z" />
      <path d="M11 8h10v3h-3.5v5h-3v-5H11ZM1 15l15 8.5L31 15v11a3 3 0 0 1-3 3H4a3 3 0 0 1-3-3Z" />
    </>
  ),
  pay: (
    <>
      <path d="M2 11V9a3 3 0 0 1 2-3l17-4a2.5 2.5 0 0 1 3 2.5V7H6a2 2 0 0 0-2 2h22a3 3 0 0 1 3 3v1h-6a5.5 5.5 0 0 0 0 11h6v2a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3Z" />
      <path d="M23 15h7a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1h-7a3.5 3.5 0 0 1 0-7" />
      <circle className="cutout" cx="23.5" cy="18.5" r="1.5" />
    </>
  ),
};

export function ShortcutIcon({ name }: { name: keyof typeof glyphs }) {
  return (
    <span className="shortcut-icon" aria-hidden="true">
      <svg width="32" height="32" viewBox="0 0 32 32" fill="currentColor">
        {glyphs[name]}
      </svg>
    </span>
  );
}
