import type { EventTypeConfig } from '../config/eventTypes';

interface EventOrnamentProps {
  style: EventTypeConfig['ornamentStyle'];
  color: string;
}

export function EventOrnament({ style, color }: EventOrnamentProps) {
  switch (style) {
    case 'arch':
      return (
        <svg
          width="120"
          height="24"
          viewBox="0 0 120 24"
          fill="none"
          className="mx-auto"
          aria-hidden="true"
        >
          <path d="M8 12 H44" stroke={color} strokeWidth="1" opacity="0.5" />
          <path d="M76 12 H112" stroke={color} strokeWidth="1" opacity="0.5" />
          <path
            d="M50 18 C50 9 60 4 60 4 C60 4 70 9 70 18"
            stroke={color}
            strokeWidth="1.4"
          />
          <circle cx="60" cy="14" r="2.2" fill={color} />
        </svg>
      );

    case 'botanical':
      return (
        <svg
          width="120"
          height="24"
          viewBox="0 0 120 24"
          fill="none"
          className="mx-auto"
          aria-hidden="true"
        >
          <path d="M10 12 H45" stroke={color} strokeWidth="1" opacity="0.45" />
          <path d="M75 12 H110" stroke={color} strokeWidth="1" opacity="0.45" />
          <path
            d="M60 19 C56 14 53 10 53 6 C57 6 60 9 60 13 C60 9 63 6 67 6 C67 10 64 14 60 19 Z"
            stroke={color}
            strokeWidth="1.3"
          />
        </svg>
      );

    case 'islamic':
      return (
        <svg
          width="120"
          height="24"
          viewBox="0 0 120 24"
          fill="none"
          className="mx-auto"
          aria-hidden="true"
        >
          <path d="M10 12 H44" stroke={color} strokeWidth="1" opacity="0.45" />
          <path d="M76 12 H110" stroke={color} strokeWidth="1" opacity="0.45" />
          <rect
            x="54"
            y="6"
            width="12"
            height="12"
            transform="rotate(45 60 12)"
            stroke={color}
            strokeWidth="1.3"
          />
          <circle cx="60" cy="12" r="2.2" fill={color} />
        </svg>
      );

    case 'heritage':
      return (
        <svg
          width="120"
          height="24"
          viewBox="0 0 120 24"
          fill="none"
          className="mx-auto"
          aria-hidden="true"
        >
          <path d="M8 14 H42" stroke={color} strokeWidth="1" opacity="0.45" />
          <path d="M78 14 H112" stroke={color} strokeWidth="1" opacity="0.45" />
          <path
            d="M46 16 L54 6 L60 14 L66 6 L74 16"
            stroke={color}
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'cradle':
      return (
        <svg
          width="120"
          height="24"
          viewBox="0 0 120 24"
          fill="none"
          className="mx-auto"
          aria-hidden="true"
        >
          <path d="M10 12 H44" stroke={color} strokeWidth="1" opacity="0.45" />
          <path d="M76 12 H110" stroke={color} strokeWidth="1" opacity="0.45" />
          <path
            d="M63 5 A7 7 0 1 0 65 18 A5.5 5.5 0 1 1 63 5 Z"
            fill={color}
            opacity="0.85"
          />
        </svg>
      );

    case 'architectural':
      return (
        <svg
          width="120"
          height="20"
          viewBox="0 0 120 20"
          fill="none"
          className="mx-auto"
          aria-hidden="true"
        >
          <path d="M12 10 H48" stroke={color} strokeWidth="1.2" opacity="0.5" />
          <rect x="55" y="5" width="10" height="10" stroke={color} strokeWidth="1.4" />
          <path d="M72 10 H108" stroke={color} strokeWidth="1.2" opacity="0.5" />
        </svg>
      );
  }
}
