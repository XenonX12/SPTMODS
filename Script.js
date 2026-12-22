const bgIconsContainer = document.getElementById("bgIcons");

const tacticalSvgs = new Array(
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><line x1="12" y1="2" x2="12" y2="6"/><line x1="12" y1="18" x2="12" y2="22"/><line x1="2" y1="12" x2="6" y2="12"/><line x1="18" y1="12" x2="22" y2="12"/><circle cx="12" cy="12" r="2"/></svg>',
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="6" width="18" height="14" rx="2"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="12" y1="10" x2="12" y2="16"/><line x1="9" y1="13" x2="15" y2="13"/></svg>',
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="3" y1="12" x2="21" y2="12"/><circle cx="12" cy="12" r="1.5"/></svg>',
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="10" r="7"/><path d="M8 16v4h8v-4"/><circle cx="9.5" cy="10" r="1.2"/><circle cx="14.5" cy="10" r="1.2"/></svg>',
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>'
);

const positions = new Array(
  { top: "6%", left: "5%", size: 54, rot: -12 },
  { top: "14%", right: "6%", size: 64, rot: 15 },
  { top: "28%", left: "3%", size: 46, rot: 8 },
  { top: "36%", right: "4%", size: 52, rot: -18 },
  { top: "52%", left: "6%", size: 60, rot: -10 },
  { top: "60%", right: "7%", size: 48, rot: 22 },
  { top: "76%", left: "4%", size: 56, rot: 14 },
  { top: "82%", right: "5%", size: 62, rot: -14 },
  { top: "10%", left: "22%", size: 38, rot: 20 },
  { top: "88%", left: "25%", size: 42, rot: -8 },
  { top: "8%", right: "24%", size: 40, rot: -20 },
  { top: "86%", right: "22%", size: 44, rot: 12 }
);

positions.forEach(function(pos, i) {
  const el = document.createElement("div");
  el.className = "bg-icon";
  el.innerHTML = tacticalSvgs[i % tacticalSvgs.length];

  if (pos.top) el.style.top = pos.top;
  if (pos.left) el.style.left = pos.left;
  if (pos.right) el.style.right = pos.right;

  el.style.width = pos.size + "px";
  el.style.height = pos.size + "px";
  el.style.setProperty("--rot", pos.rot + "deg");
  el.style.setProperty("--dur", (14 + (i % 6) * 2) + "s");
  el.style.setProperty("--delay", "-" + (i * 1.5) + "s");

  bgIconsContainer.appendChild(el);
});
