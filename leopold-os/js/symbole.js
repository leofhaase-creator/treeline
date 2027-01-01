// Eigene Linien-Symbole (24er Raster, Strich 1.5) und das Logo.
const P = {
  logo: '<ellipse cx="12" cy="15" rx="9.5" ry="5"/><ellipse cx="12" cy="15" rx="4" ry="2"/><path d="M12 15V6"/><circle cx="12" cy="4.5" r="1.8"/>',
  uebersicht: '<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>',
  gedaechtnis: '<ellipse cx="12" cy="13" rx="9" ry="6"/><circle cx="12" cy="13" r="1.5"/><path d="M7 11.5h.01M16.5 10.5h.01M15 16h.01M8.5 15.5h.01M12 9h.01"/>',
  orbit: '<circle cx="12" cy="12" r="3"/><ellipse cx="12" cy="12" rx="9.5" ry="4" transform="rotate(-25 12 12)"/><circle cx="19.5" cy="6.5" r="1.4"/>',
  aufgaben: '<path d="M4 7l2 2 3-3.5M4 16l2 2 3-3.5M12 7.5h8M12 16.5h8"/>',
  ideen: '<path d="M12 3.5a5.5 5.5 0 0 1 3.5 9.8c-.8.700-1 1.4-1 2.2h-5c0-.8-.2-1.5-1-2.2A5.5 5.5 0 0 1 12 3.5zM10 18.500h4M10.500 21h3"/>',
  einstellungen: '<path d="M4 7h9M18 7h2M4 17h3M12 17h8"/><circle cx="15.500" cy="7" r="2.5"/><circle cx="9.500" cy="17" r="2.5"/>',
  suche: '<circle cx="10.500" cy="10.500" r="6"/><path d="M15 15l5 5"/>',
  links: '<path d="M14.500 6l-6 6 6 6"/>',
  rechts: '<path d="M9.500 6l6 6-6 6"/>',
  zu: '<path d="M6.500 6.500l11 11M17.500 6.500l-11 11"/>',
  griff: '<path d="M9 7h.01M15 7h.01M9 12h.01M15 12h.01M9 17h.01M15 17h.01" stroke-width="2.5"/>',
  aufgabe: '<path d="M5 12.500l4.500 4.500L19 7.500"/>',
  datei: '<path d="M7 3.500h7l4 4v13H7zM14 3.500v4h4"/>',
  notiz: '<path d="M5 5h14v10l-4 4H5zM15 19v-4h4M8 9h8M8 12h5"/>',
  idee: '<path d="M12 4l2 5.500 5.500 2-5.500 2-2 5.500-2-5.500-5.500-2 5.500-2z"/>',
  gespraech: '<path d="M5 5h14v11h-8l-4 3.500V16H5z"/>',
  eintrag: '<circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="1.5"/>',
};
export const symbol = (name, attr = '') => `<svg class="sym" viewBox="0 0 24 24" aria-hidden="true" ${attr}>${P[name] || P.eintrag}</svg>`;
export const pfad = name => P[name] || P.eintrag;
