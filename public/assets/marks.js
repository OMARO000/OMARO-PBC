/* omaro.org: the two moving marks.
   Home: OMARO's dot scattered toward an outside pull; scrolling brings every point back inside the brackets.
   IRIS: the <•> eye's iris woven from the kinds of findings IRIS reports; point at a strand to name it, and the aperture opens as you scroll.
   Drawn on the visitor's device. Nothing is sent or stored. Reduced motion keeps the still marks. */
(function () {
  "use strict";
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) return;
  var DPR = Math.min(window.devicePixelRatio || 1, 2);
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function ease(x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function sizeCanvas(cv, w, h) {
    var W = Math.round(w * DPR), H = Math.round(h * DPR);
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
  }
  function visible(el, cb) {
    if (!("IntersectionObserver" in window)) { cb(true); return; }
    new IntersectionObserver(function (es) { cb(es[0].isIntersecting); }).observe(el);
  }

  // ---------- Home: Agency, Returned ----------
  (function omaro() {
    var hero = document.querySelector("section.hero");
    var mark = hero && hero.querySelector(".big-mark");
    if (!mark) return;
    var dot = mark.querySelector(".dot"), bl = mark.querySelector(".brk-l"), br = mark.querySelector(".brk-r");
    var head = document.querySelector(".site-head");
    function headH() { document.documentElement.style.setProperty("--head-h", (head ? head.offsetHeight : 0) + "px"); }
    headH(); window.addEventListener("resize", headH);
    hero.classList.add("anim");
    mark.classList.add("still");
    var wrap = hero.querySelector(".wrap");
    var cv = document.createElement("canvas");
    cv.className = "mark-canvas"; cv.setAttribute("aria-hidden", "true");
    wrap.insertBefore(cv, wrap.firstChild);
    var ctx = cv.getContext("2d");

    var pts = [], N = 0, W = 0, H = 0, on = true, raf = 0;
    function build() {
      var r = cv.getBoundingClientRect(); W = r.width; H = r.height;
      sizeCanvas(cv, W, H);
      var want = W < 640 ? 900 : 2400;
      if (want === N) return;
      N = want; pts = [];
      for (var i = 0; i < N; i++) {
        var a = Math.random() * Math.PI * 2, rr = Math.sqrt(Math.random());
        pts.push({
          hx: Math.cos(a) * rr, hy: Math.sin(a) * rr,        // home, inside the dot (unit disc)
          gx: gauss(), gy: gauss(),                           // where it drifts from, around the mark
          ph: Math.random(), v: .018 + Math.random() * .03,  // place and speed along the drift
          wob: Math.random() * Math.PI * 2,
          sz: 1.2 + Math.random() * 1.3
        });
      }
    }
    function gauss() { var u = 1 - Math.random(), v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
    function progress() {
      var r = hero.getBoundingClientRect();
      var run = hero.offsetHeight - (window.innerHeight - (head ? head.offsetHeight : 0));
      return run > 0 ? clamp(-r.top / run, 0, 1) : 1;
    }
    function frame(ms) {
      raf = 0;
      if (!on) return;
      var t = ms / 1000;
      var cr = cv.getBoundingClientRect(), dr = dot.getBoundingClientRect();
      var cx = dr.left + dr.width / 2 - cr.left, cy = dr.top + dr.height / 2 - cr.top, rad = dr.width / 2;
      // the outside pull: beyond the top-left corner, away from the words
      var px = -W * .35, py = -H * .55;
      var p0 = progress(), q = ease(p0);
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      ctx.clearRect(0, 0, W, H);
      var settle = clamp((q - .82) / .18, 0, 1);             // the last stretch: points become the solid dot
      dot.style.opacity = settle;
      var unit = mark.getBoundingClientRect().width / 23, open = (1 - q) * 1.6;
      bl.style.transform = "translateX(" + (-open) + "px)";
      br.style.transform = "translateX(" + open + "px)";
      var alphaAll = 1 - settle * settle;
      if (alphaAll > 0) {
        ctx.fillStyle = "#F4F2EE";
        for (var i = 0; i < N; i++) {
          var p = pts[i];
          var s = (p.ph + t * p.v) % 1, s2 = Math.pow(s, 1.5);
          var bx = cx + p.gx * W * .22, by = cy + p.gy * H * .3;   // a wide field around the mark
          var wx = bx + (px - bx) * s2 + Math.sin(t * .6 + p.wob) * 7;
          var wy = by + (py - by) * s2 + Math.cos(t * .5 + p.wob) * 7;
          var hx = cx + p.hx * rad * .97, hy = cy + p.hy * rad * .97;
          var x = wx + (hx - wx) * q, y = wy + (hy - wy) * q;
          var fade = Math.min(1, s * 6, (1 - s) * 3);              // no popping where a point starts over
          var a = (.62 + .38 * q) * (q > .6 ? 1 : fade + (1 - fade) * q / .6) * alphaAll;
          ctx.globalAlpha = a;
          ctx.fillRect(x - p.sz / 2, y - p.sz / 2, p.sz, p.sz);
        }
        ctx.globalAlpha = 1;
      }
      raf = requestAnimationFrame(frame);
    }
    function go() { if (on && !raf) raf = requestAnimationFrame(frame); }
    build();
    window.addEventListener("resize", function () { N = 0; build(); go(); });
    visible(hero, function (v) { on = v; go(); });
    go();
  })();

  // ---------- IRIS: the woven iris ----------
  (function iris() {
    var stage = document.querySelector(".iris-stage");
    var mark = stage && stage.querySelector(".iris-mark");
    var pupil = mark && mark.querySelector(".pupil");
    if (!pupil) return;
    var GROUPS = [
      { name: "Behind the page", tone: "#3478E0", kinds: ["A tracker IRIS blocked", "A company the page contacts", "A script identifying your browser", "A script reading what you type", "A dark pattern", "Something the policy never mentions"] },
      { name: "Your apps", tone: "#5C98EE", kinds: ["An app that can use your camera", "An app that can go online", "An app that can read your files", "A permission an update added"] },
      { name: "The fine print", tone: "#8DB9F4", kinds: ["A sentence on selling your data", "A sentence on deleting your data", "A sentence on training AI on your data", "A sentence on going to court", "A sentence on how long it's kept", "A sentence on where your data goes", "A sentence on children's data"] },
      { name: "The company's record", tone: "#2459B8", kinds: ["A regulator's decision", "A court's decision"] }
    ];
    var PER = 4, strands = [];
    GROUPS.forEach(function (g, gi) { g.kinds.forEach(function (k, ki) { for (var j = 0; j < PER; j++) strands.push({ g: gi, k: k, kid: gi + ":" + ki }); }); });
    var N = strands.length;
    strands.forEach(function (s, i) {
      s.a = (i / N) * Math.PI * 2 - Math.PI / 2 + (Math.random() - .5) * (Math.PI * 2 / N) * .6;
      s.d = i % 2 ? 1 : -1;
      s.tw = .32 + Math.random() * .18;
    });

    stage.classList.add("woven");
    var cv = document.createElement("canvas");
    cv.className = "iris-canvas"; cv.setAttribute("aria-hidden", "true");
    stage.appendChild(cv);
    var tip = document.createElement("div");
    tip.className = "iris-tip"; tip.setAttribute("role", "status");
    stage.appendChild(tip);
    var ctx = cv.getContext("2d");
    var hot = null, on = true, raf = 0, W = 0, H = 0, geo = { cx: 0, cy: 0, R: 0, r0: 0 };

    function place() {
      var sr = stage.getBoundingClientRect(), mr = mark.getBoundingClientRect();
      var pad = 24;
      cv.style.left = (mr.left - sr.left - pad) + "px"; cv.style.top = (mr.top - sr.top - pad) + "px";
      cv.style.width = (mr.width + pad * 2) + "px"; cv.style.height = (mr.height + pad * 2) + "px";
      W = mr.width + pad * 2; H = mr.height + pad * 2;
      sizeCanvas(cv, W, H);
    }
    function strandAngle(s, f) { return s.a + s.d * s.tw * f; }
    function frame(ms) {
      raf = 0;
      if (!on) return;
      var t = ms / 1000;
      var cr = cv.getBoundingClientRect(), pr = pupil.getBoundingClientRect();
      var R = pr.width / 2, cx = pr.left + R - cr.left, cy = pr.top + R - cr.top;
      var p = clamp(window.scrollY / (window.innerHeight * .45), 0, 1);
      var r0 = R * (.16 + .42 * ease(p)) * (1 + .03 * Math.sin(t * 1.3));
      geo = { cx: cx, cy: cy, R: R, r0: r0 };
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      ctx.clearRect(0, 0, W, H);
      var w = Math.max(1.1, (Math.PI * 2 * R / N) * 1.25);
      ctx.lineCap = "round";
      for (var pass = 0; pass < 2; pass++) {
        for (var i = 0; i < N; i++) {
          var s = strands[i];
          if ((s.d > 0) !== (pass === 1)) continue;
          var isHot = hot && s.kid === hot.kid;
          var a0 = strandAngle(s, 0), a1 = strandAngle(s, .55), a2 = strandAngle(s, 1);
          var rm = r0 + (R - r0) * .55;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(a0) * r0, cy + Math.sin(a0) * r0);
          ctx.quadraticCurveTo(cx + Math.cos(a1) * rm * 1.04, cy + Math.sin(a1) * rm * 1.04, cx + Math.cos(a2) * R * .985, cy + Math.sin(a2) * R * .985);
          ctx.strokeStyle = isHot ? "#F4F2EE" : GROUPS[s.g].tone;
          ctx.globalAlpha = hot ? (isHot ? 1 : .38) : .95;
          ctx.lineWidth = isHot ? w * 1.25 : w;
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
      ctx.beginPath(); ctx.arc(cx, cy, R * .985, 0, Math.PI * 2);
      ctx.strokeStyle = "#3478E0"; ctx.lineWidth = Math.max(1, R * .045); ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, cy, r0, 0, Math.PI * 2);
      ctx.fillStyle = "#0D0D0C"; ctx.fill();
      raf = requestAnimationFrame(frame);
    }
    function pick(ev) {
      var cr = cv.getBoundingClientRect();
      var x = ev.clientX - cr.left - geo.cx, y = ev.clientY - cr.top - geo.cy, r = Math.hypot(x, y);
      if (r < geo.r0 * .9 || r > geo.R * 1.08) return null;
      var f = clamp((r - geo.r0) / Math.max(1, geo.R - geo.r0), 0, 1), ang = Math.atan2(y, x), best = null, bd = 9;
      for (var i = 0; i < N; i++) {
        var d = Math.abs(((strandAngle(strands[i], f) - ang) % (Math.PI * 2) + Math.PI * 3) % (Math.PI * 2) - Math.PI);
        if (d < bd) { bd = d; best = strands[i]; }
      }
      return best;
    }
    function show(ev) {
      var s = pick(ev);
      hot = s;
      stage.classList.toggle("held", !!s);
      if (!s) { tip.classList.remove("on"); return; }
      tip.innerHTML = '<span class="iris-tip-g">' + GROUPS[s.g].name + "</span>" + s.k;
      var sr = stage.getBoundingClientRect();
      tip.style.left = (ev.clientX - sr.left) + "px";
      tip.style.top = (ev.clientY - sr.top) + "px";
      tip.classList.add("on");
    }
    function hide() { hot = null; stage.classList.remove("held"); tip.classList.remove("on"); }
    cv.addEventListener("pointermove", show);
    cv.addEventListener("pointerdown", show);
    cv.addEventListener("pointerleave", hide);
    function go() { if (on && !raf) raf = requestAnimationFrame(frame); }
    place();
    window.addEventListener("resize", function () { place(); go(); });
    visible(stage, function (v) { on = v; if (!v) hide(); go(); });
    go();
  })();
})();
