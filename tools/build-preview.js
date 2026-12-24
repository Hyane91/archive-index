/* =========================================================
   티스토리 스킨 로컬 미리보기 빌더
   - skin/skin.html 의 치환자(<s_*>, [##_*_##])를 예시 데이터로 채워
     preview/ 폴더에 페이지별 HTML 을 만듭니다.
   - 실제 티스토리 렌더링을 "흉내"내는 것이라 100% 같지는 않습니다.
     (댓글/카테고리/공감 버튼 등 티스토리가 만드는 HTML 은 비슷한 구조의 샘플)
   사용:  node tools/build-preview.js
   ========================================================= */
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const SKIN = path.join(ROOT, "skin");
const OUT = path.join(ROOT, "preview");

/* ---------- 샘플 데이터 ---------- */
const S = require("./sample-data.js");

/* ---------- index.xml 기본값 읽기 ---------- */
const xml = fs.readFileSync(path.join(SKIN, "index.xml"), "utf8");
const vars = {};
xml.replace(/<variable>([\s\S]*?)<\/variable>/g, (_, v) => {
  const name = (v.match(/<name>([\s\S]*?)<\/name>/) || [])[1].trim();
  let def = (v.match(/<default>([\s\S]*?)<\/default>/) || [, ""])[1];
  def = def.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/, "$1").trim();
  vars[name] = def;
});
/* 미리보기에서는 NOW PLAYING 을 로컬 페이지에서 가져오게 */
vars["songs-category"] = "./category-songs.html";
const baseVars = Object.assign({}, vars);

/* ---------- 미니 렌더러 ---------- */
function findClose(tpl, name, from) {
  const re = new RegExp("<s_" + name + "(?:\\s[^>]*)?>|</s_" + name + ">", "g");
  re.lastIndex = from;
  let depth = 1, m;
  while ((m = re.exec(tpl))) {
    depth += m[0][1] === "/" ? -1 : 1;
    if (depth === 0) return m.index;
  }
  throw new Error("닫는 태그 없음: s_" + name);
}
function lookup(ctx, key) {
  for (let c = ctx; c; c = c.__parent) if (Object.prototype.hasOwnProperty.call(c, key)) return c[key];
  return undefined;
}
function render(tpl, ctx) {
  let out = "", i = 0;
  const re = /<s_([a-z0-9_\-]+)(\s[^>]*)?>/gi;
  let m;
  while ((m = re.exec(tpl))) {
    const name = m[1], attrs = m[2] || "";
    const innerStart = m.index + m[0].length;
    const closeAt = findClose(tpl, name, innerStart);
    const inner = tpl.slice(innerStart, closeAt);
    out += tpl.slice(i, m.index);
    out += renderGroup(name, attrs, inner, ctx);
    i = closeAt + ("</s_" + name + ">").length;
    re.lastIndex = i;
  }
  out += tpl.slice(i);
  return out.replace(/\[##_([a-z0-9_\-]+)_##\]/gi, (_, k) => {
    if (k.startsWith("var_")) return vars[k.slice(4)] ?? "";
    const v = lookup(ctx, k);
    return v == null ? "" : String(v);
  });
}
function child(ctx, data) { return Object.assign(Object.create(null), data, { __parent: ctx }); }
function renderGroup(name, attrs, inner, ctx) {
  if (name.startsWith("if_var_")) { const v = vars[name.slice(7)]; return v && v !== "false" ? render(inner, ctx) : ""; }
  if (name.startsWith("not_var_")) { const v = vars[name.slice(8)]; return v && v !== "false" ? "" : render(inner, ctx); }
  if (name === "cover") {
    const want = (attrs.match(/name=["']([^"']+)/) || [])[1];
    return lookup(ctx, "__cover") === want ? render(inner, ctx) : "";
  }
  const g = lookup(ctx, "$" + name);
  if (g === true) return render(inner, ctx);
  if (Array.isArray(g)) return g.map((d) => render(inner, child(ctx, d))).join("");
  return "";
}

/* ---------- 티스토리가 만들어 주는 HTML 흉내 ---------- */
const enc = (s) => encodeURIComponent(s);
const catHref = (top, sub) => "/category/" + enc(top) + (sub ? "/" + enc(sub) : "");
const categoryList =
  '<ul class="tt_category"><li class=""><a href="./category.html" class="link_tit">📁 All <span class="c_cnt">(268)</span></a>' +
  '<ul class="category_list">' + S.categories.map((c) =>
    '<li class=""><a href="./category.html" class="link_item">' + c.name + ' <span class="c_cnt">(' + (c.subs.length * 4) + ')</span></a>' +
    '<ul class="sub_category_list">' + c.subs.map((s) => '<li class=""><a href="' + (s === "노래 리스트" ? "./category-songs.html" : "./category.html") + '" class="link_sub_item">' + s + ' <span class="c_cnt">(4)</span></a></li>').join("") + "</ul></li>").join("") +
  "</ul></li></ul>";

function commentGroup(withReply) {
  const item = (name, desc, date, reply) =>
    '<li class="tt-item-reply rp_general"><div class="tt-wrap-cmt"><div class="tt-box-thumb"><a href="#"><span class="tt-thumbnail" style="background-image:url(\'' + S.ph("", "#3f8f9a", "#16434b", 80, 80) + '\')"></span></a></div>' +
    '<div class="tt-box-content"><div class="tt-box-meta"><a href="#" class="tt-link-user">' + name + '</a></div><div class="tt-wrap-desc"><p class="tt_desc">' + desc + "</p></div>" +
    '<div class="tt-wrap-info"><span class="tt_date">' + date + '</span> <span class="tt-wrap-link-comment"><a href="#" class="tt-link-comment"><span class="tt_txt_g">답글</span></a></span></div></div></div>' +
    (reply ? '<ul class="tt-list-reply-comment">' + reply + "</ul>" : "") + "</li>";
  return '<div data-tistory-react-app="Comment"><div class="tt-comment-cont"><div class="tt-box-total"><span class="tt_txt_g">댓글</span> <span class="tt_num_g">2</span></div>' +
    '<div class="tt-area-reply"><ul class="tt-list-reply">' +
    item("방문자", "저도 이거 표지 보고 샀는데 공통 루트 진짜 길더라구요 ㅋㅋ", "2026. 10. 21. 14:22",
      withReply ? item("블로그 주인", "그쵸ㅠ 그래도 개별 루트 들어가면 재밌어요!", "2026. 10. 21. 18:05") : "") +
    "</ul></div>" +
    '<form style="margin:0"><div class="tt-area-write"><div class="tt-box-thumb"><span class="tt-thumbnail"></span></div><div class="tt_wrap_write">' +
    '<div class="tt-box-account"><input type="text" placeholder="이름"><input type="password" placeholder="비밀번호"></div>' +
    '<div class="tt-box-textarea"><div class="tt-inner-g"><div contenteditable="true" placeholder="내용을 입력하세요." class="tt-cmt"></div></div></div>' +
    '<div class="tt-box-write"><label class="tt-xe-label"><input type="checkbox"> <span class="tt-xe-label-text">비밀글</span></label><button type="submit" class="tt-btn_register" disabled>등록</button></div>' +
    "</div></div></form></div></div>";
}
const postBtn = '<div class="container_postbtn" style="font:12px monospace;opacity:.6;border:1px dashed currentColor;padding:12px;text-align:center">[ 티스토리 공감 · 공유 버튼 자리 ]</div>';
const wrapDesc = (html) => '<div class="tt_article_useless_p_margin contents_style">' + html + "</div>" + postBtn;

const toDate = (d) => d.replace(/\./g, ". ") + ".";
const linkOf = (p) => (p.go === "song" ? "./entry-song.html" : "./entry-review.html");

/* ---------- 공통 값 ---------- */
const base = {
  title: S.blog.title, desc: S.blog.desc, blogger: "블로그 주인", image: S.blog.profile,
  blog_link: "./index.html", guestbook_link: "./guestbook.html", taglog_link: "./tag.html", rss_url: "#",
  category_list: categoryList, category: categoryList,
  count_total: "123,456", count_today: "87", count_yesterday: "142",
  search_name: "search", search_text: "", search_onclick_submit: "location.href='./search.html'",
  revenue_list_upper: "", revenue_list_lower: "",
  $t3: true, $sidebar: true, $sidebar_element: true, $search: true,
  $rctps_rep: S.posts.slice(0, 5).map((p) => ({ rctps_rep_link: linkOf(p), rctps_rep_title: p.title, rctps_rep_simple_date: p.date })),
  $paging: true,
  prev_page: 'href="#"', no_more_prev: "no-more-prev", next_page: 'href="#"', no_more_next: "",
  $paging_rep: [1, 2, 3, 4].map((n) => ({ paging_rep_link: 'href="#"', paging_rep_link_num: '<span class="' + (n === 1 ? "selected" : "") + '">' + n + "</span>" })),
};

function indexArticle(p) {
  return {
    $index_article_rep: true, $permalink_article_rep: false,
    article_rep_link: linkOf(p), article_rep_title: p.title, article_rep_category: p.cat, article_rep_category_link: "./category.html",
    article_rep_simple_date: toDate(p.date), article_rep_summary: p.excerpt, article_rep_thumbnail_url: p.img,
    $article_rep_thumbnail: true, $rp_count: true, article_rep_rp_cnt: p.cmt,
  };
}
function permalink(key) {
  const a = S.articles[key];
  return {
    $index_article_rep: false, $permalink_article_rep: true,
    article_rep_title: a.title, article_rep_category: a.parent.replace(/^\S+\s/, "") + "/" + a.cat, article_rep_category_link: "./category.html",
    article_rep_simple_date: toDate(a.date), article_rep_desc: wrapDesc(a.html),
    $article_rep_thumbnail: !!a.hero, article_rep_thumbnail_raw_url: a.hero || "",
    $rp_count: true, article_rep_rp_cnt: a.cmt,
    $tag_label: key === "review", tag_label_rep: ["게임", "후기", "SF"].map((t) => '<a href="./tag.html" rel="tag">' + t + "</a>").join(""),
    $article_prev: true, article_prev_link: "./entry-review.html", article_prev_title: a.prev,
    $article_next: true, article_next_link: "./entry-song.html", article_next_title: a.next,
    $article_related: true,
    $article_related_rep: S.posts.slice(1, 5).map((p) => ({ article_related_rep_link: linkOf(p), article_related_rep_title: p.title, article_related_rep_date: p.date })),
    $rp: true, comment_group: commentGroup(true),
  };
}

const pages = {
  "index.html": { body_id: "tt-body-index", page_title: "박물관", $article_rep: S.posts.map(indexArticle) },
  "cover.html": {
    body_id: "tt-body-index", page_title: "박물관", $paging: false, $cover_group: true,
    $cover_rep: [
      { __cover: "title", cover_title: "THE MUSEUM" },
      { __cover: "stats", cover_title: "" },
      { __cover: "cards", cover_title: "LATEST / 최근 글", $cover_url: true, cover_url: "./category.html", $cover_item: S.posts.slice(0, 6).map((p, i) => ({ cover_item_url: linkOf(p), cover_item_title: p.title, cover_item_summary: p.excerpt, $cover_item_thumbnail: i !== 2, cover_item_thumbnail: p.img, $cover_item_article_info: true, cover_item_category: p.cat, cover_item_simple_date: p.date })) },
      { __cover: "featured", cover_title: "CURATOR'S PICK / 추천 글", $cover_item: [S.posts[5], S.posts[1]].map((p) => ({ cover_item_url: linkOf(p), cover_item_title: p.title, cover_item_summary: p.excerpt, $cover_item_thumbnail: true, cover_item_thumbnail: p.img, $cover_item_article_info: true, cover_item_category: p.cat, cover_item_simple_date: p.date })) },
      { __cover: "ledger", cover_title: "ARCHIVE / 감상문", $cover_url: true, cover_url: "./category.html", $cover_item: S.posts.slice(1).map((p) => ({ cover_item_url: linkOf(p), cover_item_title: p.title, $cover_item_thumbnail: true, cover_item_thumbnail: p.img, $cover_item_article_info: true, cover_item_category: p.cat, cover_item_simple_date: p.date })) },
      { __cover: "playlist", cover_title: "SONG_LIST / 곡 모음", $cover_item: S.songLists.map((t) => ({ cover_item_url: "./entry-song.html", cover_item_title: t, $cover_item_not_article_info: true })) },
      { __cover: "tiles", cover_title: "FLOOR_GUIDE / 카테고리" },
    ],
  },
  "category.html": {
    body_id: "tt-body-category", page_title: "감상문", $list: true,
    list_conform: "📚 감상문", list_count: 128, list_description: "보고 읽고 플레이한 것들의 감상", list_style: "",
    $list_rep: S.posts.map((p, i) => ({ list_rep_link: linkOf(p), list_rep_regdate: p.date, list_rep_category: p.cat, list_rep_title_text: p.title, list_rep_summary: p.excerpt, list_rep_rp_cnt: p.cmt || 0, $list_rep_thumbnail: i !== 2, list_rep_thumbnail: p.img })),
  },
  /* 목록 스타일별 카테고리 페이지 (카테고리 관리 > 목록 스타일) */
  ...Object.fromEntries(["webzine", "webzine2", "gallery", "gallery2", "memo", "banner"].map((st) => [
    "list-" + st + ".html",
    {
      body_id: "tt-body-category", page_title: "감상문 (" + st + ")", $list: true,
      list_conform: "📚 감상문", list_count: 128, list_description: "목록 스타일: " + st, list_style: st,
      $list_rep: S.posts.map((p, i) => ({ list_rep_link: linkOf(p), list_rep_regdate: p.date, list_rep_category: p.cat, list_rep_title_text: p.title, list_rep_summary: p.excerpt, list_rep_rp_cnt: p.cmt || 0, $list_rep_thumbnail: i !== 2, list_rep_thumbnail: p.img })),
    },
  ])),
  "category-songs.html": {
    body_id: "tt-body-category", page_title: "노래 리스트", $list: true,
    list_conform: "🎼 음악/노래 리스트", list_count: S.songs.length, list_description: "좋아하는 곡 정리",
    $list_rep: S.songs.map((s) => ({ list_rep_link: "./entry-song.html", list_rep_regdate: s.date, list_rep_category: "노래 리스트", list_rep_title_text: s.title + (s.sub ? "(" + s.sub + ")" : "") })),
  },
  "search.html": { body_id: "tt-body-search", page_title: "검색", $list: true, list_conform: "검색어", list_count: 0, list_description: "", $list_empty: true, $list_rep: [] },
  "entry-review.html": { body_id: "tt-body-page", page_title: S.articles.review.title, $paging: false, $article_rep: [permalink("review")] },
  "entry-song.html": { body_id: "tt-body-page", page_title: S.articles.song.title, $paging: false, $article_rep: [permalink("song")] },
  "protected.html": { body_id: "tt-body-page", page_title: "보호글", $paging: false, $article_protected: true, article_rep_title: "보호된 글 예시", article_rep_category: "TRPG용", article_password: "pw", article_dissolve: "alert('미리보기에서는 동작하지 않아요')" },
  "index-right.html": { body_id: "tt-body-index", page_title: "박물관 (사이드바 오른쪽)", __vars: { "side-position": "right" }, $article_rep: S.posts.map(indexArticle) },
  "guestbook.html": { body_id: "tt-body-guestbook", page_title: "방명록", $guest: true, guestbook_group: commentGroup(false) },
  "tag.html": { body_id: "tt-body-tag", page_title: "태그", $paging: false, $tag: true,
    /* 샘플 태그와 무게 (티스토리가 주는 순서 그대로) */
    $tag_rep: S.tags.map(([t, c]) => ({ tag_link: "./category.html", tag_class: c, tag_name: t })) },
};

/* ---------- 티스토리 moreLess 동작 흉내 (실제 블로그에서는 티스토리가 처리) ---------- */
const tistoryShim =
  "<script>document.addEventListener('click',function(e){var b=e.target.closest('.btn-toggle-moreless');if(!b)return;e.preventDefault();" +
  "var d=b.closest('[data-ke-type=moreLess]');var o=d.classList.toggle('open');b.textContent=o?d.getAttribute('data-text-less'):d.getAttribute('data-text-more');});</script>";
/* 티스토리 T.config 흉내 (실제로는 head 에 들어감): 주소 끝에 ?owner 를 붙이면 블로그 주인으로 로그인한 상태 */
/* 티스토리 기본 CSS(uselessPMargin.css): 문단 여백을 0 으로 강제 */
const tistoryPMargin = "<style>.tt_article_useless_p_margin p{padding-top:0 !important;padding-bottom:0 !important;margin-top:0 !important;margin-bottom:0 !important}</style>";
/* 티스토리 base.js 의 각주 말풍선과 같은 구조 */
const tistoryFootnote = "<script>var tistoryFootnote={notes:{},add:function(e,t,n){this.notes[e+'_'+t]=n},show:function(e,t,n){var i=document.createElement('div');i.id='tistoryFootnoteLayer_'+t+'_'+n;i.style.font='11px/1 Dotum, Sans-serif';i.style.width='304px';i.style.position='absolute';i.style.zIndex='810302';i.innerHTML='<div style=\"height:6px;overflow:hidden\"></div><div style=\"padding:6px 0;background-image:url(//t1.daumcdn.net/tistory_admin/static/admin/editor/footnotes_02.png)\"><div style=\"padding-bottom:6px;border-bottom:1px solid #f2f1be;font-weight:bold;margin:0 15px 9px 15px\">각주 '+n+'</div><div style=\"margin:0 15px;line-height:1.5;overflow:hidden\">'+this.notes[t+'_'+n]+'</div></div><div style=\"height:15px;overflow:hidden\"></div>';document.body.appendChild(i)},hide:function(e,t){document.getElementById('tistoryFootnoteLayer_'+e+'_'+t).remove()}};</script>";
const tistoryConfig = tistoryPMargin + tistoryFootnote + "<script>window.T={config:{ROLE:/[?&]owner/.test(location.search)?'owner':'guest'}};</script>";
/* 미리보기 전용 패널: 페이지 이동 + 스킨 옵션 색 바꿔 보기 (현재 모드의 3색) */
const defaults = {
  dark: { "--bg": vars["bg-color"], "--text": vars["text-color"], "--point": vars["point-color"] },
  light: { "--bg": vars["light-bg-color"], "--text": vars["light-text-color"], "--point": vars["light-point-color"] },
};
const nav = `
<style>
  .pv-panel{position:fixed;right:12px;bottom:12px;z-index:99;width:300px;padding:10px 12px;background:#fff;color:#111;border-radius:12px;box-shadow:0 8px 24px rgba(0,0,0,.3);font:12px/1.4 system-ui,"Malgun Gothic",sans-serif}
  .pv-panel *{font-family:inherit}
  .pv-panel.closed .pv-body{display:none}
  .pv-head{display:flex;justify-content:space-between;align-items:center}
  .pv-head button,.pv-btn{font-size:11px;padding:3px 8px;border:1px solid #ccc;border-radius:6px;background:#f5f5f5;color:#111;cursor:pointer}
  .pv-pages{display:flex;flex-wrap:wrap;gap:4px;margin:8px 0}
  .pv-pages a{padding:3px 7px;border:1px solid #ccc;border-radius:6px;color:#111;text-decoration:none}
  .pv-pages a.on{background:#111;color:#fff;border-color:#111}
  .pv-sub{margin:8px 0 4px;color:#777;font-size:11px}
  .pv-row{display:grid;grid-template-columns:62px 30px 1fr;gap:6px;align-items:center;margin-bottom:5px}
  .pv-row input[type=color]{width:30px;height:24px;padding:0;border:1px solid #ccc;border-radius:5px;background:none}
  .pv-row input[type=text]{width:100%;padding:4px 6px;border:1px solid #ccc;border-radius:5px;font:11px ui-monospace,monospace}
  .pv-row input.bad{border-color:#e33;background:#fff0f0}
</style>
<aside class="pv-panel" id="pvPanel">
  <div class="pv-head"><b>스킨 미리보기</b><button type="button" id="pvToggle">접기</button></div>
  <div class="pv-body">
    <div class="pv-pages">${Object.keys(pages).map((f) => `<a href="./${f}">${f.replace(".html", "")}</a>`).join("")}</div>
    <div class="pv-sub" id="pvMode"></div>
    ${[["--bg", "배경색"], ["--text", "텍스트 색"], ["--point", "포인트 색"]].map(([v, l]) =>
      `<label class="pv-row"><span>${l}</span><input type="color" data-v="${v}"><input type="text" data-v="${v}" maxlength="7"></label>`).join("")}
    <button type="button" class="pv-btn" id="pvReset">이 모드 색 초기화</button>
  </div>
</aside>
<script>
(function(){
  var DEF = ${JSON.stringify(defaults)};
  var root = document.documentElement, p = document.getElementById("pvPanel");
  var KEY = "preview-colors";
  function load(){ try { return JSON.parse(localStorage.getItem(KEY)) || {dark:{},light:{}}; } catch(e){ return {dark:{},light:{}}; } }
  function save(o){ try { localStorage.setItem(KEY, JSON.stringify(o)); } catch(e){} }
  function mode(){ return root.getAttribute("data-theme") === "light" ? "light" : "dark"; }
  function norm(h){ h=(h||"").trim(); if(h[0]!=="#") h="#"+h; if(/^#[0-9a-f]{3}$/i.test(h)) h="#"+h.slice(1).split("").map(function(c){return c+c}).join(""); return /^#[0-9a-f]{6}$/i.test(h)?h.toLowerCase():null; }
  function apply(){
    var m = mode(), c = load()[m] || {};
    ["--bg","--text","--point"].forEach(function(v){
      if (c[v]) root.style.setProperty(v, c[v]); else root.style.removeProperty(v);
      var val = norm(c[v] || DEF[m][v]) || "#000000";
      p.querySelectorAll('[data-v="'+v+'"]').forEach(function(i){ i.value = val; i.classList.remove("bad"); });
    });
    document.getElementById("pvMode").textContent = (m === "light" ? "화이트" : "블랙") + " 모드 색 (스킨 옵션 미리보기)";
  }
  p.addEventListener("input", function(e){
    var t = e.target, v = t.getAttribute("data-v"); if(!v) return;
    var val = norm(t.value); if (t.type === "text") t.classList.toggle("bad", !val); if(!val) return;
    p.querySelectorAll('[data-v="'+v+'"]').forEach(function(i){ if(i!==t) i.value = val; });
    var all = load(), m = mode(); all[m] = all[m] || {}; all[m][v] = val; save(all);
    root.style.setProperty(v, val);
  });
  document.getElementById("pvReset").onclick = function(){ var all = load(); all[mode()] = {}; save(all); apply(); };
  document.getElementById("pvToggle").onclick = function(){ p.classList.toggle("closed"); this.textContent = p.classList.contains("closed") ? "열기" : "접기"; };
  p.querySelectorAll(".pv-pages a").forEach(function(a){ if (location.pathname.endsWith(a.getAttribute("href").slice(1))) a.classList.add("on"); });
  new MutationObserver(apply).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
  apply();
})();
</script>`;

/* ---------- 빌드 ---------- */
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(path.join(OUT, "images"), { recursive: true });
fs.copyFileSync(path.join(SKIN, "style.css"), path.join(OUT, "style.css"));
for (const f of fs.readdirSync(path.join(SKIN, "images"))) fs.copyFileSync(path.join(SKIN, "images", f), path.join(OUT, "images", f));

const tpl = fs.readFileSync(path.join(SKIN, "skin.html"), "utf8");
for (const [file, data] of Object.entries(pages)) {
  for (const k of Object.keys(vars)) delete vars[k];
  Object.assign(vars, baseVars, data.__vars || {});
  const ctx = Object.assign(Object.create(null), base, data);
  let html = render(tpl, ctx);
  html = html.replace("</head>", tistoryConfig + "</head>");
  html = html.replace("</body>", tistoryShim + nav + "</body>");
  const left = html.match(/\[##_[^\]]+_##\]|<\/?s_[a-z0-9_]+/gi);
  if (left) console.warn("  ! " + file + " 에 처리되지 않은 치환자:", [...new Set(left)].join(", "));
  fs.writeFileSync(path.join(OUT, file), html);
  console.log("  ✓ preview/" + file);
}
console.log("완료: preview/ 폴더를 열어 보세요.");
