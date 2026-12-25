// PROTOTYPE - NOT FOR PRODUCTION
// Icônes au trait, reprises d'Idle IA. Usage : icon('robot')
(function(){
const host=document.createElement('div');host.hidden=true;
host.innerHTML=`<svg width="0" height="0" aria-hidden="true"><defs>
<symbol id="i-tag" viewBox="0 0 24 24"><path d="M3 12V4h8l10 10-8 8Z"/><circle cx="7.5" cy="8" r="1.5"/></symbol>
<symbol id="i-chart" viewBox="0 0 24 24"><path d="M5 20V11M11 20V4M17 20v-7M2 20h20"/></symbol>
<symbol id="i-flask" viewBox="0 0 24 24"><path d="M9 3h6M10 3v6L4.5 19a1.5 1.5 0 0 0 1.3 2h12.4a1.5 1.5 0 0 0 1.3-2L14 9V3M7 15h10"/></symbol>
<symbol id="i-code" viewBox="0 0 24 24"><path d="m8 7-5 5 5 5M16 7l5 5-5 5M13.5 4l-3 16"/></symbol>
<symbol id="i-server" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/><path d="M7 7.5h.01M7 16.5h.01"/></symbol>
<symbol id="i-chat" viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4Z"/><path d="M8 10h8M8 13h5"/></symbol>
<symbol id="i-spark" viewBox="0 0 24 24"><path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2Z"/><path d="M19 3v4M17 5h4"/></symbol>
<symbol id="i-bolt" viewBox="0 0 24 24"><path d="M13 2 4 14h7l-1 8 9-12h-7z"/></symbol>
<symbol id="i-lock" viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></symbol>
<symbol id="i-dev" viewBox="0 0 24 24"><rect x="4" y="5" width="16" height="11" rx="1.5"/><path d="M2 19h20M10 8.5l-2 2 2 2M14 8.5l2 2-2 2"/></symbol>
<symbol id="i-mask" viewBox="0 0 24 24"><path d="M4 5c5 1.6 11 1.6 16 0v6a8 8 0 0 1-16 0z"/><path d="M7.5 10h2.5M14 10h2.5M9 15c2 1.4 4 1.4 6 0"/></symbol>
<symbol id="i-cam" viewBox="0 0 24 24"><path d="M3 8.5 15 5l1.6 5.5-12 3.5z"/><path d="M16.2 8.3l4.3-1.3M8 13.2 9.2 17H4M4 15v4"/></symbol>
<symbol id="i-job" viewBox="0 0 24 24"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5h6v2M4 4l16 17"/></symbol>
<symbol id="i-drone" viewBox="0 0 24 24"><circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="18" r="2.5"/><rect x="9.5" y="9.5" width="5" height="5" rx="1"/><path d="M8 8l1.5 1.5M16 8l-1.5 1.5M8 16l1.5-1.5M16 16l-1.5-1.5"/></symbol>
<symbol id="i-asi" viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="7.5" stroke-dasharray="2 2.6"/><path d="M12 1.5v3M12 19.5v3M1.5 12h3M19.5 12h3"/></symbol>
<symbol id="i-robot" viewBox="0 0 24 24"><rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 4v4M9 13h.01M15 13h.01M9 17h6"/><circle cx="12" cy="3" r="1"/></symbol>
<symbol id="i-eye" viewBox="0 0 24 24"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></symbol>
<symbol id="i-brain" viewBox="0 0 24 24"><path d="M12 5a3 3 0 0 0-5.6-1.2A3 3 0 0 0 4 8.5a3 3 0 0 0 .5 5.4A3 3 0 0 0 8 19a3 3 0 0 0 4 1V5Zm0 0a3 3 0 0 1 5.6-1.2A3 3 0 0 1 20 8.5a3 3 0 0 1-.5 5.4A3 3 0 0 1 16 19a3 3 0 0 1-4 1"/></symbol>
<symbol id="i-man" viewBox="0 0 24 24"><circle cx="12" cy="7" r="4.5"/><path d="M3.5 22c0-5.2 3.8-8.5 8.5-8.5s8.5 3.3 8.5 8.5Z"/></symbol>
<symbol id="i-chip" viewBox="0 0 24 24"><rect x="5" y="5" width="14" height="14" rx="2.5"/><path d="M9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3" stroke="currentColor" stroke-width="2"/></symbol>
<symbol id="i-set" viewBox="0 0 24 24"><path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/></symbol>
<symbol id="i-auto" viewBox="0 0 24 24"><path d="M20 11a8 8 0 0 0-14.6-4.5M4 3.5v3.5h3.5M4 13a8 8 0 0 0 14.6 4.5M20 20.5V17h-3.5"/></symbol>
<symbol id="i-fast" viewBox="0 0 24 24"><path d="m5 5 7 7-7 7M12 5l7 7-7 7"/></symbol>
<symbol id="i-list" viewBox="0 0 24 24"><path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/></symbol>
<symbol id="i-bag" viewBox="0 0 24 24"><path d="M5 8h14l-1.2 13H6.2ZM9 8V6.5a3 3 0 0 1 6 0V8"/></symbol>
<symbol id="i-star" viewBox="0 0 24 24"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9Z"/></symbol>
<symbol id="i-gpu" viewBox="0 0 24 24"><rect x="2" y="7" width="20" height="11" rx="2"/><circle cx="8" cy="12.5" r="2.5"/><circle cx="16" cy="12.5" r="2.5"/><path d="M5 18v2M19 18v2"/></symbol>
<symbol id="i-news" viewBox="0 0 24 24"><path d="M4 5h13v14H6a2 2 0 0 1-2-2ZM17 9h3v8a2 2 0 0 1-2 2M8 9h5M8 13h5"/></symbol>
<symbol id="i-dome" viewBox="0 0 24 24"><path d="M3 19h18M5 19a7 7 0 0 1 14 0"/><path d="M12 12v7M8.5 13.5 10 19M15.5 13.5 14 19"/></symbol>
<symbol id="i-leaf" viewBox="0 0 24 24"><path d="M5 19C5 10 11 5 20 5c0 9-5 14-13 14"/><path d="M5 19l8-8"/></symbol>
<symbol id="i-drop" viewBox="0 0 24 24"><path d="M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11Z"/></symbol>
<symbol id="i-sat" viewBox="0 0 24 24"><rect x="9" y="9" width="6" height="6" rx="1"/><path d="M2 8h6v8H2zM16 8h6v8h-6zM5 8v8M19 8v8M12 9V5M10 4h4"/></symbol><symbol id="i-dyson" viewBox="0 0 24 24"><circle cx="12" cy="12" r="3.5"/><ellipse cx="12" cy="12" rx="10" ry="4"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)"/></symbol><symbol id="i-sun" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></symbol>
<symbol id="i-rover" viewBox="0 0 24 24"><rect x="4" y="9" width="16" height="6" rx="1"/><circle cx="7" cy="18" r="2"/><circle cx="12" cy="18" r="2"/><circle cx="17" cy="18" r="2"/><path d="M14 9V5h3"/></symbol>
<symbol id="i-o2" viewBox="0 0 24 24"><circle cx="9" cy="12" r="5"/><path d="M16 15a2 2 0 1 1 3.5 1.3L16 20h4"/></symbol>
<symbol id="i-flame" viewBox="0 0 24 24"><path d="M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-4 3-6 1 2 2 2 3 1 1-2 0-4 0-6Z"/></symbol>
<symbol id="i-cube" viewBox="0 0 24 24"><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9Z"/><path d="M4 7.5l8 4.5 8-4.5M12 12v9"/></symbol>
<symbol id="i-globe" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></symbol>
<symbol id="i-drill" viewBox="0 0 24 24"><path d="M12 2v11M8 4h8M9 8h6M9.5 13h5L12 22Z"/></symbol>
<symbol id="i-tank" viewBox="0 0 24 24"><rect x="5" y="6" width="14" height="13" rx="3"/><path d="M5 12h14M9 19v3M15 19v3M10 3h4v3h-4z"/></symbol>
<symbol id="i-rail" viewBox="0 0 24 24"><path d="M3 21 18 6M6 21 21 6"/><path d="M15 3h6v6"/><circle cx="9" cy="15" r="1.5"/></symbol>
<symbol id="i-ship" viewBox="0 0 24 24"><path d="M12 2c3 3 4 7 4 11l-4 3-4-3c0-4 1-8 4-11Z"/><path d="M8 12l-3 5h4M16 12l3 5h-4M12 17v5"/></symbol>
<symbol id="i-elev" viewBox="0 0 24 24"><path d="M12 5v17M5 22h14"/><rect x="9" y="11" width="6" height="5"/><circle cx="12" cy="3" r="2"/></symbol>
<symbol id="i-moon" viewBox="0 0 24 24"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z"/></symbol>
<symbol id="i-expand" viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></symbol>
<symbol id="i-photo" viewBox="0 0 24 24"><path d="M3 8h4l2-3h6l2 3h4v11H3Z"/><circle cx="12" cy="13" r="3.6"/></symbol>
<symbol id="i-ride" viewBox="0 0 24 24"><rect x="5" y="3" width="14" height="13" rx="3"/><path d="M5 10h14M9 13h.01M15 13h.01M8 16l-3 5M16 16l3 5M7 19h10"/></symbol>
<symbol id="i-isle" viewBox="0 0 24 24"><path d="M2 17c3-6 6-8 10-8s7 2 10 8Z"/><path d="M12 9V3l5 2-5 2M2 21c2-1.500 4-1.500 6 0 2 1.500 4 1.500 6 0 2-1.500 4-1.500 7 0"/></symbol>
<symbol id="i-box" viewBox="0 0 24 24"><path d="M3 8l9-5 9 5v8l-9 5-9-5Z"/><path d="M3 8l9 5 9-5M12 13v8"/></symbol>
<symbol id="i-column" viewBox="0 0 24 24"><path d="M4 21h16M6 21V9M18 21V9M10 21V9M14 21V9M3 9h18L12 3Z"/></symbol>
<symbol id="i-check" viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5"/></symbol>
<symbol id="i-rocket" viewBox="0 0 24 24"><path d="M12 2.5c3.5 3 4.5 7 4 11.5H8c-.500-4.500.500-8.500 4-11.500Z"/><path d="M8 11l-3 5h3.500M16 11l3 5h-3.500M12 17v4.500"/><circle cx="12" cy="9" r="1.500"/></symbol>
</defs></svg>`;
document.body.prepend(host);
window.icon=id=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-${id}"/></svg>`;
})();
