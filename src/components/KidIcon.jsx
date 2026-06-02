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
  head: <><circle cx="12" cy="8.5" r="4" /><path d="M7 20v-1.5a5 5 0 0 1 10 0V20M10.5 8.5h.1m2.8 0h.1m-3 2c.8.7 2.2.7 3 0" /></>,
  chest: <><path d="M8.5 5.5 12 7l3.5-1.5L18 9l-1.2 10H7.2L6 9l2.5-3.5Z" /><path d="M12 7v6m-2.5 0h5" /></>,
  tummy: <><path d="M8.5 5.5 12 7l3.5-1.5L18 9l-1.2 10H7.2L6 9l2.5-3.5Z" /><path d="M9.3 14.5c1.4-1 4-1 5.4 0M12 12.2h.1" /></>,
  arm: <><path d="M9 6.5 6.5 8 4 15.5c-.4 1.3.2 2.2 1.3 2.5 1 .3 1.8-.2 2.2-1.3L10 11" /><path d="M15 6.5 17.5 8l2.5 7.5c.4 1.3-.2 2.2-1.3 2.5-1 .3-1.8-.2-2.2-1.3L14 11" /></>,
  leg: <><path d="M9 5.5h6l.7 6.5 2 6.5c.3 1-.3 1.8-1.3 2-1 .2-1.7-.4-1.9-1.3L12 13l-2.5 6.2c-.2.9-.9 1.5-1.9 1.3-1-.2-1.6-1-1.3-2l2-6.5.7-6.5Z" /></>,
  backBody: <><circle cx="12" cy="6.5" r="2.5" /><path d="M8 20v-7.5a4 4 0 0 1 8 0V20M9.5 12.5h5m-2.5 0V18" /></>,
  edit: <><path d="m14.5 5.5 4 4M6 18l1-4 8.8-8.8a1.4 1.4 0 0 1 2 0l1 1a1.4 1.4 0 0 1 0 2L10 17l-4 1Z" /></>,
  trash: <><path d="M6.5 8h11M9 8V5.5h6V8m1.5 0-.7 11h-7.6L7.5 8m3 3v5m3-5v5" /></>,
  check: <path d="m6 12.5 4 4 8-9" />,
  close: <path d="m7 7 10 10M17 7 7 17" />,
};

export default function KidIcon({ name, size = 24, className = '' }) {
  return (
    <svg className={`kid-icon ${className}`} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  );
}
