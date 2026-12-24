/* =========================================================
   박물관 — Archive Index 스킨 스크립트
   (티스토리 업로드 시 images/script.js 로 올라갑니다)
   ========================================================= */
(function () {
  "use strict";
  var body = document.body;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var pad = function (n, l) { return String(n).padStart(l || 2, "0"); };
  var esc = function (s) { var d = document.createElement("div"); d.textContent = s == null ? "" : s; return d.innerHTML; };
  var escAttr = function (s) { return esc(s).replace(/"/g, "&quot;"); };

  /* 카테고리 지정값 → 주소
     - 주소를 그대로 넣은 경우: /category/... 또는 https://... 그대로 사용 (경로만 사용)
     - 이름으로 넣은 경우: "📚 감상문/게임" → /category/📚 감상문/게임                    */
  function catUrl(v) {
    v = (v || "").trim();
    if (!v) return "";
    if (/^https?:\/\//i.test(v)) { try { var u = new URL(v); return u.origin === location.origin ? u.pathname + u.search : ""; } catch (e) { return ""; } }
    if (v[0] === "/" || v.indexOf("./") === 0) return v;
    return "/category/" + v.split("/").map(function (s) { return encodeURIComponent(s.trim()); }).join("/");
  }

  /* ---------- 화이트/블랙 모드 전환 (선택은 이 브라우저에 기억) ---------- */
  var root = document.documentElement;
  function applyHljs() {
    var light = root.getAttribute("data-theme") === "light";
    var d = document.getElementById("hljsDark"), l = document.getElementById("hljsLight");
    if (d) d.disabled = light;
    if (l) l.disabled = !light;
  }
  applyHljs();
  var themeBtn = $("#themeBtn");
  if (themeBtn) themeBtn.addEventListener("click", function () {
    var next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
    root.setAttribute("data-theme", next);
    try { localStorage.setItem("museum-theme", next); } catch (e) {}
    applyHljs();
  });

  /* ---------- 모바일 메뉴 열기 ---------- */
  var side = $("#side"), menuBtn = $("#menuBtn");
  if (menuBtn) menuBtn.addEventListener("click", function () {
    var open = side.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", open);
    menuBtn.setAttribute("aria-label", open ? "메뉴 닫기" : "메뉴 열기");
  });

  /* ---------- 사이드바 접기/펴기 (넓은 화면, 이 브라우저에 기억) ---------- */
  var foldBtn = $("#foldBtn");
  var syncFold = function () {
    var closed = root.getAttribute("data-sidebar") === "closed";
    foldBtn.setAttribute("aria-expanded", !closed);
    foldBtn.setAttribute("aria-label", closed ? "사이드바 펴기" : "사이드바 접기");
    foldBtn.title = closed ? "사이드바 펴기" : "사이드바 접기";
  };
  if (foldBtn) {
    syncFold();
    foldBtn.addEventListener("click", function () {
      var closed = root.getAttribute("data-sidebar") !== "closed";
      if (closed) root.setAttribute("data-sidebar", "closed"); else root.removeAttribute("data-sidebar");
      try { localStorage.setItem("museum-sidebar", closed ? "closed" : "open"); } catch (e) {}
      syncFold();
    });
  }

  /* ---------- 글쓰기 · 관리 바로가기: 블로그 주인으로 로그인했을 때만 ----------
     티스토리가 넣어 주는 T.config.ROLE 값 (방문자는 "guest")              */
  var role = window.T && window.T.config && window.T.config.ROLE;
  if (role === "owner" || role === "editor") {
    $$(".owner-only").forEach(function (a) { a.hidden = false; });
  }

  /* ---------- 태그 페이지: 개수 / 찾기 / 정렬 ---------- */
  var cloud = $("#cloud");
  if (cloud) {
    var tags = $$("a", cloud);
    var original = tags.slice();
    var weight = function (a) { var m = a.className.match(/cloud(\d)/); return m ? +m[1] : 9; };
    var nameOf = function (a) { return ($("span", a) || a).textContent.trim(); };
    if ($("#tagCount")) $("#tagCount").textContent = tags.length;
    /* 많이 쓴 순: 티스토리 순서를 유지하되 무게(cloud1 → cloud5) 순으로 묶기 */
    var orders = {
      pop: original.slice().sort(function (a, b) { return weight(a) - weight(b) || original.indexOf(a) - original.indexOf(b); }),
      abc: original.slice().sort(function (a, b) { return nameOf(a).localeCompare(nameOf(b), "ko"); })
    };
    var applySort = function (key) { orders[key].forEach(function (a) { cloud.appendChild(a); }); };
    applySort("pop");
    $$(".tag-sort button").forEach(function (b) {
      b.addEventListener("click", function () {
        $$(".tag-sort button").forEach(function (x) { x.classList.toggle("on", x === b); });
        applySort(b.getAttribute("data-sort"));
      });
    });
    var filter = $("#tagFilter");
    if (filter) filter.addEventListener("input", function () {
      var q = filter.value.trim().toLowerCase().replace(/^#/, "");
      var shown = 0;
      tags.forEach(function (a) { var hit = !q || nameOf(a).toLowerCase().indexOf(q) !== -1; a.classList.toggle("is-hidden", !hit); if (hit) shown++; });
      $("#tagEmpty").hidden = shown > 0;
    });
  }

  /* ---------- 카테고리 줄 정리 ----------
     이름(텍스트) → <span class="cat-name"> 로 감싸 긴 이름은 한 줄 … 처리 (전체 이름은 마우스를 올리면 보임)
     새 글 N 이미지 → 이름 바로 뒤 NEW 라벨                                                   */
  $$(".idx a").forEach(function (a) {
    var texts = Array.prototype.filter.call(a.childNodes, function (n) { return n.nodeType === 3 && n.textContent.trim(); });
    if (!texts.length) return;
    var name = document.createElement("span");
    name.className = "cat-name";
    name.textContent = texts.map(function (n) { return n.textContent; }).join("").trim();
    a.insertBefore(name, texts[0]);
    texts.forEach(function (n) { n.remove(); });
    a.title = name.textContent;
    var img = $('img[src*="new_ico"]', a);
    if (img) {
      var badge = document.createElement("i");
      badge.className = "cat-new"; badge.textContent = "NEW";
      a.insertBefore(badge, name.nextSibling);
      img.remove();
      a.title += " · 새 글";
    }
  });

  /* ---------- 카테고리 접기/펼치기 ---------- */
  var path = decodeURIComponent(location.pathname);
  $$(".idx .category_list > li").forEach(function (li) {
    var sub = $(".sub_category_list", li), a = li.firstElementChild;
    if (!sub || !a) return;
    var btn = document.createElement("button");
    btn.type = "button"; btn.className = "cat-toggle"; btn.setAttribute("aria-label", "하위 카테고리 열기");
    a.appendChild(btn);
    var here = $$("a", li).some(function (x) {
      var h = decodeURIComponent(x.getAttribute("href") || "");
      return h && h !== "/category" && (path === h || path.indexOf(h + "/") === 0);
    });
    var sync = function () { btn.textContent = li.classList.contains("open") ? "−" : "+"; };
    if (here) li.classList.add("open");
    sync();
    btn.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); li.classList.toggle("open"); sync(); });
  });
  $$(".idx a").forEach(function (a) {
    var h = decodeURIComponent(a.getAttribute("href") || "");
    if (h && h !== "/category" && path === h) a.classList.add("on");
  });

  /* ---------- UPTIME / D-Day 카운터 (옵션: 날짜 자유 입력) ----------
     2020-12-18, 2020.12.18, 2020/12/18, 20201218, 2020년 12월 18일 모두 인식
     지난 날짜 → 지난 일수, 앞으로의 날짜 → D-남은 일수                      */
  var up = $("#uptime");
  var raw = (body.getAttribute("data-uptime") || "").trim();
  var dm = raw.match(/(\d{4})\D*?(\d{1,2})\D*?(\d{1,2})/);
  if (up && dm) {
    var target = new Date(+dm[1], +dm[2] - 1, +dm[3]);
    var today = new Date(); today.setHours(0, 0, 0, 0);
    var diff = Math.round((today - target) / 86400000);
    var label = dm[1] + "." + pad(dm[2]) + "." + pad(dm[3]);
    if (diff >= 0) { up.textContent = diff.toLocaleString(); $("#uptimeSince").textContent = "DAYS SINCE " + label; }
    else { up.textContent = "D-" + (-diff).toLocaleString(); $("#uptimeSince").textContent = "DAYS UNTIL " + label; }
  } else if (up) {
    $("#uptimeBox").hidden = true;
  }

  /* ---------- 홈 커버 아이템 채우기 (대문 제목 / 현황판 / 카테고리 타일) ---------- */
  var num = function (el) { var m = el && el.textContent.match(/\d[\d,]*/); return m ? m[0] : null; };
  var tops = $$(".idx .category_list > li");
  /* 제목을 비운 커버는 제목 줄 숨김 */
  $$(".covers .cover-title").forEach(function (h) { if (!h.textContent.replace(">", "").trim()) h.classList.add("is-empty"); });
  /* 대문 제목: 여러 단어면 첫 단어는 테두리 글씨, 끝에 포인트 점 */
  $$(".big-title").forEach(function (h) {
    var t = h.textContent.trim() || "THE MUSEUM";
    var words = t.split(/\s+/);
    h.textContent = "";
    if (words.length > 1) { var o = document.createElement("span"); o.textContent = words.shift(); h.append(o, " "); }
    h.append(words.join(" "));
    var dot = document.createElement("b"); dot.textContent = "."; h.append(dot);
  });
  /* 현황판 */
  $$(".stats").forEach(function (st) {
    var set = function (sel, v) { var el = $(sel, st); if (el) el.textContent = v; };
    set(".st-entries", num($(".idx .tt_category > li > a .c_cnt")) || "—");
    set(".st-folders", tops.length || "—");
    set(".st-uptime", up && !$("#uptimeBox").hidden ? up.textContent : "—");
    var ul = $("#uptimeBox .side-label");
    if (ul && ul.textContent.trim()) set(".st-up-label", ul.textContent.trim());
  });
  /* 카테고리 타일: 사이드바 카테고리(1단)에서 자동 생성 */
  var textOf = function (a) { var n = $(".cat-name", a); return n ? n.textContent.trim() : Array.prototype.filter.call(a.childNodes, function (x) { return x.nodeType === 3; }).map(function (x) { return x.textContent; }).join("").trim(); };
  $$(".covers .tiles").forEach(function (box) {
    if (!tops.length) { box.closest(".cover").hidden = true; return; }
    tops.forEach(function (li) {
      var a = li.firstElementChild;
      var name = textOf(a);
      var m = name.match(/^(\p{Extended_Pictographic}️?)\s*(.*)$/u);
      var subs = $$(".sub_category_list > li > a", li).map(textOf);
      var t = document.createElement("a");
      t.className = "tile"; t.href = a.getAttribute("href");
      var ic = document.createElement("span"); ic.className = "ic"; ic.textContent = m ? m[1] : "▤";
      var b = document.createElement("b"); b.textContent = m ? m[2] : name;
      var c = document.createElement("span"); c.className = "cnt"; c.textContent = num($(".c_cnt", a)) || "";
      var sb = document.createElement("span"); sb.className = "subs"; sb.textContent = subs.slice(0, 4).join(" · ");
      t.append(ic, b, c, sb);
      box.appendChild(t);
    });
  });

  /* ---------- NOW PLAYING: 노래 카테고리 최신 글 불러오기 ---------- */
  var songsUrl = catUrl(body.getAttribute("data-songs"));
  var np = $("#np");
  if (np && songsUrl && window.fetch && window.DOMParser) {
    fetch(songsUrl, { credentials: "same-origin" })
      .then(function (r) { if (!r.ok) throw r.status; return r.text(); })
      .then(function (html) {
        var doc = new DOMParser().parseFromString(html, "text/html");
        var rows = $$(".row", doc).filter(function (r) { return !r.classList.contains("notice-row"); }).slice(0, 5);
        if (!rows.length) return;
        $("#npList").innerHTML = rows.map(function (r) {
          var t = ($(".row-title", r) || r).textContent.trim();
          var m = t.match(/^(.*?)\s*\((.+)\)\s*$/);
          var a = document.createElement("a");
          a.href = r.getAttribute("href");
          var s = document.createElement("span");
          s.textContent = m ? m[1] : t;
          if (m) { var sm = document.createElement("small"); sm.textContent = m[2]; s.appendChild(sm); }
          a.appendChild(s);
          return a.outerHTML;
        }).join("");
        np.hidden = false;
      })
      .catch(function () { /* 불러오지 못하면 영역을 숨긴 채로 둠 */ });
  }

  /* ---------- 경로 표시 ---------- */
  var crumb = $("#crumb");
  if (crumb) {
    var where = "all";
    if (body.id === "tt-body-page") { var c = $(".post-head .k a"); where = c ? c.textContent.trim() : "entry"; }
    else if (body.id === "tt-body-category" || body.id === "tt-body-search" || body.id === "tt-body-tag") { var lt = $("#listTitle"); where = (body.id === "tt-body-search" ? "search?" : body.id === "tt-body-tag" ? "tag/" : "") + (lt ? lt.textContent.trim() : ""); }
    else if (body.id === "tt-body-guestbook") where = "guestbook";
    else if (location.pathname.indexOf("/tag") === 0) where = "tags";
    var b = document.createElement("b"); b.textContent = where;
    crumb.textContent = "~/museum/"; crumb.appendChild(b);
  }

  /* ---------- 본문: 문단 모드 / 읽는 시간 / 목차 / 코드 하이라이트 ---------- */
  $$("#article-view .entry").forEach(function (entry) {
    /* 빈 문단(&nbsp;) 표시 + 모드 결정
       line : 문단 사이 6px (Shift+Enter 도 같음), 빈 줄 = 글자 한 줄 높이
       para : 일반 문단 글 → p 아래 20px, 빈 줄은 숨김
       auto : line 과 같음                                          */
    
    $$("p", entry).forEach(function (p) {
      var empty = !p.textContent.replace(/ /g, " ").trim() && !p.querySelector("img,iframe,video,figure,input");
      if (empty) p.classList.add("ke-blank");
    });
    var mode = (body.getAttribute("data-para") || "auto").trim();
    if (mode !== "para") mode = "line";   /* 자동: 문단 사이는 조금 띄우고, 빈 줄은 더 넓게 */
    entry.classList.add("mode-" + mode);

    /* 문단 앞뒤에 Shift+Enter 로 만든 빈 줄이 이미 있으면 그 줄만 남기고 문단 간격은 더하지 않음 */
    function edgeBr(node, back) {
      var walk = document.createTreeWalker(node, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT), list = [], n, c = 0;
      while ((n = walk.nextNode())) list.push(n);
      if (back) list.reverse();
      for (var i = 0; i < list.length; i++) {
        n = list[i];
        if (n.nodeName === "BR") c++;
        else if (n.nodeType === 3 ? n.textContent.trim() : /^(IMG|IFRAME|VIDEO|INPUT)$/.test(n.nodeName)) break;
      }
      return c;
    }
    $$("p:not(.ke-blank) + p:not(.ke-blank)", entry).forEach(function (p) {
      if (edgeBr(p.previousElementSibling, true) > 1 || edgeBr(p, false) > 0) p.classList.add("ke-spaced");
    });

    /* Shift+Enter 한 번은 Enter 와 같은 간격으로 (두 번 이상은 빈 줄 그대로) */
    $$("p:not(.ke-blank)", entry).forEach(function (p) {
      var walk = document.createTreeWalker(p, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
      var n, run = [], started = false, single = [];
      while ((n = walk.nextNode())) {
        if (n.nodeName === "BR") run.push(n);
        else if (n.nodeType === 3 ? n.textContent.trim() : /^(IMG|IFRAME|VIDEO|INPUT)$/.test(n.nodeName)) {
          if (started && run.length === 1) single.push(run[0]);
          run = []; started = true;
        }
      }
      single.forEach(function (br) {
        var s = document.createElement("span");
        s.className = "ke-pbreak";
        br.parentNode.insertBefore(s, br);
        br.classList.add("ke-trim");
      });
    });

    /* 미디어 위아래 간격 맞추기: 바로 옆의 빈 문단과, 옆 문단 끝/앞에 남은 줄바꿈을 숨김 */
    function trimBr(node, back) {
      var n = back ? node.lastChild : node.firstChild;
      while (n) {
        if (n.nodeName === "BR") n.classList.add("ke-trim");
        else if (n.nodeType === 1) {
          trimBr(n, back);
          if (n.textContent.trim() || n.querySelector("img,iframe,video")) return;
        }
        else if (n.nodeType === 3 && n.textContent.trim()) return;
        n = back ? n.previousSibling : n.nextSibling;
      }
    }
    function tidy(media, back) {
      var n = media;
      while ((n = back ? n.previousElementSibling : n.nextElementSibling)) {
        if (n.classList.contains("ke-blank")) n.classList.add("ke-trim");
        else if (n.tagName === "P" && !n.classList.contains("ke-media")) { trimBr(n, back); return; }
        else if (n.tagName !== "SCRIPT" && n.tagName !== "STYLE") return;
      }
    }
    $$("p", entry).forEach(function (p) {
      if (!p.textContent.trim() && p.querySelector("img,iframe,video")) p.classList.add("ke-media");
    });
    $$("figure, p.ke-media", entry).forEach(function (m) { tidy(m, true); tidy(m, false); });

    /* 읽는 시간 (한글 약 500자/분) */
    var rm = $("#readMin");
    if (rm) rm.textContent = Math.max(1, Math.round(entry.textContent.replace(/\s+/g, "").length / 500));

    /* 코드 하이라이트 */
    if (window.hljs) $$("pre code", entry).forEach(function (el) { window.hljs.highlightElement(el); });
  });

  /* 각주 말풍선: 화면 밖으로 나가지 않게 위치 보정 (모양은 style.css) */
  var fnote = window.tistoryFootnote;
  if (fnote && fnote.show) {
    var fnShow = fnote.show;
    fnote.show = function (el, post, no) {
      var id = "tistoryFootnoteLayer_" + post + "_" + no, old = document.getElementById(id);
      if (old) old.remove();
      fnShow.call(fnote, el, post, no);
      var layer = document.getElementById(id);
      if (!layer) return;
      var r = el.getBoundingClientRect(), w = layer.offsetWidth, vw = document.documentElement.clientWidth;
      var x = Math.max(12, Math.min(r.left + r.width / 2 - w / 2, vw - w - 12));
      var above = r.top - layer.offsetHeight, bar = $(".side"), b = bar.getBoundingClientRect();
      var min = b.width > vw / 2 ? b.bottom : 0;   /* 좁은 화면의 상단 바 */
      layer.style.left = x + window.pageXOffset + "px";
      layer.style.top = (above < min ? r.bottom + 10 : above) + window.pageYOffset + "px";
    };
    fnote.hide = function (post, no) {
      var layer = document.getElementById("tistoryFootnoteLayer_" + post + "_" + no);
      if (layer) layer.remove();
    };
  }

  /* 목차 + 읽은 정도 (넓은 화면에서만 보임). 소제목이 없어도 PROGRESS 는 표시 */
  var entry = $("#tt-body-page #article-view .entry"), toc = $("#toc");
  if (toc && !entry) toc.hidden = true;
  if (entry && toc) {
    var heads = $$("h2, h3, h4", entry).filter(function (h) { return h.textContent.trim(); });
    var links = [];
    if (heads.length) {
      $("#tocList").innerHTML = heads.map(function (h, i) {
        h.id = h.id || "sec-" + i;
        var a = document.createElement("a");
        a.href = "#" + h.id; a.textContent = h.textContent.trim();
        if (h.tagName !== "H2") a.className = "toc-sub";
        return "<li>" + a.outerHTML + "</li>";
      }).join("");
      $("#tocList").hidden = false;
      $(".toc-label", toc).hidden = false;
      links = $$("#tocList a");
      $("#tocList").addEventListener("click", function (e) {
        var a = e.target.closest("a"); if (!a) return; e.preventDefault();
        document.getElementById(a.getAttribute("href").slice(1)).scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
    var pct = $("#pct"), pbar = $("#pbar");
    var onScroll = function () {
      if (links.length) {
        var cur = -1;
        heads.forEach(function (h, i) { if (h.getBoundingClientRect().top < 140) cur = i; });
        links.forEach(function (a, i) { a.classList.toggle("on", i === cur); });
      }
      var max = document.documentElement.scrollHeight - innerHeight;
      var p = Math.round(max > 0 ? Math.min(1, scrollY / max) * 100 : 100);
      pct.textContent = p + "%";
      if (pbar) pbar.style.width = p + "%";
    };
    addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }
})();
