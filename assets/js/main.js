(function () {
  "use strict";

  var ME = "Quang-Binh Nguyen";
  var TEASER_DIR = "assets/img/teasers/";
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }

  /* ---------- News ---------- */
  function renderNews() {
    var list = document.getElementById("news-list");
    if (!list || !window.NEWS) return;
    list.innerHTML = window.NEWS.map(function (n) {
      return '<li><time class="news-date">' + esc(n.date) + "</time>" + n.html + "</li>";
    }).join("");

  }

  /* ---------- News archive page (news.html): year groups + #tag filter ---------- */
  var MONTHS = { Jan: "01", Feb: "02", Mar: "03", Apr: "04", May: "05", Jun: "06", Jul: "07", Aug: "08", Sep: "09", Oct: "10", Nov: "11", Dec: "12" };
  function renderArchive() {
    var box = document.getElementById("news-archive");
    var bar = document.getElementById("news-filters");
    if (!box || !bar || !window.NEWS) return;

    var counts = {};
    window.NEWS.forEach(function (n) { (n.tags || []).forEach(function (t) { counts[t] = (counts[t] || 0) + 1; }); });
    var tags = Object.keys(counts).sort(function (a, b) { return counts[b] - counts[a] || a.localeCompare(b); });

    function current() {
      var f = new URLSearchParams(location.search).get("filter");
      return f && counts[f] ? f : "all";
    }

    function draw() {
      var f = current();
      bar.innerHTML = ["all"].concat(tags).map(function (t) {
        var n = t === "all" ? window.NEWS.length : counts[t];
        return '<button type="button" class="filter-chip' + (t === f ? " active" : "") + '" data-tag="' + t + '" aria-pressed="' + (t === f) + '">' +
          (t === "all" ? "all" : "#" + t) + " <span>" + n + "</span></button>";
      }).join("");

      var items = window.NEWS.filter(function (n) { return f === "all" || (n.tags || []).indexOf(f) !== -1; });
      var html = "", year = "";
      items.forEach(function (n) {
        var parts = n.date.split(" "), y = parts[1], m = MONTHS[parts[0]] || "";
        if (y !== year) { html += (year ? "</ul>" : "") + '<h2 class="archive-year">' + y + '</h2><ul class="archive-list">'; year = y; }
        html += '<li><time class="archive-date">' + m + "/" + y.slice(2) + '</time><div class="archive-text">' + n.html +
          '<div class="archive-tags">' + (n.tags || []).map(function (t) {
            return '<button type="button" class="hashtag" data-tag="' + t + '">#' + t + "</button>";
          }).join("") + "</div></div></li>";
      });
      box.innerHTML = html + (year ? "</ul>" : "");
    }

    function setFilter(t) {
      var url = new URL(location.href);
      if (t === "all") url.searchParams.delete("filter"); else url.searchParams.set("filter", t);
      history.replaceState(null, "", url);
      draw();
    }
    document.addEventListener("click", function (e) {
      var el = e.target.closest && e.target.closest("[data-tag]");
      if (el && (bar.contains(el) || box.contains(el))) setFilter(el.getAttribute("data-tag"));
    });
    draw();
  }

  /* ---------- Status note (homepage, only during its date window) ---------- */
  function renderStatus() {
    var el = document.getElementById("status-note");
    var st = window.STATUS;
    if (!el || !st || !st.show) return;
    var d = new Date(), today = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    if ((st.from && today < st.from) || (st.until && today > st.until)) return;
    var key = "status-dismissed:" + st.id;
    // a shared link to #find-me always shows the note, opened, even if dismissed before
    var linked = location.hash === "#find-me";
    try { if (!linked && localStorage.getItem(key)) return; } catch (e) {}
    var m = st.more;
    el.innerHTML =
      '<div class="status-row">' +
        '<span class="status-label">' + esc(st.label || "Now") + "</span>" +
        (st.emoji ? '<span class="status-emoji" aria-hidden="true">' + st.emoji + "</span>" : "") +
        '<span class="status-text">' + st.html +
          (m ? ' <button type="button" class="status-toggle" aria-expanded="false" aria-controls="status-more">' + esc(m.toggle || "Where to find me") + ' <span aria-hidden="true">▾</span></button>' : "") +
        "</span>" +
        '<button type="button" class="status-close" aria-label="Dismiss">×</button>' +
      "</div>" +
      (m ? '<div class="status-more" id="status-more" hidden>' +
        '<dl class="status-rows">' + (m.rows || []).map(function (r) {
          return "<dt>" + esc(r.k) + "</dt><dd>" + r.html + "</dd>";
        }).join("") +
        "</dl>" +
        '<div class="status-cta">' +
          '<div class="status-cta-line"><span class="status-cta-label">In Sydney too?</span>' +
            '<a class="btn status-hi" href="#contact">Say hi 👋</a></div>' +
          '<div class="status-cta-line">' +
            (m.note ? '<button type="button" class="btn status-note-btn" aria-expanded="false" aria-controls="status-form">' +
              '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 17.25V20h2.75L17.8 8.94l-2.75-2.75L4 17.25Zm15.7-10.2a1 1 0 0 0 0-1.41l-1.34-1.34a1 1 0 0 0-1.41 0l-1.13 1.13 2.75 2.75 1.13-1.13Z"/></svg>' +
              'Leave a note</button>' : "") +
            (m.also && m.also.length ? '<span class="status-also">or message me on ' + m.also.map(function (a) {
              return '<a href="' + esc(a.url) + '" target="_blank" rel="noopener">' + esc(a.label) + "</a>";
            }).join(" or ") + "</span>" : "") +
          "</div>" +
        "</div>" +
        (m.note ? '<form class="status-form" id="status-form" hidden novalidate>' +
          '<div class="sf-grid">' +
            '<label>Name<input name="name" required autocomplete="name"></label>' +
            '<label>Affiliation<input name="affiliation" autocomplete="organization"></label>' +
            '<label class="sf-wide">How to reach you<input name="contact" required placeholder="Email, or an X / LinkedIn handle"></label>' +
            '<label class="sf-wide">Where &amp; when I can find you<input name="where_when" placeholder="e.g. Poster #2210, Wed 11am, or free Thu afternoon"></label>' +
            '<label class="sf-wide">What you\'d like to chat about <span>(optional)</span><textarea name="topic" rows="2"></textarea></label>' +
          "</div>" +
          '<input type="text" name="_gotcha" class="sf-trap" tabindex="-1" autocomplete="off" aria-hidden="true">' +
          '<div class="sf-actions"><button class="btn" type="submit">Send to Binh</button><span class="sf-note">Only Binh sees this.</span></div>' +
          '<p class="sf-status" role="status"></p>' +
        "</form>" : "") +
        "</div>" : "");
    el.hidden = false;
    el.querySelector(".status-close").addEventListener("click", function () {
      el.hidden = true;
      try { localStorage.setItem(key, "1"); } catch (e) {}
    });
    if (!m) return;
    var tg = el.querySelector(".status-toggle"), panel = el.querySelector(".status-more");
    tg.addEventListener("click", function () {
      var open = panel.hidden;
      panel.hidden = !open;
      tg.setAttribute("aria-expanded", String(open));
    });
    if (linked) {
      panel.hidden = false;
      tg.setAttribute("aria-expanded", "true");
      el.classList.add("linked");
      requestAnimationFrame(function () { el.scrollIntoView({ block: "start" }); });
    }
    var form = el.querySelector(".status-form"), noteBtn = el.querySelector(".status-note-btn");
    if (form && noteBtn) {
      noteBtn.addEventListener("click", function () {
        var open = form.hidden;
        form.hidden = !open;
        noteBtn.setAttribute("aria-expanded", String(open));
        if (open) form.querySelector("input").focus();
      });
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var msg = form.querySelector(".sf-status"), btn = form.querySelector('button[type="submit"]');
        if (!form.name.value.trim() || !form.contact.value.trim()) {
          msg.textContent = "Please add your name and how to reach you.";
          return;
        }
        var data = new FormData(form);
        data.append("_subject", m.note.subject || "Note from your website");
        btn.disabled = true; msg.textContent = "Sending…";
        fetch(m.note.endpoint, { method: "POST", body: data, headers: { Accept: "application/json" } })
          .then(function (r) {
            if (!r.ok) throw new Error();
            form.innerHTML = '<p class="sf-done">Thanks! I\'ll find you 👋</p>';
          })
          .catch(function () {
            btn.disabled = false;
            msg.textContent = "Couldn't send. Please try again, or use Say hi.";
          });
      });
    }
    // mail draft: the address is rebuilt from the reversed data attributes only when clicked
    el.querySelector(".status-hi").addEventListener("click", function (e) {
      var src = document.getElementById("email-text");
      if (!src || !m.hi) return;
      e.preventDefault();
      var rev = function (x) { return x.split("").reverse().join(""); };
      var addr = rev(src.getAttribute("data-u")) + "@" + rev(src.getAttribute("data-d"));
      location.href = "mailto:" + addr + "?subject=" + encodeURIComponent(m.hi.subject) + "&body=" + encodeURIComponent(m.hi.body);
    });
  }

  /* ---------- Publications ---------- */
  function authorsHTML(authors) {
    return authors.map(function (a) {
      var name = a.replace(/\*$/, "");
      var star = a.slice(-1) === "*" ? "*" : "";
      var html = esc(name) + star;
      return name === ME ? '<span class="me">' + html + "</span>" : html;
    }).join(", ");
  }

  var AC_FACES = ["front", "back", "left", "right", "top", "bottom"];
  function artcrafterHTML() {
    var box = function (cls) {
      return '<div class="ac-box ' + cls + '">' + AC_FACES.map(function (f) { return '<i class="f-' + f + '"></i>'; }).join("") + "</div>";
    };
    return (
      '<div class="teaser ac" role="img" aria-label="ArtCrafter: from two input images of a fridge (rest and open), it generates an articulated 3D fridge whose two doors swing open on their hinges">' +
        '<div class="ac-inputs">' +
          '<figure class="ac-in rest"><img src="' + TEASER_DIR + 'artcrafter_rest.jpg" alt=""><figcaption>Rest</figcaption></figure>' +
          '<figure class="ac-in open"><img src="' + TEASER_DIR + 'artcrafter_open.jpg" alt=""><figcaption>Open</figcaption></figure>' +
        "</div>" +
        '<div class="ac-arrow" aria-hidden="true"><span>→</span></div>' +
        '<div class="ac-stage" aria-hidden="true"><div class="ac-spin"><div class="ac-fridge">' +
          box("ac-body") +
          '<div class="ac-hinge left">' + box("ac-door left") + "</div>" +
          '<div class="ac-hinge right">' + box("ac-door right") + '<b class="ac-handle"></b></div>' +
        "</div></div><span class=\"ac-shadow\"></span></div>" +
      "</div>"
    );
  }

  function teaserHTML(p) {
    if (p.teaser && p.teaser.kind === "artcrafter") return artcrafterHTML();
    if (p.teaser && p.teaser.img) {
      return '<div class="teaser still"><img src="' + TEASER_DIR + esc(p.teaser.img) + '" alt="' + esc(p.teaser.alt || p.short) + '" loading="lazy"></div>';
    }
    if (!p.teaser) {
      return '<div class="teaser placeholder" aria-hidden="true"><span>' + esc(p.short) + "</span></div>";
    }
    var base = TEASER_DIR + p.teaser;
    return '<div class="teaser"><video muted loop playsinline preload="metadata" poster="' + base + '.jpg"' +
      ' aria-label="' + esc(p.short) + ' demo"><source src="' + base + '.mp4" type="video/mp4"></video></div>';
  }

  function pubHTML(p, full) {
    var links = p.links.map(function (l) {
      if (l.soon) return '<span class="soon" title="Coming soon">' + esc(l.label) + " <small>coming</small></span>";
      return '<a href="' + esc(l.url) + '" target="_blank" rel="noopener">' + esc(l.label) + "</a>";
    }).join("");
    return (
      '<article class="pub reveal' + (full ? " full" : "") + '" id="' + (full ? "" : "pub-") + esc(p.id) + '">' +
        teaserHTML(p) +
        "<div>" +
          '<h3 class="pub-title">' + esc(p.title) + "</h3>" +
          '<p class="pub-authors">' + authorsHTML(p.authors) + "</p>" +
          (full && p.venueFull !== p.venue ? '<p class="venue-full">' + esc(p.venueFull) + "</p>" : "") +
          '<div class="pub-meta">' +
            '<span class="venue' + (p.status === "review" ? " review" : "") + '">' + esc(p.venue) + "</span>" +
            (links ? '<span class="pub-links">' + links + "</span>" : "") +
          "</div>" +
          '<details class="tldr"' + (full ? " open" : "") + "><summary>TL;DR</summary><p>" + esc(p.tldr) + "</p></details>" +
        "</div>" +
      "</article>"
    );
  }

  function renderPubs() {
    var box = document.getElementById("pubs");
    if (!box || !window.PUBS) return;
    var full = box.getAttribute("data-mode") === "full";
    box.innerHTML = window.PUBS.map(function (p) { return pubHTML(p, full); }).join("");
  }

  /* ---------- Teaser videos: play only while visible ---------- */
  function wireVideos() {
    var videos = document.querySelectorAll(".teaser video");
    if (!videos.length) return;
    if (reduceMotion || !("IntersectionObserver" in window)) {
      videos.forEach(function (v) {
        v.parentElement.addEventListener("mouseenter", function () { v.play().catch(function () {}); });
        v.parentElement.addEventListener("mouseleave", function () { v.pause(); });
      });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) e.target.play().catch(function () {});
        else e.target.pause();
      });
    }, { threshold: 0.25 });
    videos.forEach(function (v) { io.observe(v); });
  }

  /* ---------- Reveal on scroll ---------- */
  function wireReveal() {
    var items = document.querySelectorAll(".reveal");
    if (reduceMotion || !("IntersectionObserver" in window)) {
      items.forEach(function (el) { el.classList.add("in"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -40px 0px" });
    items.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Top bar shadow once scrolled ---------- */
  function wireTopbar() {
    var bar = document.querySelector(".topbar");
    if (!bar) return;
    var onScroll = function () { bar.classList.toggle("scrolled", window.scrollY > 8); };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* Open the TL;DR of a publication reached via #anchor */
  function openTarget() {
    var id = location.hash.slice(1);
    if (!id) return;
    var el = document.getElementById(id);
    if (!el) return;
    var d = el.querySelector("details");
    if (d) d.open = true;
    el.classList.add("in");
    el.scrollIntoView();
  }

  document.documentElement.classList.add("js");
  renderStatus();
  renderNews();
  renderArchive();
  renderPubs();
  wireVideos();
  wireReveal();
  wireTopbar();
  openTarget();
  window.addEventListener("hashchange", openTarget);

  /* ---------- Email: stored reversed in data attributes so crawlers
     reading the HTML never see a plain address; assembled here ---------- */
  var emailEl = document.getElementById("email-text");
  var email = "";
  if (emailEl) {
    var rev = function (x) { return x.split("").reverse().join(""); };
    email = rev(emailEl.getAttribute("data-u")) + "@" + rev(emailEl.getAttribute("data-d"));
    emailEl.textContent = email;
    document.querySelectorAll(".js-email").forEach(function (a) {
      a.addEventListener("click", function (e) { e.preventDefault(); location.href = "mailto:" + email; });
    });
  }

  /* ---------- Get in touch: copy email + local time ---------- */
  var copyBtn = document.getElementById("copy-email");
  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      var done = function () {
        copyBtn.textContent = "Copied ✓";
        setTimeout(function () { copyBtn.textContent = "Copy"; }, 1600);
      };
      if (navigator.clipboard) navigator.clipboard.writeText(email).then(done, function () {});
    });
  }
  var timeEl = document.getElementById("local-time");
  if (timeEl && window.Intl) {
    var fmt = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Ho_Chi_Minh" });
    var showTime = function () { timeEl.textContent = " · " + fmt.format(new Date()) + " local time"; };
    showTime();
    setInterval(showTime, 30000);
  }

  var y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();
})();
