/* =========================================================
   미리보기용 샘플 데이터 (모두 지어낸 예시)
   - 블로그 정보, 카테고리 트리, 최근 글, 노래 목록
   - 샘플 글 2종: 감상문(이미지 · h4 · 더보기 접기) / 노래 글(영상 · 이름 칩 · 가사 자리)
   ========================================================= */

/* 그라데이션 자리표시 이미지 (data: URL) */
function ph(label, a, b, w, h) {
  w = w || 1200; h = h || 750;
  const svg =
    "<svg xmlns='http://www.w3.org/2000/svg' width='" + w + "' height='" + h + "' viewBox='0 0 " + w + " " + h + "'>" +
    "<defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='" + a + "'/><stop offset='1' stop-color='" + b + "'/></linearGradient></defs>" +
    "<rect width='100%' height='100%' fill='url(#g)'/>" +
    "<circle cx='" + w * 0.72 + "' cy='" + h * 0.36 + "' r='" + h * 0.2 + "' fill='rgba(255,255,255,.25)'/>" +
    "<path d='M0 " + h * 0.8 + " Q " + w * 0.3 + " " + h * 0.55 + " " + w * 0.55 + " " + h * 0.78 + " T " + w + " " + h * 0.68 + " V " + h + " H 0Z' fill='rgba(0,0,0,.18)'/>" +
    "<text x='" + w * 0.04 + "' y='" + h * 0.92 + "' font-family='monospace' font-size='" + Math.round(h * 0.045) + "' fill='rgba(255,255,255,.92)'>" + label + "</text></svg>";
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}

/* ---------- 블로그 정보 ---------- */
const blog = {
  title: "박물관",
  desc: "보고, 듣고, 플레이한 것들을 모아 두는 개인 아카이브",
  profile: ph("PROFILE IMAGE", "#2f7f86", "#0d3b44", 600, 800),
};

/* ---------- 카테고리 ---------- */
const categories = [
  { name: "📝 짧은 글", subs: ["일상", "메모", "백업"] },
  { name: "📚 감상문", subs: ["소설", "웹소설", "만화", "애니", "영화·드라마", "게임"] },
  { name: "💻 개발", subs: ["C", "Java", "Python", "데이터베이스"] },
  { name: "💽 프로그램", subs: ["Ubuntu", "Blender", "그래픽 툴", "문서 도구"] },
  { name: "🎫 정보", subs: ["생활 정보", "지식 정보", "블로그 정보", "레시피"] },
  { name: "🎨 그림", subs: ["일러스트", "낙서", "작업 과정"] },
  { name: "🎼 음악", subs: ["노래 모음글", "노래 리스트", "공연 후기"] },
  { name: "🎲 보드게임", subs: ["규칙 정리", "플레이 기록", "시나리오", "캐릭터 시트", "후기"] },
];

/* ---------- 최근 글 ---------- */
const posts = [
  { title: "웹소설 [등대지기의 마지막 편지] 감상", cat: "웹소설", parent: "📚 감상문", date: "2026.11.27", cmt: 3, go: "review",
    excerpt: "랭킹에 자주 보이길래 세일할 때 사 둔 작품. 세계관 설명은 일부만 나오고 나머지는 그런가 보다 하고 읽어야 한다.", img: ph("THUMB · 웹소설", "#5a7f99", "#22384a") },
  { title: "게임 [유리정원의 시계탑] 감상", cat: "게임", parent: "📚 감상문", date: "2026.11.18", cmt: 5, go: "review",
    excerpt: "솔직히 세계관이랑 캐릭터 외관만 보고 시작했다. 플레이하면서 기록한 내용이 많아서 문체가 들쭉날쭉함. 이하 스포 포함.", img: ph("THUMB · 게임", "#3f8f9a", "#16434b") },
  { title: "가을 맞이 블로그 정리 기록", cat: "블로그 정보", parent: "🎫 정보", date: "2026.11.05", cmt: 1, go: "review",
    excerpt: "카테고리를 다시 나누고 오래된 글의 이미지를 정리했다. 바뀐 점을 짧게 적어 둔다.", img: ph("THUMB · 정보", "#c06f8f", "#4f2338") },
  { title: "만화 [달빛 우편국] 감상", cat: "만화", parent: "📚 감상문", date: "2026.10.26", cmt: 0, go: "review",
    excerpt: "마지막 마무리가 너무 아쉬웠음. 그래도 이런 분위기의 주인공은 잘 없어서 그것만으로도 플러스.", img: ph("THUMB · 만화", "#8b7bb0", "#2e2648") },
  { title: "만화 [여름 끝의 정류장] 감상", cat: "만화", parent: "📚 감상문", date: "2026.10.26", cmt: 2, go: "review",
    excerpt: "일상물인데 잔잔함과 웃음이 둘 다 조금씩 아쉽. 그림은 정말 예쁜데 단편이라 빌드업이 부족했다.", img: ph("THUMB · 만화", "#b38a5a", "#4a3218") },
  { title: "게임 [별무리 탐사선] 후기", cat: "게임", parent: "📚 감상문", date: "2026.10.20", cmt: 4, go: "review",
    excerpt: "오로지 캐릭터 디자인만으로 관심을 얻은 작품. 용어가 많지만 튜토리얼이 친절했다. 이하 스포 있음.", img: ph("THUMB · 게임", "#4f9a7d", "#173f31") },
  { title: "웹소설 [안개 도시의 탐정] 감상", cat: "웹소설", parent: "📚 감상문", date: "2026.10.08", cmt: 2, go: "review",
    excerpt: "주인공 성격이 웃긴 수준으로 삐딱함. 설정이 극단적이지만 유쾌한 분위기라 불쾌감은 없었다.", img: ph("THUMB · 웹소설", "#9a5a5a", "#3e1d1d") },
  { title: "가을 배경화면 프레임 배포", cat: "일러스트", parent: "🎨 그림", date: "2026.10.01", cmt: 0, go: "review",
    excerpt: "직접 그린 프레임 배포. 개인 사용은 자유롭게, 재배포는 금지.", img: ph("THUMB · 일러스트", "#d39a5c", "#5a3512") },
];

/* ---------- 노래 리스트 최신 / 곡 모음글 ---------- */
const songs = [
  { title: "『Silver Lining』", sub: "은빛 테두리", date: "2026.09.18" },
  { title: "『Paper Moon Waltz』", sub: "종이 달 왈츠", date: "2026.09.10" },
  { title: "『Signal Fire』", sub: "봉화", date: "2026.09.09" },
  { title: "『Sunny Days!!』", sub: "", date: "2026.09.02" },
  { title: "『Slow Motion Sky』", sub: "느린 하늘", date: "2026.09.01" },
  { title: "『Every Little Light』", sub: "작은 빛 하나하나", date: "2026.08.23" },
];
const songLists = ["봄 노래 모음", "여름 노래 모음", "가을 노래 모음", "겨울 노래 모음", "OST 모음", "라이브 명곡", "작업용 플레이리스트"];

/* ---------- 샘플 글 1: 감상문 (이미지 + h4 + 더보기 접기 + 빈 줄 문단) ---------- */
const more = (inner) =>
  '<div data-ke-type="moreLess" data-text-more="더보기" data-text-less="닫기"><a class="btn-toggle-moreless">더보기</a><div class="moreless-content">' + inner + "</div></div>";
/* 티스토리 각주 출력 흉내 (번호 + 글 끝 목록 + 말풍선용 등록) */
const note = (n) =>
  '<sup class="footnote"><a href="#footnote_1_' + n + '" id="footnote_link_1_' + n + '" onmouseover="tistoryFootnote.show(this, 1, ' + n + ')" onmouseout="tistoryFootnote.hide(1, ' + n + ')" style="color:#f9650d; font-family: Verdana, Sans-serif; display: inline;"><span style="display: none;">[각주:</span>' + n + '<span style="display: none;">]</span></a></sup>';
const notes = (list) =>
  '<script>' + list.map((t, i) => 'tistoryFootnote.add(1, ' + (i + 1) + ', ' + JSON.stringify(t) + ');').join("") + '</script>' +
  '<div class="footnotes"><ol class="footnotes">' + list.map((t, i) => '<li id="footnote_1_' + (i + 1) + '">' + t + ' <a href="#footnote_link_1_' + (i + 1) + '">[본문으로]</a></li>').join("") + "</ol></div>";
const review =
  '<p></p><figure class="imageblock alignCenter" data-ke-mobilestyle="widthOrigin"><span><img src="' + ph("IMAGE · 게임 키 비주얼 1200×630", "#4f9a7d", "#173f31", 1200, 630) + '" alt=""></span><figcaption>대표 이미지 캡션 예시</figcaption></figure>' +
  '<p data-ke-size="size16">오로지 캐릭터 디자인만으로 내 관심을 얻은 작품<br>게임 시작 전 눈에 띈 건 두 명이었는데, 하나는 선장 포지션이고 하나는 정비사 포지션' + note(1) + '.</p>' +
  '<p data-ke-size="size16">&nbsp;</p>' +
  '<p data-ke-size="size16">용어가 많은 편이지만 튜토리얼이 친절해서 금방 익숙해졌다.<br>이 문단은 <b>본문2(16px)</b> 예시이고, 줄바꿈(Shift+Enter)도 Enter 와 같은 문단 간격으로 보입니다.</p>' +
  '<p data-ke-size="size16">&nbsp;</p>' +
  '<p data-ke-size="size16">이하는 스포 있음</p>' +
  '<h4 data-ke-size="size20">공통 루트</h4>' +
  more(
    '<p data-ke-size="size16">출항 첫날부터 엔진이 멈추면서 시작. 이걸로 시작이냐<br>근데 주인공 대답이 너무 태평해서 웃김 ㅋㅋㅋ</p>' +
    '<figure class="imageblock alignCenter"><span><img src="' + ph("IMAGE · 플레이 스크린샷", "#3d6f86", "#13303d", 1280, 720) + '" alt=""></span></figure>' +
    '<p data-ke-size="size16">행성 이름부터 불길하잖아..<br>지도도 없이 탐사를 보내면 어쩌라고!!</p>'
  ) +
  '<h4 data-ke-size="size20">선장 루트</h4>' +
  more('<p data-ke-size="size16">스포일러가 들어가는 내용은 이렇게 더보기 안에 접어 둡니다.<br>접혀 있을 때도 버튼이 스킨 색을 따라가요.</p>') +
  '<h4 data-ke-size="size20">정비사 루트</h4>' +
  more('<p data-ke-size="size16">이 루트는 생각보다 무거웠다.</p>') +
  '<h4 data-ke-size="size20">총평</h4>' +
  '<blockquote data-ke-style="style2">캐릭터 하나 보고 시작해도 충분히 즐길 수 있는 작품. 다만 공통 루트가 좀 길다.</blockquote>' +
  '<p data-ke-size="size16">별점으로 치면 ★★★★☆<br>다음 감상은 같은 제작사의 신작' + note(2) + '으로 할 예정.</p>' +
  '<p data-ke-size="size14">본문3(14px) 예시 — 출처나 보충 설명에.</p>' +
  notes(["탐사선의 엔진을 맡은 인물. 공통 루트에서는 거의 말이 없다.", "아직 제목만 공개된 상태라 정식 발표가 나오면 글을 고칠 예정. 각주가 길어져 두 줄이 넘어가면 번호 옆으로 줄을 맞춰 이렇게 이어집니다."]);

/* ---------- 샘플 글 2: 노래 글 (h2 섹션 + 링크 + 영상 + 이미지 그리드 + 이름 칩 + 한 줄씩 가사) ---------- */
const video = (label) =>
  '<figure data-ke-type="video" data-ke-style="alignCenter" data-video-host="youtube"><div class="video-wrap"><div class="video-ph">▶ ' + label + ' (YouTube 16:9)</div></div><figcaption style="display:none"></figcaption></figure>';
const chip = (name, color) =>
  '<span style="display:inline-block;padding:4px 10px;border-radius:999px;background:' + color + ';color:#f5f5f5;">' + name + "</span>";
const lyric = (n) =>
  '<p style="color: #000000;" data-ke-size="size16">(' + n + '행 원문 자리)</p>' +
  '<p style="color: #000000;" data-ke-size="size16">(' + n + '행 발음 자리)<br>(' + n + '행 번역 자리)</p>';
const song =
  '<h2 style="color: #000000;" data-ke-size="size26">유튜브 스트리밍</h2>' +
  '<p data-ke-size="size16"><a href="#">https://youtu.be/xxxxxxxxxxx</a></p>' + video("Streaming") +
  '<p data-ke-size="size16">&nbsp;</p>' +
  '<h2 style="color: #000000;" data-ke-size="size26">Inst.</h2>' +
  '<p data-ke-size="size16"><a href="#">https://youtu.be/yyyyyyyyyyy</a></p>' + video("Off Vocal") +
  '<p data-ke-size="size16">&nbsp;</p>' +
  '<h2 data-ke-size="size26">공식 이미지</h2>' +
  '<p></p><figure class="imagegridblock"><div class="image-container">' +
    '<span><img src="' + ph("OFFICIAL · 1", "#2f6f5a", "#0f2e24", 1136, 640) + '" alt=""></span>' +
    '<span><img src="' + ph("OFFICIAL · 2", "#6f5a8f", "#261d36", 1136, 640) + '" alt=""></span>' +
  "</div><figcaption>이미지 그리드 블록</figcaption></figure>" +
  '<h2 data-ke-size="size26">가사</h2>' +
  '<blockquote data-ke-style="style3"><div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">' +
    chip("보컬 A", "#005F46") + chip("보컬 B", "#8c4d9e") + chip("보컬 C", "#d9663b") + "</div></blockquote>" +
  '<p style="color: #000000;" data-ke-size="size16">&nbsp;</p>' +
  lyric(1) + lyric(2) +
  '<p style="color: #000000;" data-ke-size="size16">&nbsp;</p>' +
  lyric(3) + lyric(4) +
  '<p style="color: #000000;" data-ke-size="size16">&nbsp;</p>' +
  '<h2 data-ke-size="size26">기타</h2>' +
  '<p data-ke-size="size16">가사는 자리표시로 넣었어요. 한 줄 = 한 문단, 빈 줄 = 절 구분 구조입니다.</p>';

const articles = {
  review: { title: "게임 [별무리 탐사선] 후기", cat: "게임", parent: "📚 감상문", date: "2026.10.20", cmt: 4,
    hero: ph("HERO · 게임 키 비주얼", "#4f9a7d", "#173f31", 1600, 900), html: review,
    prev: "웹소설 [안개 도시의 탐정] 감상", next: "만화 [여름 끝의 정류장] 감상" },
  song: { title: "『Silver Lining』(은빛 테두리)", cat: "노래 리스트", parent: "🎼 음악", date: "2026.09.18", cmt: 2,
    hero: null, html: song, prev: "『Paper Moon Waltz』(종이 달 왈츠)", next: "가을 노래 모음" },
};

/* ---------- 태그 (이름, 무게 cloud1~5) ---------- */
const tags = [
  ["감상문", "cloud1"], ["게임", "cloud2"], ["웹소설", "cloud3"], ["블렌더", "cloud3"], ["만화", "cloud4"], ["일상", "cloud4"],
  ["플레이리스트", "cloud4"], ["보드게임", "cloud4"], ["레시피", "cloud4"], ["Python", "cloud4"], ["일러스트", "cloud4"],
  ["추리 소설", "cloud4"], ["판타지", "cloud4"], ["SF", "cloud4"], ["OST", "cloud4"], ["가을", "cloud4"], ["사진", "cloud4"],
  ["Ubuntu", "cloud5"], ["영화", "cloud5"], ["드라마", "cloud5"], ["산책", "cloud5"], ["독서 기록", "cloud5"],
];

module.exports = { ph, blog, categories, posts, songs, songLists, articles, tags };
