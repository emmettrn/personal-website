/*
 * GitHub tools for emmettnormand.com
 *
 * The page works without this file: every tool card, link and figure is plain HTML.
 * This script only adds extras on top:
 *   1. "Try it here" buttons that open a browser tool inside the page.
 *   2. Live repository stats (stars, last update, language) from the GitHub API.
 *   3. A "More on GitHub" list of other public repos, so new projects show up
 *      on the site automatically once they are public.
 *
 * To feature a new tool, copy one of the <article class="tool"> blocks in index.html
 * and give it data-repo="RepoName". To keep a public repo off the "More" list,
 * add its name to HIDE below.
 */
(function () {
  "use strict";

  var USER = "emmettrn";
  // Repos never listed under "More on GitHub" (featured ones are skipped automatically).
  var HIDE = ["personal-website", "Returns-BookMarklets", "Trey_Shaper"];
  var CACHE_KEY = "gh-repos-v1";
  var CACHE_MS = 60 * 60 * 1000; // one hour, keeps us well under GitHub's 60 requests/hour limit

  /* ---------- 1. In-page embeds ---------- */

  document.querySelectorAll("[data-embed]").forEach(function (btn) {
    btn.hidden = false;
    btn.addEventListener("click", function () {
      var box = document.getElementById(btn.getAttribute("aria-controls"));
      if (!box) return;
      var open = btn.getAttribute("aria-expanded") === "true";
      if (open) {
        box.hidden = true;
        box.querySelector(".embed-frame").innerHTML = ""; // unload the app
        btn.setAttribute("aria-expanded", "false");
        btn.textContent = btn.dataset.labelOpen;
        return;
      }
      var frame = document.createElement("iframe");
      frame.src = btn.dataset.embed;
      frame.title = btn.dataset.title || "Embedded tool";
      frame.loading = "lazy";
      frame.allow = "fullscreen; clipboard-write";
      box.querySelector(".embed-frame").appendChild(frame);
      box.hidden = false;
      btn.setAttribute("aria-expanded", "true");
      btn.dataset.labelOpen = btn.dataset.labelOpen || btn.textContent;
      btn.textContent = "Close preview";
      box.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  });

  /* ---------- 2 & 3. Live GitHub data ---------- */

  function fmtDate(iso) {
    try {
      return new Date(iso).toLocaleDateString("en-US", { month: "short", year: "numeric" });
    } catch (e) { return ""; }
  }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function loadRepos() {
    try {
      var c = JSON.parse(sessionStorage.getItem(CACHE_KEY) || "null");
      if (c && Date.now() - c.t < CACHE_MS) return Promise.resolve(c.repos);
    } catch (e) { /* storage unavailable */ }
    return fetch("https://api.github.com/users/" + USER + "/repos?per_page=100&sort=pushed", {
      headers: { Accept: "application/vnd.github+json" }
    })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (repos) {
        try { sessionStorage.setItem(CACHE_KEY, JSON.stringify({ t: Date.now(), repos: repos })); } catch (e) {}
        return repos;
      });
  }

  var featured = {};
  document.querySelectorAll(".tool[data-repo]").forEach(function (card) {
    featured[card.dataset.repo.toLowerCase()] = card;
  });

  loadRepos().then(function (repos) {
    var byName = {};
    repos.forEach(function (r) { byName[r.name.toLowerCase()] = r; });

    // Fill live stats on featured cards.
    Object.keys(featured).forEach(function (key) {
      var r = byName[key], card = featured[key];
      if (!r) return;
      var set = function (field, value) {
        var n = card.querySelector('[data-gh="' + field + '"]');
        if (n && value) { n.textContent = value; n.closest("[data-gh-wrap]") && (n.closest("[data-gh-wrap]").hidden = false); }
      };
      set("updated", fmtDate(r.pushed_at));
      set("stars", String(r.stargazers_count));
      set("language", r.language);
    });

    // Build the "More on GitHub" list.
    var list = document.getElementById("repo-list");
    if (!list) return;
    var hide = HIDE.map(function (s) { return s.toLowerCase(); });
    var others = repos.filter(function (r) {
      var k = r.name.toLowerCase();
      return !r.fork && !r.archived && !featured[k] && hide.indexOf(k) === -1;
    });
    var wrap = document.getElementById("more-tools");
    if (!others.length) { if (wrap) wrap.hidden = true; return; }
    list.innerHTML = "";
    others.forEach(function (r) {
      var li = el("li");
      var a = el("a", null, r.name.replace(/[-_]/g, " "));
      a.href = r.homepage || r.html_url;
      a.target = "_blank";
      a.rel = "noopener";
      li.appendChild(a);
      li.appendChild(el("span", "repo-meta", [r.language, "Updated " + fmtDate(r.pushed_at)].filter(Boolean).join(" · ")));
      if (r.description) li.appendChild(el("p", "repo-desc", r.description));
      list.appendChild(li);
    });
    if (wrap) wrap.hidden = false;
  }).catch(function () {
    // Offline or rate-limited: the static links in the page still work.
  });
})();
