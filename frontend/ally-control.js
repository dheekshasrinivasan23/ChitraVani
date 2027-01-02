// a11y-controls.js
// Adds Dark / Paper / High Contrast theme buttons and A / A+ / A++ text-size controls into <nav>.

(function () {
  const nav = document.querySelector("nav");
  if (!nav) return;

  const bar = document.createElement("div");
  bar.className = "a11y-bar";
  bar.setAttribute("role", "region");
  bar.setAttribute("aria-label", "Display and text size preferences");

  const themes = [
    { id: "obsidian", label: "Dark" },
    { id: "paper", label: "Paper" },
    { id: "contrast", label: "High Contrast" },
  ];

  const sizes = [
    { cls: "", label: "A" },
    { cls: "text-large", label: "A+" },
    { cls: "text-xlarge", label: "A++" },
  ];

  let activeTheme = localStorage.getItem("cv.theme") || "obsidian";
  let activeSize = localStorage.getItem("cv.size") || "";

  function apply() {
    document.documentElement.setAttribute("data-theme", activeTheme);
    document.documentElement.classList.remove("text-large", "text-xlarge");
    if (activeSize) document.documentElement.classList.add(activeSize);
    localStorage.setItem("cv.theme", activeTheme);
    localStorage.setItem("cv.size", activeSize);

    bar.querySelectorAll("[data-theme-btn]").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.themeBtn === activeTheme));
    });
    bar.querySelectorAll("[data-size-btn]").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.sizeBtn === activeSize));
    });
  }

  themes.forEach((t) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = t.label;
    b.dataset.themeBtn = t.id;
    b.addEventListener("click", () => {
      activeTheme = t.id;
      apply();
    });
    bar.appendChild(b);
  });

  sizes.forEach((s) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = s.label;
    b.setAttribute("aria-label", `Text size ${s.label}`);
    b.dataset.sizeBtn = s.cls;
    b.addEventListener("click", () => {
      activeSize = s.cls;
      apply();
    });
    bar.appendChild(b);
  });

  nav.appendChild(bar);
  apply();
})();