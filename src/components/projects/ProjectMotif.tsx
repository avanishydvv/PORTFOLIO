import type { ProjectVisualMotif } from "@/types/project";

/**
 * Restrained architectural vector motifs for projects without uploaded cover screenshots.
 * Never simulates fake application UI screenshots.
 */
export function ProjectMotif({ motif }: { motif: ProjectVisualMotif }) {
  if (motif === "organ-grid") {
    return (
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 320 120"
        fill="none"
        aria-hidden="true"
      >
        <rect
          x="24"
          y="22"
          width="88"
          height="76"
          rx="4"
          stroke="currentColor"
          strokeOpacity="0.22"
        />
        <rect
          x="208"
          y="22"
          width="88"
          height="76"
          rx="4"
          stroke="currentColor"
          strokeOpacity="0.22"
        />
        <path
          d="M112 60H208"
          stroke="currentColor"
          strokeOpacity="0.35"
          strokeDasharray="4 4"
        />
        <circle cx="160" cy="60" r="10" fill="var(--accent)" fillOpacity="0.22" stroke="var(--accent-border)" />
        <circle cx="160" cy="60" r="3.5" fill="var(--accent-indicator)" />
        <path d="M40 44H92M40 58H80M40 72H70" stroke="currentColor" strokeOpacity="0.3" strokeWidth="1.5" />
        <path d="M224 44H276M224 58H264M224 72H254" stroke="currentColor" strokeOpacity="0.3" strokeWidth="1.5" />
      </svg>
    );
  }

  if (motif === "focus-rings") {
    return (
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 320 120"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="160" cy="60" r="44" stroke="currentColor" strokeOpacity="0.18" />
        <circle cx="160" cy="60" r="31" stroke="currentColor" strokeOpacity="0.28" strokeDasharray="3 4" />
        <path
          d="M160 16 A44 44 0 0 1 204 60"
          stroke="var(--accent-indicator)"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <circle cx="160" cy="60" r="4" fill="var(--accent-indicator)" />
        <path d="M36 60H96M224 60H284" stroke="currentColor" strokeOpacity="0.2" />
      </svg>
    );
  }

  return (
    <svg
      width="100%"
      height="100%"
      viewBox="0 0 320 120"
      fill="none"
      aria-hidden="true"
    >
      <rect x="28" y="20" width="264" height="20" rx="3" stroke="currentColor" strokeOpacity="0.22" />
      <rect x="28" y="50" width="264" height="20" rx="3" stroke="currentColor" strokeOpacity="0.22" />
      <rect x="28" y="80" width="264" height="20" rx="3" stroke="currentColor" strokeOpacity="0.16" />
      <circle cx="42" cy="30" r="3.5" fill="var(--accent-indicator)" />
      <circle cx="42" cy="60" r="3.5" fill="currentColor" fillOpacity="0.4" />
      <circle cx="42" cy="90" r="3.5" fill="currentColor" fillOpacity="0.25" />
      <path d="M56 30H188M56 60H156M56 90H136" stroke="currentColor" strokeOpacity="0.32" strokeWidth="1.5" />
      <path d="M236 30H276M248 60H276M256 90H276" stroke="currentColor" strokeOpacity="0.2" strokeWidth="1.5" />
    </svg>
  );
}
