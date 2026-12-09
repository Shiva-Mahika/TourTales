import { useState } from 'react';

interface ResilientImageProps {
  src?: string | null;
  alt: string;
  className?: string;
  title?: string;
  category?: string;
}

export function ResilientImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  title,
  category,
}: ResilientImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#EBE5D9] text-[#11223A] p-6 text-center select-none ${className}`}
        role="img"
        aria-label={alt}
      >
        <svg
          width="36"
          height="36"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#B85328"
          strokeWidth="1.5"
          className="mb-2 opacity-80"
          aria-hidden="true"
        >
          <path d="M3 21h18M5 21V9l7-5 7 5v12M9 21v-6h6v6" />
        </svg>
        <span className="font-display text-lg font-semibold leading-snug">
          {title || alt}
        </span>
        {category && (
          <span className="text-xs text-[#3A4D66] mt-1">{category}</span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
