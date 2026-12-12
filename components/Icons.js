const base = { width: 20, height: 20, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true };

export const SearchIcon = (p) => (<svg {...base} {...p}><circle cx="11" cy="11" r="7" /><path d="M16.5 16.5 21 21" /></svg>);
export const ClockIcon = (p) => (<svg {...base} {...p}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>);
export const PlusIcon = (p) => (<svg {...base} {...p}><path d="M12 5v14M5 12h14" /></svg>);
export const BackIcon = (p) => (<svg {...base} {...p}><path d="M15 5l-7 7 7 7" /></svg>);
export const RestaurantIcon = (p) => (<svg {...base} {...p}><path d="M5 3v5a2 2 0 0 0 4 0V3M7 10v11M17 3c-2 2-3 5-3 8h3v10" /></svg>);
export const CameraIcon = (p) => (<svg {...base} {...p}><path d="M4 8h3l2-3h6l2 3h3v11H4z" /><circle cx="12" cy="13" r="3.5" /></svg>);
export const ChevronIcon = (p) => (<svg {...base} {...p}><path d="M6 9l6 6 6-6" /></svg>);
export const SunIcon = ({ off, ...p }) => (
  <svg {...base} {...p}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    {off && <path d="M3 3l18 18" />}
  </svg>
);
