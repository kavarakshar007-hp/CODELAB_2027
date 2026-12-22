export function BrandMark({
  className = 'w-7 h-7',
  variant = 'light',
}: {
  className?: string;
  variant?: 'light' | 'dark';
}) {
  const primary = variant === 'light' ? '#88BDBC' : '#254E58';
  const secondary = variant === 'light' ? '#FFFFFF' : '#112D32';

  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <rect x="2" y="2" width="28" height="28" rx="6" stroke={primary} strokeWidth="1.75" />
      <path
        d="M8 21C10.5 14.5 13.5 11.5 16 11.5C18.5 11.5 21.5 14.5 24 21"
        stroke={primary}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx="8" cy="21" r="2.2" fill={secondary} />
      <circle cx="16" cy="11.5" r="2.2" fill={primary} />
      <circle cx="24" cy="21" r="2.2" fill={secondary} />
      <path d="M10.5 21H21.5" stroke={secondary} strokeOpacity="0.45" strokeWidth="1.25" strokeDasharray="2 2" />
    </svg>
  );
}
