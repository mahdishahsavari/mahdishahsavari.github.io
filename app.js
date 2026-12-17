/* ==========================================================================
   Mahdi Shahsavari — Academic Homepage Client Script
   Zero dependencies · Accessible native <dialog>, two-state color-scheme
   toggle, clipboard helpers, and project filtering.
   ========================================================================== */

const colorSchemeMeta = document.querySelector('meta[name="color-scheme"]');
const themeToggleBtn = document.getElementById("theme-toggle");
const announcer = document.getElementById("status-announcer");

function getSystemScheme() {
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function getStoredScheme() {
  try {
    const val = localStorage.getItem("color-scheme");
    return val === "light" || val === "dark" ? val : null;
  } catch (_) {
    return null;
  }
}

function applyScheme(value) {
  if (colorSchemeMeta) {
    colorSchemeMeta.content = value ?? "light dark";
  }
}

if (themeToggleBtn) {
  themeToggleBtn.addEventListener("click", () => {
    const system = getSystemScheme();
    const current = getStoredScheme() ?? system;
    const target = current === "dark" ? "light" : "dark";

    if (target === system) {
      try {
        localStorage.removeItem("color-scheme");
      } catch (_) {}
      applyScheme(null);
    } else {
      try {
        localStorage.setItem("color-scheme", target);
      } catch (_) {}
      applyScheme(target);
    }
  });
}

// Keep theme synchronized across tabs
window.addEventListener("storage", (event) => {
  if (event.key === "color-scheme") {
    const val = event.newValue === "light" || event.newValue === "dark" ? event.newValue : null;
    applyScheme(val);
  }
});

// --------------------------------------------------------------------------
// Native <dialog> modals + Safari light-dismiss fallback for closedby="any"
// --------------------------------------------------------------------------
for (const btn of document.querySelectorAll("[data-open-dialog]")) {
  btn.addEventListener("click", () => {
    const id = btn.getAttribute("data-open-dialog");
    const dialog = id ? document.getElementById(id) : null;
    if (dialog instanceof HTMLDialogElement) {
      dialog.showModal();
    }
  });
}

const dialogs = document.querySelectorAll('dialog[closedby="any"]');
for (const dialog of dialogs) {
  dialog.addEventListener("close", () => {
    dialog.returnValue = "";
  });
}

if (!("closedBy" in HTMLDialogElement.prototype)) {
  const isOutside = (event, dialog) => {
    const r = dialog.getBoundingClientRect();
    return (
      event.clientX < r.left ||
      event.clientX > r.right ||
      event.clientY < r.top ||
      event.clientY > r.bottom
    );
  };

  for (const dialog of dialogs) {
    let pressedOutside = false;
    dialog.addEventListener("pointerdown", (e) => {
      pressedOutside = isOutside(e, dialog);
    });
    dialog.addEventListener("pointerup", (e) => {
      if (pressedOutside && isOutside(e, dialog)) {
        dialog.close();
      }
      pressedOutside = false;
    });
  }
}

// --------------------------------------------------------------------------
// Clipboard copy buttons (BibTeX & Email)
// --------------------------------------------------------------------------
async function copyText(text, button, defaultLabel) {
  try {
    await navigator.clipboard.writeText(text);
    button.textContent = "Copied!";
    if (announcer) announcer.textContent = "Copied to clipboard.";
    window.setTimeout(() => {
      button.textContent = defaultLabel;
    }, 1800);
  } catch (_) {
    button.textContent = "Copy failed";
    window.setTimeout(() => {
      button.textContent = defaultLabel;
    }, 1800);
  }
}

const copyEmailBtn = document.getElementById("copy-email-btn");
if (copyEmailBtn) {
  const email = copyEmailBtn.getAttribute("data-copy") || "";
  copyEmailBtn.addEventListener("click", () => copyText(email, copyEmailBtn, "Copy Email"));
}

for (const btn of document.querySelectorAll("[data-copy-target]")) {
  const defaultLabel = btn.textContent.trim();
  btn.addEventListener("click", () => {
    const targetId = btn.getAttribute("data-copy-target");
    const el = targetId ? document.getElementById(targetId) : null;
    if (el) {
      copyText(el.textContent || "", btn, defaultLabel);
    }
  });
}

// --------------------------------------------------------------------------
// Research project topic filter
// --------------------------------------------------------------------------
const filterButtons = document.querySelectorAll(".filter-btn");
const projectCards = document.querySelectorAll("#project-grid .project-card");

for (const btn of filterButtons) {
  btn.addEventListener("click", () => {
    const selected = btn.getAttribute("data-filter") || "all";
    for (const b of filterButtons) {
      b.setAttribute("aria-pressed", String(b === btn));
    }
    for (const card of projectCards) {
      const tags = (card.getAttribute("data-tags") || "").split(/\s+/);
      const visible = selected === "all" || tags.includes(selected);
      card.hidden = !visible;
    }
  });
}

// --------------------------------------------------------------------------
// Active navigation highlighting via IntersectionObserver
// --------------------------------------------------------------------------
const navLinks = new Map();
for (const link of document.querySelectorAll('.site-nav a[href^="#"]')) {
  navLinks.set(link.getAttribute("href").slice(1), link);
}

if ("IntersectionObserver" in window && navLinks.size > 0) {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          for (const [id, link] of navLinks) {
            if (id === entry.target.id) {
              link.setAttribute("aria-current", "true");
            } else {
              link.removeAttribute("aria-current");
            }
          }
        }
      }
    },
    { rootMargin: "-25% 0px -65% 0px" }
  );

  for (const id of navLinks.keys()) {
    const section = document.getElementById(id);
    if (section) observer.observe(section);
  }
}
