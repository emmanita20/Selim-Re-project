(function () {
  const STORAGE_KEYS = {
    users: "users",
    currentUser: "currentUser",
    profile: "profile",
    files: "files",
    sharedFiles: "sharedFiles",
    trash: "trash",
  };

  function read(key, fallback) {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? fallback;
    } catch (error) {
      return fallback;
    }
  }

  function write(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function getUser() {
    return read(STORAGE_KEYS.currentUser, null);
  }

  function displayName(user) {
    if (!user) return "Guest";
    return user.fullName || user.username || user.name || (user.email ? user.email.split("@")[0] : "Guest");
  }

  function department(user) {
    return (user && user.department) || "Department not set";
  }

  function avatar(user) {
    return (user && (user.profileImage || user.image)) || "me.png";
  }

  function requireAuth() {
    if (!getUser()) {
      window.location.href = "login.html";
      return null;
    }
    return getUser();
  }

  function syncUserUI() {
    const user = getUser();
    document.querySelectorAll("[data-user-name]").forEach((node) => {
      node.textContent = displayName(user);
    });
    document.querySelectorAll("[data-user-department]").forEach((node) => {
      node.textContent = department(user);
    });
    document.querySelectorAll("[data-user-avatar]").forEach((node) => {
      node.src = avatar(user);
      node.alt = displayName(user);
    });
  }

  function initShell(options = {}) {
    if (options.auth !== false && !requireAuth()) return;

    const menuBtn = document.getElementById("menuBtn");
    const logoutBtn = document.getElementById("logoutBtn");
    const userChip = document.getElementById("userProfile");
    const notificationBtn = document.querySelector('[aria-label="Notifications"]');

    syncUserUI();
    setupNotifications(notificationBtn);

    if (menuBtn) {
      menuBtn.addEventListener("click", (event) => {
        event.stopPropagation();
        document.body.classList.toggle("sidebar-open");
      });
    }

    document.addEventListener("click", (event) => {
      if (!event.target.closest(".sidebar") && !event.target.closest("#menuBtn")) {
        document.body.classList.remove("sidebar-open");
      }

      if (!event.target.closest("[data-menu-root]") && !event.target.closest(".action-menu")) {
        document.querySelectorAll(".dropdown-menu.show,.action-menu.show").forEach((menu) => {
          menu.classList.remove("show");
        });
      }

      if (!event.target.closest(".notification-root")) {
        document.querySelectorAll(".notification-panel.show").forEach((panel) => {
          panel.classList.remove("show");
        });
      }
    });

    if (userChip) {
      userChip.addEventListener("click", () => {
        window.location.href = "profile.html";
      });
    }

    if (logoutBtn) {
      logoutBtn.addEventListener("click", () => {
        localStorage.removeItem(STORAGE_KEYS.currentUser);
        window.location.href = "login.html";
      });
    }
  }

  function setupNotifications(button) {
    if (!button || button.closest(".notification-root")) {
      syncNotifications();
      return;
    }

    const root = document.createElement("div");
    root.className = "notification-root";
    button.parentNode.insertBefore(root, button);
    root.appendChild(button);
    button.classList.add("notification-btn");
    button.insertAdjacentHTML("beforeend", '<span class="notification-badge" data-notification-count hidden>0</span>');

    const panel = document.createElement("div");
    panel.className = "notification-panel";
    panel.innerHTML = `
      <div class="notification-head">
        <strong>Notifications</strong>
        <span data-notification-count hidden>0</span>
      </div>
      <a href="share.html">
        <i class="fa-solid fa-share-nodes"></i>
        <span>Shared dashboard</span>
        <strong data-notification-shared>0</strong>
      </a>
      <a href="trash.html">
        <i class="fa-solid fa-trash-can"></i>
        <span>Trash dashboard</span>
        <strong data-notification-trash>0</strong>
      </a>
    `;
    root.appendChild(panel);

    button.addEventListener("click", (event) => {
      event.stopPropagation();
      syncNotifications();
      panel.classList.toggle("show");
    });

    syncNotifications();
  }

  function uid(prefix = "item") {
    return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
  }

  function categoryForFile(file) {
    if (!file || !file.type) return "Document";
    if (file.type.includes("pdf")) return "PDF";
    if (file.type.includes("image")) return "Image";
    if (file.type.includes("video")) return "Video";
    if (file.type.includes("audio")) return "Audio";
    return "Document";
  }

  function fileIcon(category) {
    const icons = {
      Folder: "fa-solid fa-folder",
      PDF: "fa-solid fa-file-pdf danger",
      Image: "fa-solid fa-file-image",
      Video: "fa-solid fa-file-video",
      Audio: "fa-solid fa-file-audio",
      Document: "fa-solid fa-file-lines",
    };
    return icons[category] || icons.Document;
  }

  function formatBytes(bytes) {
    if (!bytes) return "--";
    const units = ["B", "KB", "MB", "GB"];
    let value = bytes;
    let index = 0;
    while (value >= 1024 && index < units.length - 1) {
      value /= 1024;
      index += 1;
    }
    return `${value.toFixed(index === 0 ? 0 : 1)} ${units[index]}`;
  }

  function today() {
    return new Date().toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  }

  function legacyId(key, item, index) {
    const base = `${item.name || "item"}-${item.date || item.createdAt || index}`;
    return `${key}-${index}-${base}`.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  }

  function normalizeCollection(key) {
    const items = read(key, []);
    let changed = false;
    const normalized = items.map((item, index) => {
      if (item.id) return item;
      changed = true;
      return {
        id: legacyId(key, item, index),
        category: item.category || "Document",
        folderId: item.folderId || null,
        date: item.date || today(),
        ...item,
      };
    });
    if (changed) write(key, normalized);
    return normalized;
  }

  function getFiles() {
    return normalizeCollection(STORAGE_KEYS.files);
  }

  function saveFiles(files) {
    write(STORAGE_KEYS.files, files);
  }

  function getTrash() {
    return normalizeCollection(STORAGE_KEYS.trash);
  }

  function saveTrash(trash) {
    write(STORAGE_KEYS.trash, trash);
  }

  function getShared() {
    return normalizeCollection(STORAGE_KEYS.sharedFiles);
  }

  function saveShared(shared) {
    write(STORAGE_KEYS.sharedFiles, shared);
  }

  function findFileById(id) {
    return getFiles().find((file) => file.id === id) || null;
  }

  function resolveSharedItem(item) {
    if (!item) return null;
    const file = item.data ? item : findFileById(item.fileId || item.id);
    if (!file) return null;
    return {
      ...file,
      shareId: item.shareId || item.id,
      sharedAt: item.sharedAt,
      sharedBy: item.sharedBy,
    };
  }

  function descendantIds(items, folderId) {
    const ids = new Set();
    let changed = true;

    while (changed) {
      changed = false;
      items.forEach((item) => {
        if (!ids.has(item.id) && (item.folderId === folderId || ids.has(item.folderId))) {
          ids.add(item.id);
          changed = true;
        }
      });
    }

    return ids;
  }

  function syncNotifications() {
    const sharedCount = getShared().length;
    const trashCount = getTrash().length;
    const total = sharedCount + trashCount;

    document.querySelectorAll("[data-notification-count]").forEach((node) => {
      node.textContent = total;
      node.hidden = total === 0;
    });
    document.querySelectorAll("[data-notification-shared]").forEach((node) => {
      node.textContent = sharedCount;
    });
    document.querySelectorAll("[data-notification-trash]").forEach((node) => {
      node.textContent = trashCount;
    });
  }

  function shareStoredFile(file) {
    if (!file) return false;
    const shared = getShared();
    const exists = shared.some((item) => (item.fileId || item.id) === file.id);
    if (exists) {
      toast("This item is already shared.", "error");
      return false;
    }

    try {
      saveShared([
        {
          shareId: uid("share"),
          fileId: file.id,
          name: file.name,
          category: file.category,
          size: file.size,
          date: file.date,
          sharedAt: new Date().toISOString(),
          sharedBy: displayName(getUser()),
        },
        ...shared,
      ]);
      syncNotifications();
      toast("Item added to shared.");
      return true;
    } catch (error) {
      toast("Could not share this item. Browser storage is full.", "error");
      return false;
    }
  }

  function moveStoredFileToTrash(file) {
    if (!file) return false;
    const files = getFiles();
    const trash = getTrash();
    const idsToMove = new Set([file.id]);
    if (file.category === "Folder") {
      descendantIds(files, file.id).forEach((id) => idsToMove.add(id));
    }
    const movingItems = files.filter((item) => idsToMove.has(item.id));
    const nextFiles = files.filter((item) => !idsToMove.has(item.id));

    try {
      saveFiles(nextFiles);
      saveTrash([
        ...movingItems.map((item) => ({ ...item, deletedAt: new Date().toISOString() })),
        ...trash,
      ]);
      syncNotifications();
      toast(file.category === "Folder" ? "Folder moved to trash with its contents." : "Item moved to trash.");
      return true;
    } catch (error) {
      saveFiles(files);
      toast("Could not move this item to trash. Browser storage is full.", "error");
      return false;
    }
  }

  function restoreStoredFileFromTrash(file) {
    if (!file) return false;
    const trash = getTrash();
    const files = getFiles();
    const idsToRestore = new Set([file.id]);
    if (file.category === "Folder") {
      descendantIds(trash, file.id).forEach((id) => idsToRestore.add(id));
    }
    const restoringItems = trash.filter((item) => idsToRestore.has(item.id)).map((item) => {
      const restored = { ...item };
      delete restored.deletedAt;
      return restored;
    });
    const nextTrash = trash.filter((item) => !idsToRestore.has(item.id));
    const existingIds = new Set(files.map((item) => item.id));
    const filesToRestore = restoringItems.filter((item) => !existingIds.has(item.id));

    try {
      saveTrash(nextTrash);
      if (filesToRestore.length > 0) saveFiles([...filesToRestore, ...files]);
      syncNotifications();
      toast(file.category === "Folder" ? "Folder restored with its contents." : "Item restored.");
      return true;
    } catch (error) {
      try {
        saveTrash(trash);
      } catch (rollbackError) {
        // Keep the original user-facing storage error below.
      }
      toast("Could not restore this item. Browser storage is full.", "error");
      return false;
    }
  }

  function deleteStoredTrashItem(file) {
    if (!file) return false;
    try {
      const trash = getTrash();
      const idsToDelete = new Set([file.id]);
      if (file.category === "Folder") {
        descendantIds(trash, file.id).forEach((id) => idsToDelete.add(id));
      }
      saveTrash(trash.filter((item) => !idsToDelete.has(item.id)));
      syncNotifications();
      toast(file.category === "Folder" ? "Folder and contents deleted permanently." : "Item deleted permanently.");
      return true;
    } catch (error) {
      toast("Could not delete this item.", "error");
      return false;
    }
  }

  function ensurePreviewModal() {
    let backdrop = document.getElementById("filePreviewModal");
    if (backdrop) return backdrop;

    backdrop = document.createElement("div");
    backdrop.id = "filePreviewModal";
    backdrop.className = "modal-backdrop";
    backdrop.innerHTML = `
      <section class="file-modal" role="dialog" aria-modal="true" aria-labelledby="filePreviewTitle">
        <header class="file-modal-header">
          <div class="file-modal-title">
            <strong id="filePreviewTitle">File preview</strong>
            <span id="filePreviewMeta"></span>
          </div>
          <div class="file-modal-actions">
            <button class="btn secondary small" type="button" data-preview-download><i class="fa-solid fa-download"></i>Download</button>
            <button class="icon-btn" type="button" data-preview-close aria-label="Close preview"><i class="fa-solid fa-xmark"></i></button>
          </div>
        </header>
        <div class="file-preview-body" id="filePreviewBody"></div>
      </section>
    `;
    document.body.appendChild(backdrop);

    const close = () => {
      const objectUrl = backdrop.dataset.objectUrl;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      delete backdrop.dataset.objectUrl;
      backdrop.classList.remove("show");
      backdrop.querySelector("#filePreviewBody").innerHTML = "";
    };

    backdrop.addEventListener("click", (event) => {
      if (event.target === backdrop) close();
    });
    backdrop.querySelector("[data-preview-close]").addEventListener("click", close);
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && backdrop.classList.contains("show")) close();
    });

    return backdrop;
  }

  function dataUrlToBlobUrl(dataUrl) {
    const [meta, base64Data] = String(dataUrl).split(",");
    if (!meta || !base64Data) return null;
    const contentType = (meta.match(/data:([^;]+)/) || [])[1] || "application/octet-stream";
    const binary = atob(base64Data);
    const bytes = new Uint8Array(binary.length);
    for (let index = 0; index < binary.length; index += 1) {
      bytes[index] = binary.charCodeAt(index);
    }
    return {
      url: URL.createObjectURL(new Blob([bytes], { type: contentType })),
      type: contentType,
    };
  }

  function previewType(file, fallbackType) {
    const type = file.type || fallbackType || "";
    const name = (file.name || "").toLowerCase();
    if (type.startsWith("image/")) return "image";
    if (type.startsWith("video/")) return "video";
    if (type.startsWith("audio/")) return "audio";
    if (type === "application/pdf" || name.endsWith(".pdf")) return "frame";
    if (type.startsWith("text/") || name.endsWith(".txt") || name.endsWith(".csv")) return "frame";
    return "unsupported";
  }

  function openStoredFile(file) {
    if (!file || file.category === "Folder" || !file.data) {
      toast("This item cannot be opened in the browser.", "error");
      return;
    }
    const modal = ensurePreviewModal();
    const oldObjectUrl = modal.dataset.objectUrl;
    if (oldObjectUrl) URL.revokeObjectURL(oldObjectUrl);

    const preview = dataUrlToBlobUrl(file.data);
    if (!preview) {
      toast("This file preview data is invalid.", "error");
      return;
    }

    modal.querySelector("#filePreviewTitle").textContent = file.name || "File preview";
    modal.querySelector("#filePreviewMeta").textContent = `${file.category || "Document"} - ${file.size || "--"}`;
    modal.querySelector("[data-preview-download]").onclick = () => downloadStoredFile(file);
    modal.dataset.objectUrl = preview.url;

    const body = modal.querySelector("#filePreviewBody");
    body.innerHTML = "";
    const kind = previewType(file, preview.type);

    if (kind === "image") {
      const image = document.createElement("img");
      image.className = "file-preview-media";
      image.src = preview.url;
      image.alt = file.name || "Preview";
      body.appendChild(image);
    } else if (kind === "video") {
      const video = document.createElement("video");
      video.className = "file-preview-media";
      video.src = preview.url;
      video.controls = true;
      body.appendChild(video);
    } else if (kind === "audio") {
      const audioWrap = document.createElement("div");
      audioWrap.className = "file-preview-empty";
      audioWrap.innerHTML = `<i class="${fileIcon("Audio")}"></i><p>${escapeHtml(file.name)}</p>`;
      const audio = document.createElement("audio");
      audio.src = preview.url;
      audio.controls = true;
      audioWrap.appendChild(audio);
      body.appendChild(audioWrap);
    } else if (kind === "frame") {
      const frame = document.createElement("iframe");
      frame.title = file.name || "File preview";
      frame.src = preview.url;
      body.appendChild(frame);
    } else {
      body.innerHTML = `
        <div class="file-preview-empty">
          <i class="${fileIcon(file.category)}"></i>
          <h3>Preview is not available for this file type</h3>
          <p>Browsers cannot preview every document format. You can still download the file.</p>
        </div>
      `;
    }

    modal.classList.add("show");
  }

  function downloadStoredFile(file) {
    if (!file || file.category === "Folder" || !file.data) {
      toast("Download is not available for this item.", "error");
      return;
    }
    const link = document.createElement("a");
    link.href = file.data;
    link.download = file.name;
    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  function escapeHtml(value) {
    return String(value || "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function toast(message, type = "info") {
    const existing = document.querySelector(".toast");
    if (existing) existing.remove();
    const node = document.createElement("div");
    node.className = `toast ${type === "error" ? "error" : ""}`;
    node.textContent = message;
    document.body.appendChild(node);
    setTimeout(() => node.remove(), 2600);
  }

  function makeActionButton(icon, label, onClick) {
    const button = document.createElement("button");
    button.type = "button";
    button.innerHTML = `<i class="${icon}"></i><span>${escapeHtml(label)}</span>`;
    button.addEventListener("click", (event) => {
      event.stopPropagation();
      onClick(event);
      document.querySelectorAll(".action-menu.show").forEach((menu) => {
        menu.classList.remove("show");
      });
    });
    return button;
  }

  function renderEmpty(tbody, columns, message) {
    tbody.innerHTML = `<tr><td colspan="${columns}"><div class="empty-state">${escapeHtml(message)}</div></td></tr>`;
  }

  function positionActionMenu(menu, trigger) {
    if (!menu.classList.contains("action-menu")) return;
    const source = trigger || menu.previousElementSibling;
    if (!source) return;
    const rect = source.getBoundingClientRect();
    const width = menu.offsetWidth || 214;
    const gap = 8;
    let left = rect.right - width;
    let top = rect.bottom + gap;

    left = Math.max(12, Math.min(left, window.innerWidth - width - 12));
    if (top + 220 > window.innerHeight) {
      top = Math.max(12, rect.top - 220 - gap);
    }

    menu.style.left = `${left}px`;
    menu.style.top = `${top}px`;
  }

  function toggleMenu(menu, trigger) {
    document.querySelectorAll(".dropdown-menu.show,.action-menu.show").forEach((openMenu) => {
      if (openMenu !== menu) openMenu.classList.remove("show");
    });
    menu.classList.toggle("show");
    if (menu.classList.contains("show")) positionActionMenu(menu, trigger);
  }

  window.EFile = {
    STORAGE_KEYS,
    read,
    write,
    getUser,
    displayName,
    department,
    avatar,
    requireAuth,
    syncUserUI,
    initShell,
    uid,
    categoryForFile,
    fileIcon,
    formatBytes,
    today,
    normalizeCollection,
    getFiles,
    saveFiles,
    getTrash,
    saveTrash,
    getShared,
    saveShared,
    findFileById,
    resolveSharedItem,
    shareStoredFile,
    moveStoredFileToTrash,
    restoreStoredFileFromTrash,
    deleteStoredTrashItem,
    syncNotifications,
    openStoredFile,
    downloadStoredFile,
    escapeHtml,
    toast,
    makeActionButton,
    renderEmpty,
    toggleMenu,
    positionActionMenu,
  };
})();
