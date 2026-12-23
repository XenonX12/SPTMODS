const JSONBIN_ID = "6b2b0a0a20bef432c7402fec";
const JSONBIN_URL = "https://api.jsonbin.io/v3/b/" + JSONBIN_ID;

const fallbackMods = [
  { id: 3667, name: "Better Loot Tables", url: "https://sp-mod.com/mod/3667/better-loot-tables" },
  { id: 3660, name: "TacticalPins", url: "https://sp-mod.com/mod/3660/tacticalpins" },
  { id: 3601, name: "Jacket Looter", url: "https://sp-mod.com/mod/3601/jacket-looter" },
  { id: 3562, name: "Smoker", url: "https://sp-mod.com/mod/3562/smoker" },
  { id: 3497, name: "Maxwell Cat", url: "https://sp-mod.com/mod/3497/maxwell-cat" },
  { id: 3141, name: "BackpackGunSlot", url: "https://sp-mod.com/mod/3141/backpackgunslot" },
  { id: 3103, name: "Cabinet Looter", url: "https://sp-mod.com/mod/3103/cabinet-looter" },
  { id: 2792, name: "Trimmed Magazines", url: "https://sp-mod.com/mod/2792/trimmed-magazines" },
  { id: 2658, name: "Camo And Stickers", url: "https://sp-mod.com/mod/2658/camo-and-stickers" },
  { id: 2613, name: "Brighter Interiors", url: "https://sp-mod.com/mod/2613/brighter-interiors" },
  { id: 3302, name: "Tactical Comfort", url: "https://sp-mod.com/mod/3302/tactical-comfort" },
  { id: 180,  name: "USEFUL FOODS AND DRINKS", url: "https://sp-mod.com/mod/180/useful-foods-and-drinks" },
  { id: 179,  name: "BALANCED MEDS", url: "https://sp-mod.com/mod/179/balanced-meds" },
  { id: 3565, name: "FrameSweep", url: "https://sp-mod.com/mod/3565/framesweep" }
];

const CHECKED_KEY = "spt_mods_checked_v1";
const MASTER_KEY_STORAGE = "spt_jsonbin_master_key";

let mods = fallbackMods.slice();
let checkedIds = JSON.parse(localStorage.getItem(CHECKED_KEY) || "[]");

const modList = document.getElementById("modList");
const searchInput = document.getElementById("searchInput");
const emptyState = document.getElementById("emptyState");
const progressText = document.getElementById("progressText");
const progressFill = document.getElementById("progressFill");
const openAllBtn = document.getElementById("openAllBtn");
const syncStatus = document.getElementById("syncStatus");
const toast = document.getElementById("toast");

const adminPanel = document.getElementById("adminPanel");
const toggleAdminBtn = document.getElementById("toggleAdminBtn");
const addModForm = document.getElementById("addModForm");
const newModName = document.getElementById("newModName");
const newModUrl = document.getElementById("newModUrl");
const masterKeyInput = document.getElementById("masterKeyInput");
const publishBtn = document.getElementById("publishBtn");

masterKeyInput.value = localStorage.getItem(MASTER_KEY_STORAGE) || "";

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, function(c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
  });
}

// Naprawia stare wpisy z chmury, które mają sam adres strony zamiast linku do moda
function repairUrl(mod) {
  const bare = !mod.url || /^https?:\/\/(www\.)?sp-mod\.com\/?$/i.test(mod.url);
  if (!bare) return mod;
  const known = fallbackMods.find(function(f) { return f.id === mod.id; });
  return known ? Object.assign({}, mod, { url: known.url }) : mod;
}

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add("show");
  setTimeout(function() { toast.classList.remove("show"); }, 2800);
}

async function loadModsFromCloud() {
  try {
    const res = await fetch(JSONBIN_URL + "/latest", { cache: "no-store" });
    if (!res.ok) throw new Error("Błąd pobierania");
    const data = await res.json();

    if (Array.isArray(data.record) && data.record.length > 0) {
      mods = data.record.map(repairUrl);
      syncStatus.textContent = "Zsynchronizowano z chmurą • " + mods.length + " modów w paczce";
    } else {
      syncStatus.textContent = "Gotowe do pierwszej publikacji (kliknij Tryb edycji -> Aktualizuj paczkę)";
    }
  } catch (err) {
    syncStatus.textContent = "Załadowano lokalną listę zapasową (sprawdź czy Bin jest Public)";
  }

  renderList();
  updateProgress();
}

async function saveModsToCloud() {
  const key = masterKeyInput.value.trim();
  if (!key) {
    showToast("Wklej swój X-Master-Key z JSONBin.io!");
    masterKeyInput.focus();
    return;
  }

  localStorage.setItem(MASTER_KEY_STORAGE, key);
  publishBtn.disabled = true;
  publishBtn.textContent = "Wysyłanie...";

  try {
    const res = await fetch(JSONBIN_URL, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        "X-Master-Key": key
      },
      body: JSON.stringify(mods)
    });

    if (!res.ok) throw new Error("Błąd autoryzacji lub sieci");
    syncStatus.textContent = "Zaktualizowano w chmurze! (" + mods.length + " modów)";
    showToast("Paczka zaktualizowana! Kolega po odświeżeniu zobaczy zmiany.");
  } catch (err) {
    showToast("Błąd zapisu — sprawdź czy X-Master-Key jest poprawny.");
  } finally {
    publishBtn.disabled = false;
    publishBtn.textContent = "☁️ Aktualizuj paczkę dla kolegi";
  }
}

function updateProgress() {
  const validChecked = checkedIds.filter(function(id) {
    return mods.some(function(m) { return m.id === id; });
  });
  const total = mods.length;
  const done = validChecked.length;
  const remaining = total - done;
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;

  progressText.textContent = done + " / " + total + " (" + pct + "%)";
  progressFill.style.width = pct + "%";
  document.querySelector(".progress-wrap").classList.toggle("complete", total > 0 && remaining === 0);
  openAllBtn.textContent = remaining > 0 ? "Otwórz niepobrane (" + remaining + ")" : "Wszystko pobrane ✓";
}

function toggleMod(id) {
  if (checkedIds.includes(id)) {
    checkedIds = checkedIds.filter(function(item) { return item !== id; });
  } else {
    checkedIds.push(id);
  }
  localStorage.setItem(CHECKED_KEY, JSON.stringify(checkedIds));
  renderList();
  updateProgress();
}

function deleteMod(id, name) {
  mods = mods.filter(function(m) { return m.id !== id; });
  renderList();
  updateProgress();
  showToast("Usunięto z podglądu: " + name + " (kliknij Aktualizuj, aby zapisać)");
}

function copyText(text, label) {
  navigator.clipboard.writeText(text).then(function() { showToast(label); });
}

function renderList() {
  const query = searchInput.value.toLowerCase().trim();
  modList.innerHTML = "";
  let visibleCount = 0;

  mods.forEach(function(mod, index) {
    if (!mod.name.toLowerCase().includes(query)) return;
    visibleCount++;

    const isDone = checkedIds.includes(mod.id);
    const li = document.createElement("li");
    if (isDone) li.classList.add("done");
    li.style.setProperty("--i", visibleCount - 1);

    const safeName = escapeHtml(mod.name);
    const safeUrl = /^https?:\/\//i.test(mod.url) ? escapeHtml(mod.url) : "#";
    li.innerHTML =
      '<label class="left">' +
        '<input type="checkbox" ' + (isDone ? "checked" : "") + ' aria-label="Odhacz ' + safeName + '">' +
        '<span class="num">' + (index + 1) + '</span>' +
        '<span class="mod-text">' +
          '<span class="mod-name">' + safeName + '</span>' +
          '<span class="mod-sub">' + escapeHtml(mod.url.replace(/^https?:\/\/(www\.)?/i, "")) + '</span>' +
        '</span>' +
      '</label>' +
      '<div class="actions">' +
        '<button class="copy-btn" type="button">Kopiuj link</button>' +
        '<a class="open-link" href="' + safeUrl + '" target="_blank" rel="noopener">Otwórz ↗</a>' +
        '<button class="del-btn" type="button" title="Usuń z paczki">✕</button>' +
      '</div>';

    li.querySelector('input[type="checkbox"]').addEventListener("change", function() { toggleMod(mod.id); });
    li.querySelector(".copy-btn").addEventListener("click", function() { copyText(mod.url, "Skopiowano link: " + mod.name); });
    li.querySelector(".del-btn").addEventListener("click", function() { deleteMod(mod.id, mod.name); });

    modList.appendChild(li);
  });

  emptyState.style.display = visibleCount === 0 ? "block" : "none";
}

toggleAdminBtn.addEventListener("click", function() {
  const isOpen = adminPanel.style.display === "block";
  adminPanel.style.display = isOpen ? "none" : "block";
  document.body.classList.toggle("admin-mode", !isOpen);
  toggleAdminBtn.textContent = isOpen ? "⚙️ Tryb edycji" : "✕ Zamknij edycję";
});

addModForm.addEventListener("submit", function(e) {
  e.preventDefault();
  const name = newModName.value.trim();
  let url = newModUrl.value.trim();

  if (!name || !url) return;
  if (!/^https?:\/\//i.test(url)) {
    url = "https://" + url;
  }

  mods.push({ id: Date.now(), name: name, url: url });
  newModName.value = "";
  newModUrl.value = "";
  renderList();
  updateProgress();
  showToast("Dodano: " + name + " — kliknij „Aktualizuj paczkę”, aby wysłać koledze!");
});

publishBtn.addEventListener("click", saveModsToCloud);
searchInput.addEventListener("input", renderList);

openAllBtn.addEventListener("click", function() {
  const remainingMods = mods.filter(function(m) { return !checkedIds.includes(m.id); });
  if (remainingMods.length === 0) {
    showToast("Wszystkie mody są już odhaczone!");
    return;
  }
  remainingMods.forEach(function(m) { window.open(m.url, "_blank", "noopener"); });
  showToast("Otwarto " + remainingMods.length + " kart (zezwól na wyskakujące okna)");
});

document.getElementById("copyAllBtn").addEventListener("click", function() {
  const allLinks = mods.map(function(m, i) { return (i + 1) + ". " + m.name + " - " + m.url; }).join("\n");
  copyText(allLinks, "Skopiowano całą listę modów!");
});

document.getElementById("resetBtn").addEventListener("click", function() {
  checkedIds = [];
  localStorage.removeItem(CHECKED_KEY);
  renderList();
  updateProgress();
  showToast("Zresetowano odhaczenia");
});

modList.classList.add("intro");
loadModsFromCloud().then(function() {
  setTimeout(function() { modList.classList.remove("intro"); }, 1200);
});

const bgIconsContainer = document.getElementById("bgIcons");

const tacticalSvgs = new Array(
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><line x1="12" y1="2" x2="12" y2="6"/><line x1="12" y1="18" x2="12" y2="22"/><line x1="2" y1="12" x2="6" y2="12"/><line x1="18" y1="12" x2="22" y2="12"/><circle cx="12" cy="12" r="2"/></svg>',
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="6" width="18" height="14" rx="2"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="12" y1="10" x2="12" y2="16"/><line x1="9" y1="13" x2="15" y2="13"/></svg>',
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="3" y1="12" x2="21" y2="12"/><circle cx="12" cy="12" r="1.5"/></svg>',
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>'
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