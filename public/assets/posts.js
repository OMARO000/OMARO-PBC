/* Connect: the latest six posts, from posts.json (Bluesky added daily, X and LinkedIn by hand)
   and connect-posts.json (posts marked for Connect when they're approved). */
(function () {
  var box = document.getElementById("posts"); if (!box) return;
  var HOME = {
    x: function (h) { return "https://x.com/" + h; },
    bluesky: function (h) { return "https://bsky.app/profile/" + h; },
    linkedin: function () { return "https://linkedin.com/company/omaro"; }
  };
  function get(url) { return fetch(url, { cache: "no-cache" }).then(function (r) { return r.json(); }).then(function (d) { return Array.isArray(d.posts) ? d.posts : []; }).catch(function () { return []; }); }
  function key(t) { return String(t).replace(/\s+/g, " ").trim().toLowerCase(); }
  function fromConnect(p) {
    var net = String(p.network || ""), handle = String(p.handle || ""), home = HOME[net.toLowerCase()];
    var founder = p.by && p.by !== "OMARO";
    var url = home && handle && !(founder && net.toLowerCase() === "linkedin") ? home(encodeURIComponent(handle.replace(/^@/, ""))) : "";
    return { platform: (founder ? p.by + " · " : "") + net, handle: handle, url: url, date: String(p.at || ""), text: p.text };
  }
  Promise.all([get("/posts.json"), get("/connect-posts.json")]).then(function (lists) {
    var seen = {};
    lists[0].concat(lists[1].map(fromConnect)).filter(function (p) {
      var k = key(p.text || ""); if (!k || seen[k] || isNaN(new Date(p.date))) return false; seen[k] = true; return true;
    }).sort(function (a, b) { return a.date < b.date ? 1 : -1; }).slice(0, 6).forEach(function (p) {
      var card = document.createElement(p.url ? "a" : "div"); card.className = "post";
      if (p.url) { card.href = p.url; card.style.textDecoration = "none"; }
      var who = document.createElement("div"); who.className = "who";
      var when = new Date(p.date.length === 10 ? p.date + "T12:00:00Z" : p.date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
      who.textContent = [p.platform, p.handle, when].filter(Boolean).join(" · ");
      var t = document.createElement("p"); t.textContent = p.text;
      card.appendChild(who); card.appendChild(t);
      if (p.url) { var more = document.createElement("span"); more.className = "small link arrow"; more.textContent = "View post"; card.appendChild(more); }
      box.appendChild(card);
    });
  });
})();
