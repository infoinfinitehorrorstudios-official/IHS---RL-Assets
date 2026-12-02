// Point `fileUrl` and `previewUrl` to your files in the repo, e.g. "./files/esport/lamina-ero/decal/file.png"
const FILES = [
  {
    name: "Lamina Ero 2027 Decal",
    path: ["Esport", "Lamina Ero", "Decal"],
    ext: "PNG",
    size: "4.2 MB",
    fileUrl: placeholder("IHS - RL ASSETS // LAMINA ERO DECAL", "#141414", "#ffffff"),
    previewUrl: placeholder("IHS - RL ASSETS // LAMINA ERO DECAL", "#141414", "#ffffff")
  },
  {
    name: "Lamina Ero 2027 Ball",
    path: ["Esport", "Lamina Ero", "Ball"],
    ext: "PNG",
    size: "2.8 MB",
    fileUrl: placeholder("IHS - RL ASSETS // LAMINA ERO BALL", "#181818", "#b3b3b3"),
    previewUrl: placeholder("IHS - RL ASSETS // LAMINA ERO BALL", "#181818", "#b3b3b3")
  },
  {
    name: "Lamina Ero Logo",
    path: ["Esport", "Lamina Ero", "Logo"],
    ext: "PNG",
    size: "1.5 MB",
    fileUrl: placeholder("IHS - RL ASSETS // LAMINA ERO LOGO", "#121212", "#e5e5e5"),
    previewUrl: placeholder("IHS - RL ASSETS // LAMINA ERO LOGO", "#121212", "#e5e5e5")
  }
];

let currentPath = [];
let query = "";

const el = {
  breadcrumb: document.getElementById("breadcrumb"),
  count: document.getElementById("count"),
  folderTree: document.getElementById("folderTree"),
  foldersSection: document.getElementById("foldersSection"),
  folderGrid: document.getElementById("folderGrid"),
  fileGrid: document.getElementById("fileGrid"),
  empty: document.getElementById("empty"),
  searchInput: document.getElementById("searchInput"),
  homeBtn: document.getElementById("homeBtn")
};

function placeholder(text, bg, fg) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="400" viewBox="0 0 640 400">
    <rect width="640" height="400" fill="${bg}"/>
    <rect x="20" y="20" width="600" height="360" fill="none" stroke="#3a3a3a" stroke-width="2"/>
    <text x="320" y="206" fill="${fg}" font-family="sans-serif" font-size="22" font-weight="bold" text-anchor="middle">${esc(text)}</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function esc(s) {
  return String(s).replace(/[<>&'"]/g, (c) => ({
    "<": "&lt;",
    ">": "&gt;",
    "&": "&amp;",
    "'": "&apos;",
    '"': "&quot;"
  }[c]));
}

function key(arr) {
  return arr.join("/");
}

function inPath(itemPath, prefix) {
  if (!prefix.length) return true;
  if (itemPath.length < prefix.length) return false;
  return prefix.every((part, i) => itemPath[i].toLowerCase() === part.toLowerCase());
}

function allFolders() {
  const map = new Map();
  map.set("", { path: [], name: "All Files" });
  for (const f of FILES) {
    for (let i = 1; i <= f.path.length; i++) {
      const slice = f.path.slice(0, i);
      const k = key(slice);
      if (!map.has(k)) map.set(k, { path: slice, name: slice[slice.length - 1] });
    }
  }
  return Array.from(map.values());
}

function childFolders(base) {
  const map = new Map();
  for (const f of FILES) {
    if (inPath(f.path, base) && f.path.length > base.length) {
      const name = f.path[base.length];
      const next = [...base, name];
      const k = key(next);
      if (!map.has(k)) {
        const n = FILES.filter((x) => inPath(x.path, next)).length;
        map.set(k, { name, path: next, count: n });
      }
    }
  }
  return Array.from(map.values());
}

function matchingFiles() {
  const q = query.trim().toLowerCase();
  return FILES.filter((f) => {
    const scopeOk = q ? inPath(f.path, currentPath) : key(f.path) === key(currentPath);
    if (!scopeOk) return false;
    if (!q) return true;
    return [f.name, f.ext, ...f.path].join(" ").toLowerCase().includes(q);
  });
}

function renderBreadcrumb() {
  el.breadcrumb.innerHTML = "";
  const root = document.createElement("button");
  root.type = "button";
  root.className = currentPath.length ? "crumb-btn" : "crumb-here";
  root.textContent = "Home";
  root.onclick = () => go([]);
  el.breadcrumb.appendChild(root);

  currentPath.forEach((part, idx) => {
    const sep = document.createElement("span");
    sep.className = "sep";
    sep.textContent = ">";
    el.breadcrumb.appendChild(sep);

    const next = currentPath.slice(0, idx + 1);
    if (idx === currentPath.length - 1) {
      const span = document.createElement("span");
      span.className = "crumb-here";
      span.textContent = part;
      el.breadcrumb.appendChild(span);
    } else {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "crumb-btn";
      btn.textContent = part;
      btn.onclick = () => go(next);
      el.breadcrumb.appendChild(btn);
    }
  });
}

function renderTree() {
  el.folderTree.innerHTML = "";
  for (const folder of allFolders()) {
    const li = document.createElement("li");
    const btn = document.createElement("button");
    btn.type = "button";
    const active = key(folder.path) === key(currentPath);
    btn.className = `tree-btn ${active ? "active" : ""}`;
    btn.style.paddingLeft = `${8 + folder.path.length * 12}px`;
    btn.textContent = `${folder.path.length ? "▸" : "•"} ${folder.name}`;
    btn.onclick = () => go(folder.path);
    li.appendChild(btn);
    el.folderTree.appendChild(li);
  }
}

function renderFolders() {
  const subs = childFolders(currentPath);
  if (query.trim() || !subs.length) {
    el.foldersSection.classList.add("hidden");
    return;
  }
  el.foldersSection.classList.remove("hidden");
  el.folderGrid.innerHTML = "";

  for (const sub of subs) {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "folder-card";
    card.innerHTML = `
      <span>■</span>
      <div>
        <div class="folder-name">${esc(sub.name)}</div>
        <div class="folder-sub">${sub.count} ${sub.count === 1 ? "file" : "files"}</div>
      </div>
    `;
    card.onclick = () => go(sub.path);
    el.folderGrid.appendChild(card);
  }
}

function renderFiles() {
  const list = matchingFiles();
  el.count.textContent = `${list.length} ${list.length === 1 ? "file" : "files"}`;
  el.fileGrid.innerHTML = "";

  if (!list.length) {
    el.empty.classList.remove("hidden");
    return;
  }
  el.empty.classList.add("hidden");

  for (const f of list) {
    const card = document.createElement("article");
    card.className = "file-card";
    const filename = `${f.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.${f.ext.toLowerCase()}`;

    card.innerHTML = `
      <div class="thumb">
        <img src="${f.previewUrl}" alt="${esc(f.name)}" loading="lazy" />
      </div>
      <div class="file-body">
        <div class="file-top">
          <div class="file-name">${esc(f.name)}</div>
          <span class="ext">${esc(f.ext)}</span>
        </div>
        <div class="file-meta">${esc(f.path.join(" > "))} · ${esc(f.size)}</div>
        <a class="btn btn-dl" href="${f.fileUrl}" download="${esc(filename)}">Download</a>
      </div>
    `;
    el.fileGrid.appendChild(card);
  }
}

function go(nextPath) {
  currentPath = nextPath;
  renderBreadcrumb();
  renderTree();
  renderFolders();
  renderFiles();
}

el.searchInput.addEventListener("input", (e) => {
  query = e.target.value;
  renderFolders();
  renderFiles();
});

el.homeBtn.addEventListener("click", () => {
  query = "";
  el.searchInput.value = "";
  go([]);
});

go([]);
