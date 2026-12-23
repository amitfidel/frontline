/* Lays out window.KNOWLEDGE (content.js) into the page. Text edits belong in content.js, not here. */
(() => {
  const K = window.KNOWLEDGE;
  const main = document.getElementById("content");
  const nav = document.getElementById("weeknav");
  if (!K || !main || !nav) return;

  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  // **bold**; FRONT STAGE never splits over two lines; a hyphen inside a Latin term (Go-To-Market) never breaks.
  const md = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/FRONT STAGE/g, "FRONT\u00a0STAGE").replace(/([A-Za-z])-(?=[A-Za-z])/g, "$1\u2011")
    .replace(/\(([A-Za-z][A-Za-z0-9 .+&\u2011]*)\)/g, '<span class="lt">($1)</span>');
  const pad = (n) => String(n).padStart(2, "0");
  const iso = (d) => { const [dd, mm, yy] = d.split("."); return `${yy}-${mm}-${dd}`; };
  const icon = (name) => `<svg class="ic" aria-hidden="true"><use href="#i-${esc(name)}"/></svg>`;
  // A range ("110 עד 120") gets its own tile style: one line, the connecting word set smaller. The words do not change.
  const stat = ([v, l]) => {
    const range = /\d עד \d/.test(v);
    const value = range ? md(v).replace(" עד ", " <small>עד</small> ") : md(v);
    return `<li${range ? ' class="is-range"' : ""}><b>${value}</b><span>${md(l)}</span></li>`;
  };
  const STATUS = { recorded: "סיכום מלא", volunteer: "התנדבות", upcoming: "עוד לפנינו" };

  // ---- the full summary blocks (folded) ----
  const item = (it) => {
    if (!Array.isArray(it)) return `<li>${md(it)}</li>`;
    const [text, sub = [], kind = ""] = it;
    return `<li>${md(text)}<ul class="sub${kind ? " is-" + esc(kind) : ""}">${sub.map(item).join("")}</ul></li>`;
  };
  const block = (b) => {
    let h = "";
    if (b.h) h += `<h3 class="lab"><span>${md(b.h)}</span></h3>`;
    if (b.h4) h += `<h4>${md(b.h4)}</h4>`;
    if (b.p) h += `<p class="${b.callout ? "callout" : "para"}">${md(b.p)}</p>`;
    if (b.list) h += `<ul class="list">${b.list.map(item).join("")}</ul>`;
    if (b.ol) h += `<ol class="num"${b.start ? ` start="${b.start}" style="counter-reset: n ${b.start - 1}"` : ""}>${b.ol.map(item).join("")}</ol>`;
    if (b.quotes) h += `<div class="quotes">${b.quotes.map((q) => `<blockquote><p>${md(q)}</p></blockquote>`).join("")}</div>`;
    return `<div class="blk">${h}</div>`;
  };
  const fold = (label, inner) =>
    `<details class="fold"><summary><span>${label}</span><i aria-hidden="true"></i></summary><div class="fold-in">${inner}</div></details>`;

  // ---- a week on the timeline ----
  const week = (w) => {
    const fields = w.fields || [];
    const topicRow = fields.find(([k]) => k.startsWith("נושא"));
    const typeRow = fields.find(([k]) => k === "סוג מפגש");
    const recorded = w.status === "recorded";
    const rich = recorded || !!w.headline; // the dark headline card; only a full recap also folds the rest away
    const title = w.speaker || (topicRow && topicRow[1]) || `שבוע ${w.n}`;
    // On a recorded week every row goes into the full summary; elsewhere the topic is its own line.
    // The meeting type is a small tag; a long one keeps its full text as a row too.
    const typeShort = typeRow && typeRow[1].length <= 24;
    const rows = recorded ? fields : fields.filter((r) => (rich || r !== topicRow) && (r !== typeRow || !typeShort));
    const dl = rows.length ? `<dl class="facts">${rows.map(([k, v]) => `<div><dt>${md(k)}</dt><dd>${md(v)}</dd></div>`).join("")}</dl>` : "";
    const id = `w${w.n}`;
    const typeTag = typeRow ? `<span class="tag">${md(typeShort ? typeRow[1] : typeRow[1].split(/[,.]/)[0])}</span>` : "";

    let inner = `<p class="wk-meta"><span class="wk-no">שבוע ${w.n}</span><time datetime="${iso(w.date)}">${esc(w.date)}</time>${STATUS[w.status] ? `<span class="st">${STATUS[w.status]}</span>` : ""}${typeTag}</p>
      <h2 id="${id}-h">${md(title)}</h2>`;
    if (rich) {
      inner = `<div class="rec-head">${inner}
        ${w.headline ? `<p class="headline">${md(w.headline)}</p>` : ""}
        ${w.stats ? `<ul class="stats">${w.stats.map(stat).join("")}</ul>` : ""}
      </div>
      <div class="rec-body">
        ${w.summary ? `<p class="summary">${md(w.summary)}</p>` : ""}
        ${w.fieldCards ? `<h3 class="mini">מה למדנו בשטח</h3><ul class="cards">${w.fieldCards.map((t) =>
          `<li>${icon(t.icon)}<h4>${md(t.title)}</h4></li>`).join("")}</ul>` : ""}
        ${w.takeaways ? `<h3 class="mini">${recorded ? "מסקנות" : "מהמפגש"}</h3><ul class="cards">${w.takeaways.map((t) =>
          `<li>${icon(t.icon)}<h4>${md(t.title)}</h4><p>${md(t.text)}</p></li>`).join("")}</ul>` : ""}
        ${w.quote ? `<figure class="feature"><blockquote><p>${md(w.quote)}</p></blockquote><figcaption>${md((w.speaker || "").split(",")[0])}</figcaption></figure>` : ""}
        ${recorded ? fold("הסיכום המלא", dl + (w.body || []).map(block).join("")) : dl}
      </div>`;
    } else {
      if (w.speaker && topicRow) inner += `<p class="topic">${md(topicRow[1])}</p>`;
      if (w.lead) inner += `<p class="wk-lead">${md(w.lead)}</p>`;
      inner += dl;
    }
    return `<li class="wk is-${esc(w.status)}${rich ? " is-rich" : ""}" id="${id}" aria-labelledby="${id}-h">
  <span class="node" aria-hidden="true">${pad(w.n)}</span>
  <article class="wk-main">${inner}</article>
</li>`;
  };

  document.getElementById("intro").innerHTML = md(K.intro);
  const weeks = K.weeks || [];
  let html = `<ol class="timeline">${weeks.map(week).join("")}</ol>`;

  if (K.ideas) {
    html += `<section class="sec ideas" id="ideas" aria-labelledby="ideas-h">
  <h2 class="sec-title" id="ideas-h">בנק רעיונות</h2>
  <p class="sec-intro">${md(K.ideas.intro)}</p>
  <ol class="idea-list">${K.ideas.items.map((i) => `<li>${md(i)}</li>`).join("")}</ol>
</section>`;
  }

  const P = K.prep;
  const tiles = (list, style) => `<ul class="tiles is-${esc(style || "auto")}">${list.map((t, i) =>
    `<li>${style === "criteria" ? `<span class="crit-n">${i + 1}</span>` : ""}<h5>${md(t.title)}</h5><p>${md(t.text)}</p></li>`).join("")}</ul>`;
  const step = (st, i) => {
    let h = `<li class="step" id="step-${i + 1}"><div class="step-head"><span class="step-n">${pad(i + 1)}</span><h4>${md(st.title)}</h4></div>`;
    if (st.tiles) h += tiles(st.tiles, st.style);
    if (st.note) h += `<p class="gate">${md(st.note)}</p>`;
    if (st.matrix) {
      const M = st.matrix;
      h += fold(md(M.title), `<p class="m-intro">${md(M.intro)}</p><ol class="matrix">${M.items.map((v, j) => `<li>
        <p class="m-head"><span class="m-n">${j + 1}</span><b>${md(v.name)}</b><span class="tag">${md(v.tag)}</span></p>
        <dl>${v.rows.map((r, k) => `<div><dt>${md(M.labels[k])}</dt><dd>${md(r)}</dd></div>`).join("")}</dl></li>`).join("")}</ol>`);
    }
    if (st.slides) h += `<ol class="slides">${st.slides.map(([n, q, t], j) =>
      `<li><span class="s-n">${pad(j + 1)}</span><div><b>${md(n)}</b><span>${md(q)}</span></div>${t ? `<time>${md(t)}</time>` : ""}</li>`).join("")}</ol>`;
    if (st.track) h += `<ol class="track" tabindex="0" aria-label="ציר הזמן של הסמסטר">${st.track.map((t) =>
      `<li class="${t.final ? "final" : ""}" data-d="${iso(t.date)}"><p class="t-when">שבוע ${t.n} · ${esc(t.date.slice(0, 5))}</p><h5>${md(t.title)}</h5>${t.deadline ? `<p class="t-dl">${md(t.deadline)}</p>` : ""}${t.text ? `<p>${md(t.text)}</p>` : ""}<span class="t-here"></span></li>`).join("")}</ol>`;
    if (st.question) h += `<div class="key-q"><p>שאלת המפתח של בורד השופטים</p><strong>${md(st.question)}</strong></div>`;
    if (st.rules) h += `<p class="rules-t">${md(st.rules.title)}</p><ol class="rules">${st.rules.items.map((r, j) =>
      `<li><span>${j + 1}</span><h5>${md(r.title)}</h5><p>${md(r.text)}</p></li>`).join("")}</ol>`;
    return h + `</li>`;
  };
  if (P) {
    const kit = P.kit;
    html += `<section class="sec prep" id="prep" aria-labelledby="prep-h">
  <p class="stage-word" dir="ltr" lang="en" aria-hidden="true"><span class="solid">FRONT</span> <span class="outline">STAGE</span></p>
  <h2 class="sec-title" id="prep-h">הכנה לערב הסיום</h2>
  ${kit ? `<div class="stage-card"><p class="kit-t">${md(kit.title)}</p><p>${md(kit.text)}</p>
    ${kit.stats ? `<ul class="kit-stats">${kit.stats.map(([v, l]) => `<li><b>${md(v)}</b><span>${md(l)}</span></li>`).join("")}</ul>` : ""}
    ${kit.link ? `<a class="btn" href="${esc(kit.link.href)}">${md(kit.link.label)}<span class="arr" aria-hidden="true">←</span></a>` : ""}</div>` : ""}
  ${P.steps ? `<ol class="guide">${P.steps.map(step).join("")}</ol>` : ""}
  ${P.prize ? `<p class="prize"><span aria-hidden="true">🏆</span><span>${md(P.prize)}</span></p>` : ""}
  ${P.ready ? `<div class="ready"><h3 class="ready-t">מה צריך להיות מוכן עד 12.01</h3>
    <ul>${P.ready.map((r, j) => `<li><label><input type="checkbox" data-k="${j}"><span>${md(r)}</span></label></li>`).join("")}</ul>
    <p class="ready-n" aria-live="polite"></p></div>` : ""}
  ${P.doc ? fold(md(P.doc.title), P.doc.blocks.map(block).join("")) : ""}
</section>`;
  }
  main.innerHTML = html;
  // A shared link like /knowledge/#w6: the target did not exist when the browser first looked.
  if (location.hash.length > 1) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();

  // ---- the ready list: ticks stay in this browser only ----
  const ready = main.querySelector(".ready");
  if (ready) {
    const KEY = "frontline-ready-v1", boxes = [...ready.querySelectorAll("input")], out = ready.querySelector(".ready-n");
    let saved = [];
    try { saved = JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { saved = []; }
    const count = () => { const n = boxes.filter((b) => b.checked).length; out.textContent = `${n} מתוך ${boxes.length} מוכנים`; };
    boxes.forEach((b) => { b.checked = Array.isArray(saved) && saved.includes(b.dataset.k); });
    ready.addEventListener("change", () => {
      count();
      try { localStorage.setItem(KEY, JSON.stringify(boxes.filter((b) => b.checked).map((b) => b.dataset.k))); } catch { /* not stored */ }
    });
    count();
  }

  // ---- the navigator: one chip per week, then the two sections ----
  const row = nav.querySelector(".chips");
  // The circle's colour is the kind of meeting, read from the data: "סוג מפגש" (בשטח / קמפוס), or upcoming.
  const KIND = { field: "שטח", campus: "קמפוס", upcoming: "עוד לפנינו" };
  const kindOf = (w) => {
    if (w.status === "upcoming") return "upcoming";
    const t = ((w.fields || []).find(([k]) => k === "סוג מפגש") || [])[1] || "";
    return t.startsWith("קמפוס") ? "campus" : t.startsWith("בשטח") ? "field" : "";
  };
  const chips = weeks.map((w) => {
    const k = kindOf(w);
    return `<a class="chip${k ? " is-" + k : ""}" href="#w${w.n}" aria-label="שבוע ${w.n}${k ? ", " + KIND[k] : ""}">${w.n}</a>`;
  });
  if (K.ideas) chips.push(`<a class="chip is-sec" href="#ideas">בנק רעיונות</a>`);
  if (P) chips.push(`<a class="chip is-sec" href="#prep">הכנה לערב הסיום</a>`);
  row.innerHTML = chips.join("");

  // Mark the chip of the section that crosses the upper middle of the screen, and keep it in view in the row.
  const links = new Map([...row.querySelectorAll("a")].map((a) => [a.getAttribute("href").slice(1), a]));
  let current = null;
  const setCurrent = (a) => {
    if (a === current) return;
    current?.removeAttribute("aria-current");
    current = a || null;
    if (!a) { row.scrollTo({ left: 0, behavior: "smooth" }); return; }
    a.setAttribute("aria-current", "true");
    const r = a.getBoundingClientRect(), n = row.getBoundingClientRect();
    if (r.left < n.left + 24 || r.right > n.right - 24) {
      // scrollBy, not scrollIntoView: scrollIntoView would cancel a smooth page scroll in progress.
      row.scrollBy({ left: r.left + r.width / 2 - (n.left + n.width / 2), behavior: "smooth" });
    }
  };
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) setCurrent(e.target.id === "top" ? null : links.get(e.target.id));
    }, { rootMargin: "-35% 0px -60% 0px" });
    links.forEach((_, id) => { const el = document.getElementById(id); if (el) io.observe(el); });
    const top = document.getElementById("top"); if (top) io.observe(top);
  }
  // ---- "we are here": the latest stop dated today or earlier, by the visitor's Israel date; runs again at midnight ----
  const track = document.querySelector(".track");
  if (track) {
    const stops = [...track.children];
    const mark = () => {
      const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jerusalem" }).format(new Date());
      const last = stops.length - 1;
      const over = today > stops[last].dataset.d;
      let cur = 0;
      stops.forEach((li, i) => { if (li.dataset.d <= today) cur = i; });
      stops.forEach((li, i) => {
        const done = over || i < cur, now = !over && i === cur;
        li.classList.toggle("is-done", done);
        li.classList.toggle("is-now", now);
        li.querySelector(".t-here").textContent = now ? "אנחנו כאן" : over && i === last ? "התקיים" : "";
        if (now) li.setAttribute("aria-current", "step"); else li.removeAttribute("aria-current");
      });
      const li = stops[over ? last : cur];
      if (track.scrollWidth > track.clientWidth) {
        // scrollBy on the strip only, so the page itself never moves.
        const r = li.getBoundingClientRect(), n = track.getBoundingClientRect();
        track.scrollBy({ left: r.left + r.width / 2 - (n.left + n.width / 2) });
      }
    };
    mark();
    setInterval(() => { if (document.visibilityState === "visible") mark(); }, 3600000);
  }
})();
