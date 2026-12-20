interface BrandMarkProps {
  className?: string;
}

export function BrandMark({ className = 'w-7 h-7' }: BrandMarkProps) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Subtle outer frame */}
      <rect
        x="6"
        y="12"
        width="24"
        height="18"
        rx="2"
        stroke="currentColor"
        strokeWidth="1.15"
      />
      {/* Lid line */}
      <path
        d="M4.5 12H31.5"
        stroke="currentColor"
        strokeWidth="1.15"
        strokeLinecap="round"
      />
      {/* Center ribbon vertical */}
      <path
        d="M18 12V30"
        stroke="currentColor"
        strokeWidth="1.15"
      />
      {/* Delicate bow loops */}
      <path
        d="M18 12C15 12 10.5 9.8 11.2 6.8C11.8 4.4 14.8 4.5 16.6 7.4L18 12Z"
        stroke="currentColor"
        strokeWidth="1.15"
        strokeLinejoin="round"
      />
      <path
        d="M18 12C21 12 25.5 9.8 24.8 6.8C24.2 4.4 21.2 4.5 19.4 7.4L18 12Z"
        stroke="currentColor"
        strokeWidth="1.15"
        strokeLinejoin="round"
      />
      {/* Center spark dot */}
      <circle cx="18" cy="12" r="1.4" fill="currentColor" />
    </svg>
  );
}
