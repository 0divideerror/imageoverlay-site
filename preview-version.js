// The signed preview publication updates the download URL atomically with preview.json.
// Derive the displayed version from that URL so it cannot drift between deployments.
(() => {
  const section = document.getElementById("preview");
  if (!section) return;
  const link = section.querySelector("a[download]");
  const label = section.querySelector("[data-preview-version]");
  if (!link || !label) return;
  const match = /(?:^|\/)ImageOverlay-(\d+\.\d+\.\d+-preview)-(\d+)\.apk$/.exec(link.getAttribute("href") || "");
  if (!match) return;
  label.textContent = `${match[1]} (${label.dataset.buildLabel} ${match[2]})`;
  label.hidden = false;
})();
