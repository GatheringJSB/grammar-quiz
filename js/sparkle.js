// 클릭/터치한 곳에서 지팡이를 휘두른 듯 반짝이는 효과
(function () {
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) return;
  var COLORS = ["#fff3b0", "#ffd86b", "#ffffff", "#f6b8ff", "#9fd8ff"];

  function spark(x, y, dx, dy, size, color, delay, life, glyph) {
    var s = document.createElement("span");
    s.textContent = glyph;
    s.setAttribute("aria-hidden", "true");
    s.style.cssText = "position:fixed;left:" + x + "px;top:" + y + "px;pointer-events:none;z-index:99999;" +
      "line-height:1;font-size:" + size + "px;color:" + color + ";text-shadow:0 0 6px " + color + ",0 0 12px #ffd86b;" +
      "transform:translate(-50%,-50%);will-change:transform,opacity;";
    document.body.appendChild(s);
    var a = s.animate([
      { transform: "translate(-50%,-50%) scale(0.2) rotate(0deg)", opacity: 0 },
      { transform: "translate(calc(-50% + " + dx * 0.4 + "px),calc(-50% + " + dy * 0.4 + "px)) scale(1.1) rotate(90deg)", opacity: 1, offset: 0.3 },
      { transform: "translate(calc(-50% + " + dx + "px),calc(-50% + " + dy + "px)) scale(0.1) rotate(220deg)", opacity: 0 }
    ], { duration: life, delay: delay, easing: "ease-out", fill: "both" });
    a.onfinish = function () { s.remove(); };
  }

  function burst(x, y) {
    // 클릭한 곳을 중심으로 동그랗게 퍼지는 반짝임 (안쪽 링 + 바깥 링)
    var n = 12;
    for (var i = 0; i < n; i++) {
      var ang = (i / n) * Math.PI * 2;
      spark(x, y, Math.cos(ang) * 46, Math.sin(ang) * 46,
        11 + Math.random() * 5, COLORS[i % COLORS.length], 0, 650, "✦");
    }
    for (var j = 0; j < n; j++) {
      var a2 = ((j + 0.5) / n) * Math.PI * 2;
      spark(x, y, Math.cos(a2) * 74, Math.sin(a2) * 74,
        7 + Math.random() * 4, COLORS[j % COLORS.length], 70, 750, Math.random() < 0.5 ? "✧" : "·");
    }
    spark(x, y, 0, 0, 22, "#fff3b0", 0, 450, "✺");
  }

  document.addEventListener("pointerdown", function (e) { burst(e.clientX, e.clientY); }, { passive: true });
})();
