/* ====== CHỈNH SỬA Ở ĐÂY ====== */
const CONFIG = {
  pin: "2512",                                   // mật mã (số)
  hint: "Gợi ý: ngày Giáng sinh (ngày + tháng)",
  photos: ["assets/anh1.jpg", "assets/anh2.jpg"], // 2 ảnh ở màn hình khóa
  favorites: [                                   // lời nhắn trên cây thông (tối đa 8)
    "Cà phê buổi sáng cùng nhau ☕",
    "Tiếng cười của em 😊",
    "Những cuối tuần chẳng làm gì cả",
    "Bài hát mình từng nghe chung 🎵",
    "Cái nắm tay khi trời lạnh 🧤",
    "Bữa tối mình nấu cùng nhau 🍲",
    "Những tin nhắn chúc ngủ ngon 🌙",
    "Chuyến đi mình hẹn nhau năm sau ✈"
  ],
  tracks: [                                      // playlist: file mp3 tùy chọn, không có thì phát giai điệu Noel
    { title: "Chẳng giống Giáng sinh x Chờ chút", note: "Bài hát của mình mùa Noel này", video: "assets/song1.mp4", file: "assets/song1.mp3" },
    { title: "Hòa Nhịp Giáng Sinh — MIN", note: "Chúc em một Giáng sinh thật vui", video: "assets/song2.mp4", file: "assets/song2.mp3" },
    { title: "Mariah Carey - All I Want for Christmas Is You", note: "Đêm nay chỉ cần có em bên cạnh", video: "assets/song3.mp4", file: "assets/song3.mp3" }
  ],
  letter: "Merry Christmas 🎄\n\nHôm nay 24/12 là ngày lễ Giáng Sinh, có chút hơi lạnh, cậu nhớ mặc áo ấm vào nhé.\n\nChúc cậu một mùa Giáng Sinh an lành, ấm áp, ngập tràn yêu thương cùng những điều hạnh phúc nhất, luôn nở nụ cười trên môi, và mong rằng những thứ tốt đẹp nhất trên đời sẽ đến với cậu.",
  sign: ""
};
/* ============================= */

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const still = matchMedia("(prefers-reduced-motion:reduce)").matches;

function go(id) {
  $$(".screen").forEach(s => s.classList.toggle("active", s.id === id));
  if (id !== "music") stopSong();
  if (id === "music" && T.some(t => t.youtube)) loadYT();
  if (id === "letter") typeLetter();
}
$$("[data-go]").forEach(b => b.onclick = () => go(b.dataset.go));

/* Màn hình khóa */
let pin = "";
const colors = ["#ff4b4b", "#ffd24a", "#5be37d", "#5ab0ff"];
$("#hint").textContent = CONFIG.hint;
CONFIG.pin.split("").forEach((_, i) => {
  const b = document.createElement("i"); b.className = "bulb"; b.style.color = colors[i % 4]; $("#lights").append(b);
});
CONFIG.photos.forEach((p, i) => {
  const f = $("#f" + (i + 1)); f.textContent = i ? "🎅" : "🤶";
  const im = new Image(); im.onload = () => { f.textContent = ""; f.style.backgroundImage = `url(${p})`; }; im.src = p;
});
["1","2","3","4","5","6","7","8","9","⌫","0",""].forEach(k => {
  const b = document.createElement("button"); b.textContent = k;
  if (!k) b.style.visibility = "hidden";
  b.onclick = () => press(k); $("#keys").append(b);
});
function press(k) {
  if (k === "⌫") pin = pin.slice(0, -1); else if (pin.length < CONFIG.pin.length) pin += k;
  $$(".bulb").forEach((b, i) => b.classList.toggle("on", i < pin.length));
  if (pin.length < CONFIG.pin.length) return;
  setTimeout(() => {
    if (pin === CONFIG.pin) go("gifts");
    else { $("#lock").classList.add("shake"); setTimeout(() => $("#lock").classList.remove("shake"), 400); }
    pin = ""; $$(".bulb").forEach(b => b.classList.remove("on"));
  }, 350);
}
addEventListener("keydown", e => {
  if (!$("#lock").classList.contains("active")) return;
  if (/^\d$/.test(e.key)) press(e.key); else if (e.key === "Backspace") press("⌫");
});

/* Cây thông */
const NS = "http://www.w3.org/2000/svg", lc = ["#ff5252", "#ffd54f", "#69f0ae", "#64b5f6"];
[[70,268,150,306,230,268,7],[92,190,150,222,208,190,5],[112,112,150,134,188,112,3]].forEach((g, k) => {
  for (let j = 1; j <= g[6]; j++) {
    const t = j / (g[6] + 1), u = 1 - t, col = lc[(j + k) % 4], c = document.createElementNS(NS, "circle");
    c.setAttribute("cx", u*u*g[0] + 2*u*t*g[2] + t*t*g[4]);
    c.setAttribute("cy", u*u*g[1] + 2*u*t*g[3] + t*t*g[5]);
    c.setAttribute("r", 3.2); c.setAttribute("fill", col); c.setAttribute("class", "tw");
    c.style.color = col; c.style.animationDelay = (j * .3 + k * .15) + "s";
    $("#bulbs").append(c);
  }
});
const pos = [[128,100],[170,102],[110,206],[190,206],[150,214],[84,282],[150,296],[216,282]], oc = ["#e53935", "#ffc107", "#1e88e5", "#d81b60"];
CONFIG.favorites.slice(0, 8).forEach((t, i) => {
  const b = document.createElement("button"); b.className = "orn";
  b.style.cssText = `left:${pos[i][0] / 3}%;top:${pos[i][1] / 3.6}%;--o:${oc[i % 4]}`;
  b.setAttribute("aria-label", "Quả châu " + (i + 1));
  b.onclick = () => { $("#note").textContent = t; $$(".orn").forEach(o => o.classList.remove("sel")); b.classList.add("sel"); };
  $("#treeBox").append(b);
});

/* Máy hát đĩa: dùng file mp3 nếu có, không thì phát giai điệu bằng Web Audio (âm hộp nhạc) */
const T = CONFIG.tracks;
const SYN = [
  { b: 380, m: [[4,1],[4,1],[4,2],[4,1],[4,1],[4,2],[4,1],[7,1],[0,1.5],[2,.5],[4,4],[5,1],[5,1],[5,1.5],[5,.5],[5,1],[4,1],[4,1],[4,.5],[4,.5],[2,1],[2,1],[4,1],[2,2],[7,2]] },
  { b: 400, m: [[7,1],[12,1],[12,.5],[14,.5],[12,.5],[11,.5],[9,1],[9,1],[9,1],[14,1],[14,.5],[16,.5],[14,.5],[12,.5],[11,1],[7,1],[7,1],[16,1],[16,.5],[17,.5],[16,.5],[14,.5],[12,1],[9,1],[7,.5],[7,.5],[9,1],[14,1],[11,1],[12,2]] },
  { b: 430, m: [[7,1.5],[9,.5],[7,1],[4,3],[7,1.5],[9,.5],[7,1],[4,3],[14,2],[14,1],[11,3],[12,2],[12,1],[7,3],[9,2],[9,1],[12,1.5],[11,.5],[9,1],[7,1.5],[9,.5],[7,1],[4,3],[9,2],[9,1],[12,1.5],[11,.5],[9,1],[7,1.5],[9,.5],[7,1],[4,3],[14,2],[14,1],[17,1.5],[14,.5],[11,1],[12,3],[16,3],[12,1],[7,1],[4,1],[7,1.5],[5,.5],[2,1],[0,3]] }
];
let cur = 0, playing = false, audio = null, synth, ctx, bus;
if (!$("#ytBox")) {   // phòng khi index.html là bản cũ chưa có khung video
  const d = document.createElement("div"); d.id = "ytBox"; d.className = "yt"; d.style.cssText = "flex:none;width:min(300px,80vw);aspect-ratio:16/9";
  d.innerHTML = '<div id="yt"></div>'; $("#cap").before(d);
}
const ytLink = document.createElement("a");   // nút dự phòng: mở bài trên YouTube
ytLink.className = "back"; ytLink.target = "_blank"; ytLink.rel = "noopener"; ytLink.style.textDecoration = "none";
ytLink.textContent = "Không nghe được? Mở trên YouTube ↗"; $("#ytBox").after(ytLink);
const vidBox = document.createElement("div");   // khung video phát từ file (assets/*.mp4)
vidBox.className = "yt"; vidBox.innerHTML = "<video playsinline controls></video>"; ytLink.after(vidBox);
const vid = vidBox.firstChild; vid.loop = true;
vid.onplay = () => { if (audio === vid && !playing) { playing = true; ui(); } };
vid.onpause = () => { if (audio === vid && playing) { playing = false; ui(); } };

function note(n, beats, ms) {
  const t = ctx.currentTime, f = 261.63 * 2 ** (n / 12), len = Math.max(beats * ms / 1000, .5) * 1.8;
  [[1, .22], [2, .08], [3.01, .03]].forEach(([m, v]) => {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.value = f * m; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0005, t + len);
    o.connect(g).connect(bus); o.start(t); o.stop(t + len);
  });
}
function startSynth() {
  if (!ctx) {
    ctx = new AudioContext(); bus = ctx.createGain(); bus.connect(ctx.destination);
    const d = ctx.createDelay(), fb = ctx.createGain(); d.delayTime.value = .3; fb.gain.value = .35;
    bus.connect(d); d.connect(fb); fb.connect(d); d.connect(ctx.destination);
  }
  ctx.resume();
  const s = SYN[cur % SYN.length]; let i = 0;
  (function next() {
    const [n, b] = s.m[i++ % s.m.length]; note(n, b, s.b); synth = setTimeout(next, b * s.b);
  })();
}
function ui() {
  $(".deck").classList.toggle("on", playing); $("#eq").classList.toggle("on", playing);
  $("#disc").classList.toggle("spin", playing); $("#play").textContent = playing ? "❚❚ Tạm dừng" : "▶ Phát nhạc";
  $$("#tracks button").forEach((b, i) => b.classList.toggle("cur", i === cur));
  $("#cap").textContent = T[cur].note;
  $("#ytBox").classList.toggle("show", !!T[cur].youtube);
  ytLink.style.display = T[cur].youtube ? "" : "none";
  if (T[cur].youtube) ytLink.href = "https://www.youtube.com/watch?v=" + T[cur].youtube;
  vidBox.classList.toggle("show", !!T[cur].video);
}
function halt(keep) {
  clearTimeout(synth); if (audio) { audio.pause(); audio = null; }
  if (yt) try { yt.pauseVideo(); } catch {}
  if (!keep) { playing = false; ui(); }
}
function playTrack() {
  halt(true); playing = true; ui();
  if (T[cur].youtube) {
    loadYT().then(p => {
      if (!playing || !T[cur].youtube) return;
      if (p) { if (ytId !== T[cur].youtube) { ytId = T[cur].youtube; p.loadVideoById(ytId); } else p.playVideo(); hintYT(); }
      else ytFail("Không tải được YouTube. Hãy kiểm tra Internet và mở trang bằng Live Server.");
    });
    return;
  }
  const a = audio = T[cur].video ? vid : new Audio(T[cur].file);
  if (T[cur].video && !a.src.endsWith(T[cur].video)) a.src = T[cur].video;
  a.loop = true;
  a.play().catch(() => { if (playing && audio === a) T[cur].video ? ytFail("Không phát được video của bài này.") : startSynth(); });
}
/* YouTube (nhúng bằng IFrame API, cần Internet) */
let yt = null, ytLoading = null, ytId = null;
function ytFail(msg) {
  const show = () => { playing = false; ui(); $("#cap").textContent = msg; };
  if (!T[cur].file) return show();
  const a = audio = new Audio(T[cur].file); a.loop = true;
  a.play().then(() => { playing = true; ui(); }).catch(() => { if (audio === a) show(); });
}
function hintYT() {
  setTimeout(() => {
    if (playing && T[cur].youtube && yt && ![1, 3].includes(yt.getPlayerState()))
      $("#cap").textContent = "Chưa nghe nhạc? Bấm ▶ trên khung video. Nếu khung báo \"Video này không hoạt động\" thì video bị tắt nhúng: hãy bấm \"Mở trên YouTube\" bên dưới, hoặc dùng file mp3.";
  }, 3000);
}
function loadYT() {
  if (ytLoading) return ytLoading;
  return ytLoading = new Promise(res => {
    const isYT = () => !!T[cur].youtube, s = document.createElement("script");
    s.src = "https://www.youtube.com/iframe_api"; s.onerror = () => res(null); setTimeout(() => res(null), 8000);
    window.onYouTubeIframeAPIReady = () => {
      yt = new YT.Player("yt", {
        videoId: ytId = T.find(t => t.youtube).youtube, width: "100%", height: "100%", playerVars: { playsinline: 1, rel: 0 },
        events: {
          onReady: () => res(yt),
          onStateChange: e => {
            if (!isYT()) return;
            if (e.data === 1) { playing = true; ui(); }
            else if (e.data === 2) { playing = false; ui(); }
            else if (e.data === 0) { yt.seekTo(0); yt.playVideo(); }
          },
          onError: e => ytFail(e.data === 153 ? "Lỗi 153: hãy mở trang bằng Live Server, đừng mở file trực tiếp." : [101, 150].includes(e.data) ? "Lỗi " + e.data + ": chủ video đã tắt quyền nhúng." : "Lỗi YouTube " + e.data + ".")
        }
      });
    };
    document.head.append(s);
  });
}
function stopSong() { halt(); }
function pick(d) { cur = (cur + d + T.length) % T.length; playing ? playTrack() : ui(); }

T.forEach((t, i) => {
  const b = document.createElement("button"); b.innerHTML = `<span>${i + 1}.</span><span>${t.title}</span>`;
  b.onclick = () => { cur = i; playTrack(); }; $("#tracks").append(b);
});
for (let i = 0; i < 16; i++) {
  const el = document.createElement("i");
  el.style.animationDuration = (.45 + Math.random() * .7) + "s"; el.style.animationDelay = (-Math.random()) + "s"; $("#eq").append(el);
}
$("#play").onclick = () => playing ? halt() : playTrack();
$("#prev").onclick = () => pick(-1); $("#next").onclick = () => pick(1);
ui();

/* Bức thư (hiện từng chữ) */
let typed = false;
function typeLetter() {
  if (typed) return; typed = true;
  $("#sign").textContent = "";
  const el = $("#text"), L = CONFIG.letter;
  if (still) { el.textContent = L; $("#sign").textContent = CONFIG.sign; return; }
  let i = 0;
  const t = setInterval(() => {
    el.textContent = L.slice(0, ++i);
    if (i >= L.length) { clearInterval(t); $("#sign").textContent = CONFIG.sign; }
  }, 35);
}

/* Tuyết rơi */
const cv = $("#snow"), c = cv.getContext("2d"); let W, H;
const size = () => { W = cv.width = innerWidth; H = cv.height = innerHeight; };
addEventListener("resize", size); size();
if (!still) {
  const fl = Array.from({ length: 90 }, () => ({ x: Math.random() * W, y: Math.random() * H, r: 1 + Math.random() * 3, s: .4 + Math.random() * 1.2, d: Math.random() * 6 }));
  (function draw() {
    c.clearRect(0, 0, W, H); c.fillStyle = "rgba(255,255,255,.85)"; c.beginPath();
    for (const f of fl) {
      f.y += f.s; f.d += .01; f.x += Math.sin(f.d) * .5;
      if (f.y > H) { f.y = -5; f.x = Math.random() * W; }
      c.moveTo(f.x + f.r, f.y); c.arc(f.x, f.y, f.r, 0, 7);
    }
    c.fill(); requestAnimationFrame(draw);
  })();
}
