import React from 'react';

const paths = {
  heart: <path d="M12 20s-7-4.4-7-9.1C5 7.6 7.2 6 9.4 6c1.4 0 2.3.7 2.6 1.5.4-.8 1.3-1.5 2.7-1.5C16.9 6 19 7.6 19 10.9 19 15.6 12 20 12 20Z" />,
  star: <path d="m12 4 2.3 4.8 5.2.7-3.8 3.7.9 5.2-4.6-2.5-4.6 2.5.9-5.2-3.8-3.7 5.2-.7L12 4Z" />,
  shield: <path d="M12 3.8 19 7v4.7c0 4.2-2.9 7.4-7 8.7-4.1-1.3-7-4.5-7-8.7V7l7-3.2Zm-3 8.1 2 2 4.2-4.2" />,
  face: <><circle cx="12" cy="12" r="8" /><path d="M9.2 10h.1m5.4 0h.1M8.8 14.2c1.7 1.8 4.7 1.8 6.4 0" /></>,
  sad: <><circle cx="12" cy="12" r="8" /><path d="M9.2 10h.1m5.4 0h.1M8.8 16c1.7-1.8 4.7-1.8 6.4 0" /></>,
  location: <><path d="M18 10c0 4.4-6 10-6 10S6 14.4 6 10a6 6 0 1 1 12 0Z" /><circle cx="12" cy="10" r="2" /></>,
  phone: <path d="M8 4.5 10 8 8.6 9.6c.9 2 2 3.1 4 4l1.6-1.4 3.4 2c.4.2.5.7.3 1.1-.8 1.7-2 2.5-3.7 2.2-4.8-.8-8.9-4.9-9.7-9.7-.3-1.7.5-2.9 2.2-3.7.4-.2.9 0 1.3.4Z" />,
  info: <><circle cx="12" cy="12" r="8" /><path d="M12 11v5m0-8h.1" /></>,
  arrow: <path d="m9 6 6 6-6 6" />,
  back: <path d="m15 6-6 6 6 6" />,
  rotate: <><path d="M18 9a6 6 0 0 0-10-2L6 9" /><path d="M6 5v4h4m-4 6a6 6 0 0 0 10 2l2-2m0 4v-4h-4" /></>,
  plus: <path d="M12 6v12m-6-6h12" />,
};

export default function KidIcon({ name, size = 24, className = '' }) {
  return (
    <svg className={`kid-icon ${className}`} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  );
}
