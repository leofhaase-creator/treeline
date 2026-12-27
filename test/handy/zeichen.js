'use strict';
// ===================== Handy: eigene Zeichen (gezeichnet für Treeline, einfache Formen) =====================
HANDY.zeichen=(()=>{
const S=(d,extra)=>'<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" '+(extra||'')+'>'+d+'</svg>';
const Z={
  wind:'<path d="M6 17h22a5.5 5.5 0 1 0-5.5-5.5M6 25h31a5.5 5.5 0 1 1-5.5 5.5M6 33h13a4.5 4.5 0 1 1-4.5 4.5"/>',
  wetter:'<circle cx="17" cy="17" r="7"/><path d="M17 4v3M4 17h3M8 8l2 2M26 8l-2 2M21 40h15a7 7 0 0 0 1-14 10 10 0 0 0-19 2 6 6 0 0 0 3 12z"/>',
  jagd:'<rect x="8" y="9" width="32" height="31" rx="4"/><path d="M8 18h32M16 5v8M32 5v8M16 29l6 6 11-12"/>',
  kamera_wild:'<path d="M14 6h20l4 6v30H10V12z"/><circle cx="24" cy="25" r="8"/><circle cx="24" cy="14" r="1.6"/><path d="M18 37h12"/>',
  telefon:'<path d="M14 7c-4 0-8 4-7 9 3 13 12 22 25 25 5 1 9-3 9-7l-9-5-4 4c-6-3-10-7-13-13l4-4z"/>',
  bestellen:'<path d="M6 15l18-8 18 8v19l-18 8-18-8zM6 15l18 8 18-8M24 23v19M15 11l18 8"/>',
  kamera:'<path d="M6 15h9l4-6h10l4 6h9v25H6z"/><circle cx="24" cy="27" r="8"/>',
  galerie:'<rect x="6" y="9" width="36" height="30" rx="4"/><path d="M8 34l10-12 8 9 5-6 9 10"/><circle cx="32" cy="17" r="3"/>',
  aufgaben:'<circle cx="24" cy="24" r="17"/><circle cx="24" cy="24" r="8"/><path d="M24 3v10M24 35v10M3 24h10M35 24h10"/>',
  zurueck:'<path d="M29 9L14 24l15 15"/>',weiter:'<path d="M19 9l15 15-15 15"/>',
  start:'<path d="M24 6l9 13h-5l8 11h-9v12h-6V30h-9l8-11h-5z"/>',
  mond:'<path d="M31 8a17 17 0 1 0 9 27 14 14 0 0 1-9-27z"/>',
  stern:'<path d="M24 6l5.500 11.500 12.500 1.500-9 9 2.500 12.500L24 34l-11.500 6.500 2.500-12.500-9-9 12.500-1.500z"/>',
  muell:'<path d="M9 13h30M19 13V8h10v5M13 13l2 28h18l2-28M20 20v14M28 20v14"/>',
  teilen:'<path d="M24 30V7M15 15l9-9 9 9M12 24H9v17h30V24h-3"/>',
  rahmen:'<rect x="7" y="11" width="34" height="30" rx="2"/><rect x="14" y="18" width="20" height="16"/><path d="M17 11l7-7 7 7"/>',
  drehen:'<path d="M38 19a15 15 0 0 0-27-3M10 29a15 15 0 0 0 27 3M10 8v9h9M38 40v-9h-9"/>',
  senken:'<path d="M14 6h20v22H14zM24 32v11M17 37l7 7 7-7"/>',
  zu:'<path d="M12 12l24 24M36 12L12 36"/>',haken:'<path d="M9 26l10 10 20-23"/>',
  sonne:'<circle cx="24" cy="24" r="9"/><path d="M24 4v6M24 38v6M4 24h6M38 24h6M10 10l4 4M34 34l4 4M38 10l-4 4M14 34l-4 4"/>',
  wolken:'<path d="M15 37h20a8 8 0 0 0 1-16 12 12 0 0 0-23 2 7 7 0 0 0 2 14z"/>',
  regen:'<path d="M15 29h20a8 8 0 0 0 1-16 12 12 0 0 0-23 2 7 7 0 0 0 2 14zM16 35l-3 7M26 35l-3 7M36 35l-3 7"/>',
  schnee:'<path d="M15 27h20a8 8 0 0 0 1-16 12 12 0 0 0-23 2 7 7 0 0 0 2 14zM14 36h.1M24 34h.1M34 36h.1M19 42h.1M29 42h.1"/>',
  nebel:'<path d="M8 14h28M14 22h28M6 30h28M12 38h30"/>'};
return (n,cls)=>S(Z[n]||'',cls?'class="'+cls+'"':'');
})();
