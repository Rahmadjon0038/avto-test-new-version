/** Futerdagi mobil ilovani yuklab olish tugmalari. */
export default function StoreBadges() {
  return (
    <div className="storeBadges">
      <a
        className="storeBadge"
        href="https://apps.apple.com/us/app/topshirdi/id6781198005"
        target="_blank"
        rel="noreferrer"
      >
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M16.37 12.62c.02 2.6 2.28 3.46 2.3 3.47-.02.06-.36 1.24-1.19 2.45-.72 1.05-1.46 2.09-2.64 2.11-1.15.02-1.52-.68-2.84-.68s-1.73.66-2.82.7c-1.13.04-2-1.13-2.72-2.17-1.48-2.14-2.61-6.05-1.09-8.69a4.22 4.22 0 0 1 3.57-2.16c1.11-.02 2.17.75 2.85.75.68 0 1.96-.93 3.3-.79.56.02 2.14.23 3.16 1.71-.08.05-1.89 1.1-1.88 3.3zM14.2 6.24c.6-.73 1.01-1.74.9-2.74-.87.03-1.92.58-2.54 1.3-.56.65-1.05 1.68-.91 2.67.97.07 1.95-.49 2.55-1.23z" />
        </svg>
        App Store
      </a>
      <a
        className="storeBadge"
        href="https://play.google.com/store/apps/details?id=uz.roadtest.app"
        target="_blank"
        rel="noreferrer"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path fill="#00d3ff" d="M3.6 2.3c-.2.2-.35.55-.35 1v17.4c0 .45.13.8.36 1L13.3 12z" />
          <path fill="#00e676" d="M16.6 8.7 13.3 12 3.6 2.3c.36-.34.9-.4 1.55-.04z" />
          <path fill="#ffc400" d="m16.6 8.7 3.6 2.05c1.07.6 1.07 1.9 0 2.5l-3.6 2.05L13.3 12z" />
          <path fill="#ff3d47" d="m3.6 21.7 9.7-9.7 3.3 3.3-11.45 6.44c-.65.36-1.19.3-1.55-.04z" />
        </svg>
        Google Play
      </a>
    </div>
  );
}
