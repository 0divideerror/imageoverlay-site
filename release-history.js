(() => {
  "use strict";
  const root = document.querySelector("[data-release-history]");
  if (!root) return;
  const ja = document.documentElement.lang === "ja";
  const lang = ja ? "ja" : "en";
  const labels = ja ? {feature:"新機能",fix:"不具合修正",other:"その他の変更"} :
    {feature:"Features",fix:"Fixes",other:"Other changes"};
  const validVersion = value => typeof value === "string" && /^\d+\.\d+\.\d+$/.test(value);
  function compare(a, b) {
    const aa = a.split(".").map(Number), bb = b.split(".").map(Number);
    return aa[0]-bb[0] || aa[1]-bb[1] || aa[2]-bb[2];
  }
  function node(tag, text, cls) {
    const element = document.createElement(tag);
    if (text) element.textContent = text;
    if (cls) element.className = cls;
    return element;
  }
  async function read(url) {
    const response = await fetch(url, {cache:"no-cache"});
    if (!response.ok) throw new Error("Release metadata unavailable");
    return response.json();
  }
  Promise.all([read(root.dataset.historyUrl), read(root.dataset.latestUrl)])
    .then(([versions, latest]) => {
      if (!Array.isArray(versions) || !validVersion(latest.versionName)) throw new Error("Invalid release metadata");
      const past = versions.filter(v => validVersion(v.versionName) && compare(v.versionName, latest.versionName) < 0)
        .sort((a,b) => compare(b.versionName,a.versionName));
      const cards = past.map((version, index) => {
        const details = node("details", "", "release-entry");
        details.open = index === 0;
        details.append(node("summary", "ImageOverlay " + version.versionName));
        const body = node("div", "", "release-entry-body");
        for (const category of ["feature", "fix", "other"]) {
          const changes = version.changes.filter(change => (change.category in labels ? change.category : "other") === category &&
            typeof change[lang] === "string");
          if (!changes.length) continue;
          body.append(node("h3", labels[category]));
          const list = node("ul");
          for (const change of changes) list.append(node("li", change[lang]));
          body.append(list);
        }
        const link = node("a", ja ? "GitHubのリリース情報" : "Release on GitHub");
        link.href = "https://github.com/0divideerror/ImageOverlayAndroid/releases/tag/v" + version.versionName;
        body.append(link);
        details.append(body);
        return details;
      });
      root.replaceChildren(...(cards.length ? cards : [node("p", ja ? "過去の正式版はありません。" : "No previous stable releases.", "note")]));
    })
    .catch(() => {
      const link = node("a", ja ? "GitHubで過去のリリースを確認" : "View previous releases on GitHub");
      link.href = "https://github.com/0divideerror/ImageOverlayAndroid/releases";
      root.replaceChildren(node("p", ja ? "履歴を読み込めませんでした。" : "The release history could not be loaded.", "note"), link);
    });
})();
