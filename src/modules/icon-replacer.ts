import { logger } from '@/config';

/**
 * Icon Replacer Module
 * Renders local SVG icons without external dependencies or font-specific glyphs.
 */
export class IconReplacer {
  private iconObserver: IntersectionObserver | null = null;
  private readonly strokeMap: Record<string, string> = {
    'chevron-down': '<path d="m6 9 6 6 6-6"/>',
    'chevron-down-outline': '<path d="m6 9 6 6 6-6"/>',
    'arrow-forward-outline': '<path d="M4 12h16m-6-6 6 6-6 6"/>',
    'arrow-up-outline': '<path d="M12 20V4m-6 6 6-6 6 6"/>',
    'search-outline': '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
    'close-outline': '<path d="m6 6 12 12M6 18 18 6"/>',
    'person-outline': '<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',
    'school-outline': '<path d="m2 9 10-5 10 5-10 5L2 9Zm4 2v6c4 3 8 3 12 0v-6m4-2v8"/>',
    'document-text-outline': '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9l-6-6Zm0 0v6h6M8 13h8m-8 4h6"/>',
    'planet-outline': '<circle cx="12" cy="12" r="7"/><ellipse cx="12" cy="12" rx="11" ry="3" transform="rotate(-32 12 12)"/>',
    'ribbon-outline': '<circle cx="12" cy="8" r="5"/><path d="m8 12-2 9 6-3 6 3-2-9"/>',
    'library-outline': '<path d="M4 4h5v16H4V4Zm5 0h5v16H9m8-16 4 15-4 1-4-15 4-1ZM4 8h5m0 8h5"/>',
    'briefcase-outline': '<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12c5 3 13 3 18 0m-9 1v3"/>',
    'cube-outline': '<path d="m12 3 9 5v9l-9 5-9-5V8l9-5Zm0 10 9-5m-9 5L3 8m9 5v9M7.5 5.5l9 5"/>',
    'copy-outline': '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',
    'send-outline': '<path d="m21 3-7 18-4-7-7-4L21 3ZM10 14 21 3"/>',
    'open-outline': '<path d="M14 3h7v7m0-7L10 14M10 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5"/>',
    'newspaper-outline': '<path d="M19 21H5a2 2 0 0 1-2-2V4h14v15a2 2 0 0 0 4 0V8h-4M7 8h6m-6 4h6m-6 4h6"/>',
    'analytics-outline': '<path d="M4 3v17h17M8 16v-5m5 5V6m5 10v-8"/>',
    'shield-checkmark-outline': '<path d="m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6l8-3Zm-4 9 3 3 5-6"/>',
    'wallet-outline': '<path d="M20 8V5H6a3 3 0 0 0 0 6h15v10H6a3 3 0 0 1-3-3V8m18 7h-5v3h5"/>',
    'calculator-outline': '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 11h1m6 0h1m-8 4h1m6 0h1m-8 3h1m6 0h1"/>',
    'log-in-outline': '<path d="M14 3h5a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-5M3 12h12m-5-5 5 5-5 5"/>',
    'cash-outline': '<rect x="2" y="5" width="20" height="14" rx="2"/><circle cx="12" cy="12" r="3"/><path d="M6 12h.01M18 12h.01"/>',
    'checkmark-circle-outline': '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
    'checkmark-circle': '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
    'book-outline': '<path d="M12 5v16m0-16C8 2 4 3 2 4v15c3-1 6-1 10 2 4-3 7-3 10-2V4c-2-1-6-2-10 1Z"/>',
    'sunny-outline': '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
    'terminal-outline': '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m7 9 3 3-3 3m6 0h4"/>',
    'pulse-outline': '<path d="M2 12h5l3-8 4 16 3-8h5"/>',
    'link-outline': '<path d="m10 13 4-4m-5 6-2 2a4 4 0 0 1-6-6l4-4a4 4 0 0 1 6 0m2 2 2-2a4 4 0 0 1 6 6l-4 4a4 4 0 0 1-6 0"/>',
    'file-tray-outline': '<path d="M3 14 6 4h12l3 10v6H3v-6Zm0 0h5l2 3h4l2-3h5"/>',
    'cloud-offline-outline': '<path d="m3 3 18 18M8 8a6 6 0 0 0-2 4 3 3 0 0 0 0 6h12m-6-12a6 6 0 0 1 6 6 3 3 0 0 1 3 3"/>',
    'git-branch-outline': '<circle cx="6" cy="5" r="2"/><circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M6 7v10m12-10c0 6-12 3-12 10"/>',
    'layers-outline': '<path d="m12 3 10 5-10 5L2 8l10-5ZM2 12l10 5 10-5M2 16l10 5 10-5"/>',
    'hardware-chip-outline': '<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 10h6v4H9v-4Zm0-7v3m6-3v3m-6 12v3m6-3v3M3 9h3m-3 6h3m12-6h3m-3 6h3"/>',
    'download-outline': '<path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/>',
    'git-compare-outline': '<circle cx="6" cy="5" r="2"/><circle cx="18" cy="19" r="2"/><path d="M6 7v10h5m-3-3 3 3-3 3m10-3V7h-5m3-3-3 3 3 3"/>',
    'time-outline': '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/>',
    'compass-outline': '<circle cx="12" cy="12" r="9"/><path d="m16 8-3 5-5 3 3-5 5-3Z"/>',
    'chatbubbles-outline': '<path d="M15 4H5a2 2 0 0 0-2 2v8l4-3h8a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2Zm-7 10v2a2 2 0 0 0 2 2h7l4 3V11a2 2 0 0 0-2-2"/>',
    'folder-open-outline': '<path d="M3 20V5a2 2 0 0 1 2-2h5l3 4h6a2 2 0 0 1 2 2v2M3 20l3-9h16l-3 9H3Z"/>',
    'construct-outline': '<path d="M14 4a6 6 0 0 0-7 7l-5 5a3 3 0 0 0 4 4l5-5a6 6 0 0 0 7-7l-4 4-4-4 4-4Z"/>',
    'flash-outline': '<path d="m13 2-9 12h7l-1 8 10-13h-7l1-7Z"/>'
  };

  private readonly svgMap: Record<string, string> = {
    'logo-github': `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style="width: 100%; height: 100%;"><path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222 0 1.606-.014 2.896-.014 3.293 0 .319.216.694.825.576C20.566 22.097 24 17.592 24 12.297c0-6.627-5.373-12-12-12" fill="#ffdb70"/></svg>`,
    'logo-linkedin': `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style="width: 100%; height: 100%;"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" fill="#ffdb70"/></svg>`,
    'logo-facebook': `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style="width: 100%; height: 100%;"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" fill="#ffdb70"/></svg>`,
    'mail-outline': `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style="width: 100%; height: 100%;"><path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z" fill="#ffdb70"/></svg>`,
    'location-outline': `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style="width: 100%; height: 100%;"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" fill="#ffdb70"/></svg>`,
    'logo-twitter': `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style="width: 100%; height: 100%;"><path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z" fill="#ffdb70"/></svg>`,
    'logo-instagram': `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style="width: 100%; height: 100%;"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" fill="#ffdb70"/></svg>`,
    'eye-outline': `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style="width: 100%; height: 100%;"><path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z" fill="#ffdb70"/></svg>`,
    'calendar-outline': `<svg viewBox="0 0 16 16" fill="currentColor" xmlns="http://www.w3.org/2000/svg" style="width: 100%; height: 100%;"><path d="M3.5 0a.5.5 0 0 1 .5.5V1h8V.5a.5.5 0 0 1 1 0V1h1a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V5h16V4H0V3a2 2 0 0 1 2-2h1V.5a.5.5 0 0 1 .5-.5" fill="#ffdb70"/></svg>`,
    'code-slash-outline': `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style="width: 100%; height: 100%;"><path d="M9.4 16.6 4.8 12l4.6-4.6M14.6 7.4l4.6 4.6-4.6 4.6M13.2 4.8 10.8 19.2" stroke="#ffdb70" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    'color-palette-outline': `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style="width: 100%; height: 100%;"><path d="M12 4a8 8 0 0 0 0 16h1.25a1.75 1.75 0 0 0 1.36-2.85 1.7 1.7 0 0 1-.36-1.05c0-.97.78-1.75 1.75-1.75h1A3 3 0 0 0 20 11.3C19.65 7.2 16.2 4 12 4Z" stroke="#ffdb70" stroke-width="1.8" stroke-linejoin="round"/><path d="M7.9 11.2h.01M9.9 7.9h.01M14 8.1h.01" stroke="#ffdb70" stroke-width="2.3" stroke-linecap="round"/></svg>`,
    'server-outline': `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style="width: 100%; height: 100%;"><path d="M5 5.75A1.75 1.75 0 0 1 6.75 4h10.5A1.75 1.75 0 0 1 19 5.75v3.5A1.75 1.75 0 0 1 17.25 11H6.75A1.75 1.75 0 0 1 5 9.25v-3.5ZM5 14.75A1.75 1.75 0 0 1 6.75 13h10.5A1.75 1.75 0 0 1 19 14.75v3.5A1.75 1.75 0 0 1 17.25 20H6.75A1.75 1.75 0 0 1 5 18.25v-3.5Z" stroke="#ffdb70" stroke-width="1.8"/><path d="M8 7.5h.01M8 16.5h.01M11 7.5h5M11 16.5h5" stroke="#ffdb70" stroke-width="1.8" stroke-linecap="round"/></svg>`,
    'sparkles-outline': `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style="width: 100%; height: 100%;"><path d="m12 3 1.25 4.25L17.5 8.5l-4.25 1.25L12 14l-1.25-4.25L6.5 8.5l4.25-1.25L12 3ZM18 13l.75 2.25L21 16l-2.25.75L18 19l-.75-2.25L15 16l2.25-.75L18 13ZM6.5 14l.55 1.45 1.45.55-1.45.55L6.5 18l-.55-1.45L4.5 16l1.45-.55L6.5 14Z" stroke="#ffdb70" stroke-width="1.7" stroke-linejoin="round"/></svg>`,
    'trophy-outline': `<svg viewBox="0 0 16 16" fill="currentColor" xmlns="http://www.w3.org/2000/svg" style="width: 100%; height: 100%;"><path d="M2.5.5A.5.5 0 0 1 3 0h10a.5.5 0 0 1 .5.5q0 .807-.034 1.536a3 3 0 1 1-1.133 5.89c-.79 1.865-1.878 2.777-2.833 3.011v2.173l1.425.356c.194.048.377.135.537.255L13.3 15.1a.5.5 0 0 1-.3.9H3a.5.5 0 0 1-.3-.9l1.838-1.379c.16-.12.343-.207.537-.255L6.5 13.11v-2.173c-.955-.234-2.043-1.146-2.833-3.012a3 3 0 1 1-1.132-5.89A33 33 0 0 1 2.5.5m.099 2.54a2 2 0 0 0 .72 3.935c-.333-1.05-.588-2.346-.72-3.935m10.083 3.935a2 2 0 0 0 .72-3.935c-.133 1.59-.388 2.885-.72 3.935M3.504 1q.01.775.056 1.469c.13 2.028.457 3.546.87 4.667C5.294 9.48 6.484 10 7 10a.5.5 0 0 1 .5.5v2.61a1 1 0 0 1-.757.97l-1.426.356a.5.5 0 0 0-.179.085L4.5 15h7l-.638-.479a.5.5 0 0 0-.18-.085l-1.425-.356a1 1 0 0 1-.757-.97V10.5A.5.5 0 0 1 9 10c.516 0 1.706-.52 2.57-2.864.413-1.12.74-2.64.87-4.667q.045-.694.056-1.469z" fill="#ffdb70"/></svg>`,
    'medal-first': `<svg viewBox="0 0 16 16" fill="currentColor" xmlns="http://www.w3.org/2000/svg" style="width: 100%; height: 100%;"><path d="M2.5.5A.5.5 0 0 1 3 0h10a.5.5 0 0 1 .5.5q0 .807-.034 1.536a3 3 0 1 1-1.133 5.89c-.79 1.865-1.878 2.777-2.833 3.011v2.173l1.425.356c.194.048.377.135.537.255L13.3 15.1a.5.5 0 0 1-.3.9H3a.5.5 0 0 1-.3-.9l1.838-1.379c.16-.12.343-.207.537-.255L6.5 13.11v-2.173c-.955-.234-2.043-1.146-2.833-3.012a3 3 0 1 1-1.132-5.89A33 33 0 0 1 2.5.5m.099 2.54a2 2 0 0 0 .72 3.935c-.333-1.05-.588-2.346-.72-3.935m10.083 3.935a2 2 0 0 0 .72-3.935c-.133 1.59-.388 2.885-.72 3.935M3.504 1q.01.775.056 1.469c.13 2.028.457 3.546.87 4.667C5.294 9.48 6.484 10 7 10a.5.5 0 0 1 .5.5v2.61a1 1 0 0 1-.757.97l-1.426.356a.5.5 0 0 0-.179.085L4.5 15h7l-.638-.479a.5.5 0 0 0-.18-.085l-1.425-.356a1 1 0 0 1-.757-.97V10.5A.5.5 0 0 1 9 10c.516 0 1.706-.52 2.57-2.864.413-1.12.74-2.64.87-4.667q.045-.694.056-1.469z" fill="#ffdb70"/></svg>`,
    'medal-second': `<svg viewBox="0 0 512 512" fill="currentColor" xmlns="http://www.w3.org/2000/svg" style="width: 100%; height: 100%;"><path d="M223.7 130.8L149.1 7.77C147.1 2.949 141.9 0 136.3 0H16.03c-12.95 0-20.53 14.58-13.1 25.18l111.3 158.9C143.9 156.4 181.7 137.3 223.7 130.8zM256 160c-97.25 0-176 78.75-176 176S158.8 512 256 512s176-78.75 176-176S353.3 160 256 160zM348.5 317.3l-37.88 37l8.875 52.25c1.625 9.25-8.25 16.5-16.63 12l-46.88-24.62L209.1 418.5c-8.375 4.5-18.25-2.75-16.63-12l8.875-52.25l-37.88-37C156.6 310.6 160.5 299 169.9 297.6l52.38-7.625L245.7 242.5c2-4.25 6.125-6.375 10.25-6.375S264.2 238.3 266.2 242.5l23.5 47.5l52.38 7.625C351.6 299 355.4 310.6 348.5 317.3zM495.1 0H375.7c-5.621 0-10.83 2.949-13.72 7.77l-73.76 122.1c42 6.5 79.88 25.62 109.5 53.38l111.3-158.9C516.5 14.58 508.9 0 495.1 0z" fill="#ffdb70"/></svg>`,
    'medal-third': `<svg viewBox="0 0 512 512" fill="currentColor" xmlns="http://www.w3.org/2000/svg" style="width: 100%; height: 100%;"><path d="M223.7 130.8L149.1 7.77C147.1 2.949 141.9 0 136.3 0H16.03c-12.95 0-20.53 14.58-13.1 25.18l111.3 158.9C143.9 156.4 181.7 137.3 223.7 130.8zM256 160c-97.25 0-176 78.75-176 176S158.8 512 256 512s176-78.75 176-176S353.3 160 256 160zM348.5 317.3l-37.88 37l8.875 52.25c1.625 9.25-8.25 16.5-16.63 12l-46.88-24.62L209.1 418.5c-8.375 4.5-18.25-2.75-16.63-12l8.875-52.25l-37.88-37C156.6 310.6 160.5 299 169.9 297.6l52.38-7.625L245.7 242.5c2-4.25 6.125-6.375 10.25-6.375S264.2 238.3 266.2 242.5l23.5 47.5l52.38 7.625C351.6 299 355.4 310.6 348.5 317.3zM495.1 0H375.7c-5.621 0-10.83 2.949-13.72 7.77l-73.76 122.1c42 6.5 79.88 25.62 109.5 53.38l111.3-158.9C516.5 14.58 508.9 0 495.1 0z" fill="#ffdb70"/></svg>`,
    'medal-generic': `<svg viewBox="0 0 512 512" fill="currentColor" xmlns="http://www.w3.org/2000/svg" style="width: 100%; height: 100%;"><path d="M223.7 130.8L149.1 7.77C147.1 2.949 141.9 0 136.3 0H16.03c-12.95 0-20.53 14.58-13.1 25.18l111.3 158.9C143.9 156.4 181.7 137.3 223.7 130.8zM256 160c-97.25 0-176 78.75-176 176S158.8 512 256 512s176-78.75 176-176S353.3 160 256 160zM348.5 317.3l-37.88 37l8.875 52.25c1.625 9.25-8.25 16.5-16.63 12l-46.88-24.62L209.1 418.5c-8.375 4.5-18.25-2.75-16.63-12l8.875-52.25l-37.88-37C156.6 310.6 160.5 299 169.9 297.6l52.38-7.625L245.7 242.5c2-4.25 6.125-6.375 10.25-6.375S264.2 238.3 266.2 242.5l23.5 47.5l52.38 7.625C351.6 299 355.4 310.6 348.5 317.3zM495.1 0H375.7c-5.621 0-10.83 2.949-13.72 7.77l-73.76 122.1c42 6.5 79.88 25.62 109.5 53.38l111.3-158.9C516.5 14.58 508.9 0 495.1 0z" fill="#ffdb70"/></svg>`,
  };

  constructor() {
    this.setupVisibilityObserver();
    this.observeIcons(document, true);
    this.observeDynamicIcons();
  }

  private setupVisibilityObserver(): void {
    this.iconObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        this.replaceIcon(entry.target);
        this.iconObserver?.unobserve(entry.target);
      });
    }, { rootMargin: '400px 0px', threshold: 0 });
  }

  private replacementFor(iconName: string): string {
    if (this.strokeMap[iconName]) {
      return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg" style="width: 100%; height: 100%;">${this.strokeMap[iconName]}</svg>`;
    }
    if (this.svgMap[iconName]) return this.svgMap[iconName];
    if (iconName.startsWith('logo-')) return '●';
    if (iconName.includes('arrow')) return '→';
    if (iconName.includes('calendar')) return '▣';
    if (iconName.includes('location')) return '◆';
    if (iconName.includes('mail')) return '✉';
    if (iconName.includes('link')) return '↗';
    if (iconName.includes('trophy') || iconName.includes('medal')) return '◇';
    return '•';
  }

  private styleIcon(icon: Element, isSvg: boolean): void {
    icon.setAttribute('aria-hidden', 'true');
    icon.setAttribute('data-icon-replaced', 'true');

    const element = icon as HTMLElement;
    element.style.display = 'inline-grid';
    element.style.placeItems = 'center';
    element.style.width = isSvg ? '1.2em' : '1.25em';
    element.style.height = isSvg ? '1.2em' : '1.25em';
    element.style.lineHeight = '1';
    element.style.verticalAlign = 'middle';
    if (!isSvg) element.style.fontSize = '1.1em';
  }

  private replaceIcon(icon: Element): void {
    if (icon.getAttribute('data-icon-replaced') === 'true') return;

    const iconName = icon.getAttribute('name');
    if (!iconName) return;

    const replacement = this.replacementFor(iconName);
    if (replacement.startsWith('<svg')) {
      icon.innerHTML = replacement;
      this.styleIcon(icon, true);
      return;
    }

    icon.textContent = replacement;
    this.styleIcon(icon, false);
  }

  private observeIcons(root: ParentNode = document, shouldLog = false): void {
    root.querySelectorAll('ion-icon').forEach(icon => {
      const iconName = icon.getAttribute('name');
      if (iconName && icon.getAttribute('data-icon-replaced') !== 'true') {
        this.iconObserver?.observe(icon);
      }
    });
    if (shouldLog) logger.log('✅ Icons queued for visibility-based replacement.');
  }

  private observeDynamicIcons(): void {
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        mutation.addedNodes.forEach((node) => {
          if (!(node instanceof Element)) return;
          if (node.matches('ion-icon')) this.iconObserver?.observe(node);
          this.observeIcons(node);
        });
      });
    });

    observer.observe(document.body, { childList: true, subtree: true });
  }
}
