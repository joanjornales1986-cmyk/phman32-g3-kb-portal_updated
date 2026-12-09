let kbEntries = [];

async function loadKB() {
  try {
    const res = await fetch("kb_data.json");
    kbEntries = await res.json();

    const categories = [...new Set(kbEntries.map(item => item["Categories"]).filter(Boolean))];
    const select = document.getElementById("categoryFilter");
    categories.forEach(cat => {
      const opt = document.createElement("option");
      opt.value = cat;
      opt.textContent = cat;
      select.appendChild(opt);
    });

    renderKB(kbEntries);
  } catch (err) {
    document.getElementById("kbContainer").innerHTML =
      "<div class='card'><p>Error loading kb_data.json.</p></div>";
  }
}

function escapeHTML(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function getImageSrc(item) {
  const raw = item["Image"] || item["Media/Files"] || item["Media/Files__1"] || "";
  if (!raw) return "";
  if (Array.isArray(raw)) return raw; // already an array
  // Single string: prepend resources/ if not already a path
  const str = String(raw).trim();
  if (!str) return "";
  if (str.startsWith("resources/") || str.startsWith("http")) return str;
  return "resources/" + str;
}

function renderKB(list) {
  const container = document.getElementById("kbContainer");
  const countEl = document.getElementById("resultCount");
  container.innerHTML = "";
  countEl.textContent = `Showing ${list.length} troubleshooting ${list.length === 1 ? "entry" : "entries"}`;

  if (list.length === 0) {
    container.innerHTML = "<div class='card'><p>No matching knowledge base entries found.</p></div>";
    return;
  }

  list.forEach(item => {
    const card = document.createElement("article");
    card.className = "card";

    // Resolve image(s)
    const imgSrc = getImageSrc(item);
    let screenshotHTML = "";
    if (Array.isArray(imgSrc) && imgSrc.length > 0) {
      screenshotHTML = `<div class="section-label">Screenshots</div>` +
        imgSrc.map(src =>
          `<img src="${escapeHTML(src)}" alt="Troubleshooting screenshot" class="kb-image" />`
        ).join("");
    } else if (typeof imgSrc === "string" && imgSrc) {
      screenshotHTML = `
        <div class="section-label">Screenshot</div>
        <img src="${escapeHTML(imgSrc)}" alt="Troubleshooting screenshot" class="kb-image" />
      `;
    }

    card.innerHTML = `
      <div class="badges">
        <span class="badge badge-issue">${escapeHTML(
          item["KB Article"] ||
          item["Issue Number"] ||
          "Issue"
        )}</span>
        <span class="badge badge-cat">${escapeHTML(item["Categories"] || "General")}</span>
      </div>
      <h2>${escapeHTML(item["Issue Description"])}</h2>

      <div class="section-label">Symptoms</div>
      <div class="pre-wrap">${escapeHTML(item["Symptoms"])}</div>

      <div class="section-label">Root Cause Analysis</div>
      <div class="pre-wrap">${escapeHTML(item["Root Cause Analysis"])}</div>

      <div class="section-label">Resolution Procedures</div>
      <div class="pre-wrap">${escapeHTML(item["Resolution Procedures"])}</div>

      ${item["Helpful Tools or Resources"] ? `
        <div class="section-label">Helpful Tools or Resources</div>
        <div class="pre-wrap">${escapeHTML(item["Helpful Tools or Resources"])}</div>
      ` : ""}

      ${item["Comments"] ? `
        <div class="section-label">Comments</div>
        <div class="pre-wrap">${escapeHTML(item["Comments"])}</div>
      ` : ""}

      ${screenshotHTML}
    `;
    container.appendChild(card);
  });
}

function filterKB() {
  const term = document.getElementById("searchInput").value.toLowerCase();
  const cat = document.getElementById("categoryFilter").value;

  const filtered = kbEntries.filter(item => {
    const matchesCat = cat === "ALL" || item["Categories"] === cat;
    const matchesText = Object.values(item).some(val =>
      String(val).toLowerCase().includes(term)
    );
    return matchesCat && matchesText;
  });

  renderKB(filtered);
}

document.getElementById("searchInput").addEventListener("input", filterKB);
document.getElementById("categoryFilter").addEventListener("change", filterKB);
loadKB();