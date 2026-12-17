(function () {
  "use strict";
  var KEY = "age_verified_18";
  var cfg = window.SITE_CONFIG || { links: {}, admaxAdultTag: "" };
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function verified() {
    try { return localStorage.getItem(KEY) === "yes"; } catch (e) { return false; }
  }
  function showGate() {
    var gate = document.createElement("div");
    gate.id = "agegate";
    gate.setAttribute("role", "dialog");
    gate.setAttribute("aria-modal", "true");
    gate.setAttribute("aria-label", "年齢確認");
    gate.innerHTML =
      '<div class="box">' +
      '<span class="badge18">18歳以上向け</span>' +
      '<div class="sign">ナイト<span>セレクト</span>便</div>' +
      "<h2>年齢確認</h2>" +
      "<p>このサイトは成人向けコンテンツ（18歳以上向け）の紹介サイトです。<br>18歳未満の方、高校生の方はご利用いただけません。</p>" +
      "<p>あなたは18歳以上ですか？</p>" +
      '<div class="actions">' +
      '<button class="btn" id="age-yes" type="button">はい、18歳以上です</button>' +
      '<a class="exit" href="https://www.google.com/">いいえ、退出する</a>' +
      "</div></div>";
    document.body.appendChild(gate);
    document.body.style.overflow = "hidden";
    var yes = document.getElementById("age-yes");
    yes.focus();
    yes.addEventListener("click", function () {
      try { localStorage.setItem(KEY, "yes"); } catch (e) {}
      document.body.style.overflow = "";
      document.dispatchEvent(new Event("age-verified"));
      if (reduced) { gate.remove(); return; }
      gate.classList.add("leaving");
      setTimeout(function () { gate.remove(); }, 470);
    });
  }
  if (!verified()) {
    if (document.body) showGate();
    else document.addEventListener("DOMContentLoaded", showGate);
  }

  document.addEventListener("DOMContentLoaded", function () {
    var page = (location.pathname.split("/").pop() || "index.html");
    if (page === "") page = "index.html";

    /* 現在地表示（ヘッダー＋下部ナビ） */
    document.querySelectorAll("nav.main a, .bottomnav a").forEach(function (a) {
      if (a.getAttribute("href") === page) a.setAttribute("aria-current", "page");
    });

    /* ヘッダーの影＋上へ戻る */
    var header = document.querySelector("header.site");
    var totop = null;
    var ticking = false;
    window.addEventListener("scroll", function () {
      if (ticking) return; ticking = true;
      requestAnimationFrame(function () {
        var y = window.scrollY;
        if (header) header.classList.toggle("scrolled", y > 8);
        
        ticking = false;
      });
    }, { passive: true });

    /* アフィリエイトリンク差し替え（未設定は非表示） */
    document.querySelectorAll("[data-aff]").forEach(function (el) {
      var url = cfg.links[el.getAttribute("data-aff")];
      if (url) {
        el.setAttribute("href", url);
        el.setAttribute("rel", "sponsored nofollow noopener noreferrer");
        el.setAttribute("target", "_blank");
      } else {
        el.style.display = "none";
        if (el.parentElement && el.parentElement.tagName === "TD") {
          el.parentElement.appendChild(document.createTextNode("—"));
        }
      }
    });

    /* 今日の日付（セール確認用・実日付のみ） */
    document.querySelectorAll("[data-today]").forEach(function (el) {
      var d = new Date();
      var w = "日月火水木金土"[d.getDay()];
      el.textContent = "今日は " + (d.getMonth() + 1) + "月" + d.getDate() + "日（" + w + "）— セールは日替わりで入れ替わることがあります";
    });

    /* ジャンル絞り込み */
    var chips = document.querySelectorAll(".chip[data-filter]");
    if (chips.length) {
      chips.forEach(function (chip) {
        chip.addEventListener("click", function () {
          chips.forEach(function (c) { c.setAttribute("aria-pressed", "false"); });
          chip.setAttribute("aria-pressed", "true");
          var f = chip.getAttribute("data-filter");
          document.querySelectorAll("[data-cat]").forEach(function (card) {
            var show = f === "all" || (card.getAttribute("data-cat") || "").split(" ").indexOf(f) !== -1;
            card.classList.toggle("hide", !show);
            if (show) card.classList.add("in");
          });
        });
      });
    }

    /* セール確認チェックリスト（保存つき） */
    var checks = document.querySelectorAll(".check input[type=checkbox][data-check]");
    if (checks.length) {
      var bar = document.querySelector(".progress i");
      var saved = {};
      try { saved = JSON.parse(localStorage.getItem("sale_checks") || "{}"); } catch (e) {}
      function render() {
        var done = 0;
        checks.forEach(function (c) {
          c.checked = !!saved[c.getAttribute("data-check")];
          c.closest(".check").classList.toggle("done", c.checked);
          if (c.checked) done++;
        });
        if (bar) bar.style.width = (done / checks.length * 100) + "%";
      }
      checks.forEach(function (c) {
        c.addEventListener("change", function () {
          saved[c.getAttribute("data-check")] = c.checked;
          try { localStorage.setItem("sale_checks", JSON.stringify(saved)); } catch (e) {}
          render();
        });
      });
      render();
    }

    /* 月額 vs 単品 診断 */
    var quiz = document.querySelector("[data-quiz]");
    if (quiz) {
      var answers = {};
      quiz.querySelectorAll(".chip[data-q]").forEach(function (chip) {
        chip.addEventListener("click", function () {
          var q = chip.getAttribute("data-q");
          quiz.querySelectorAll('.chip[data-q="' + q + '"]').forEach(function (c) {
            c.setAttribute("aria-pressed", "false");
          });
          chip.setAttribute("aria-pressed", "true");
          answers[q] = chip.getAttribute("data-v");
          if (Object.keys(answers).length < 3) return;
          var score = 0;
          if (answers.freq === "many") score += 2; else if (answers.freq === "mid") score += 1;
          if (answers.style === "browse") score += 2; else if (answers.style === "mix") score += 1;
          if (answers.new === "later") score += 1;
          var box = quiz.querySelector(".quiz-result");
          var msg = score >= 4
            ? "<strong>月額見放題向き</strong>です。見る本数が多く、幅広く探すタイプは単品購入より割安になりやすい傾向があります。下の比較表で条件を確認してください。"
            : score >= 2
            ? "<strong>併用向き</strong>です。月額で広く見て、本当に欲しい新作だけ単品購入（セール待ち）がバランスの良い使い方です。"
            : "<strong>単品購入向き</strong>です。見る本数が絞れているなら、お気に入り登録してセールとポイント還元を待つ買い方がおすすめです。";
          box.innerHTML = msg;
          box.classList.add("show");
        });
      });
    }

    /* 来店スタンプ（回遊の記録） */
    var stampBox = document.querySelector("[data-stamps]");
    var visited = [];
    try { visited = JSON.parse(localStorage.getItem("visited_pages") || "[]"); } catch (e) {}
    if (visited.indexOf(page) === -1) {
      visited.push(page);
      try { localStorage.setItem("visited_pages", JSON.stringify(visited)); } catch (e) {}
    }
    if (stampBox) {
      stampBox.querySelectorAll(".stamp[data-page]").forEach(function (s) {
        if (visited.indexOf(s.getAttribute("data-page")) !== -1) s.classList.add("got");
      });
    }

    /* 広告（年齢確認が済むまで読み込まない） */
    var adsLoaded = false;
    function loadAds() {
      if (adsLoaded) return;
      adsLoaded = true;
      /* ExoClick 300x250（ページ上部寄りの1枠） */
      if (cfg.exoclickZoneId) {
        document.querySelectorAll("[data-exoclick]").forEach(function (slot) {
          slot.innerHTML = '<span class="adlabel">広告</span>';
          var ins = document.createElement("ins");
          ins.className = "eas6a97888e10";
          ins.setAttribute("data-zoneid", cfg.exoclickZoneId);
          slot.appendChild(ins);
          var s = document.createElement("script");
          s.async = true;
          s.type = "application/javascript";
          s.src = "https://a.magsrv.com/ad-provider.js";
          s.onload = function () {
            (window.AdProvider = window.AdProvider || []).push({ serve: {} });
          };
          slot.appendChild(s);
          /* 配信がなければ大きな空白を残さない */
          setTimeout(function () {
            if (ins.offsetHeight > 100 || ins.querySelector("iframe,img,a")) {
              slot.classList.add("filled");
            } else {
              slot.classList.add("empty");
            }
          }, 5000);
        });
      }
      if (!cfg.admaxAdultTag) return;
      document.querySelectorAll("[data-admax]").forEach(function (slot) {
        slot.innerHTML = '<span class="adlabel">広告</span>';
        var frame = document.createElement("iframe");
        frame.width = "320"; frame.height = "50";
        frame.title = "広告";
        frame.setAttribute("scrolling", "no");
        frame.style.cssText = "border:0;max-width:100%;display:block;margin:0 auto";
        frame.srcdoc =
          '<!DOCTYPE html><html><head><meta charset="utf-8">' +
          "<style>body{margin:0;padding:0;text-align:center;overflow:hidden}</style>" +
          "</head><body>" + cfg.admaxAdultTag + "</body></html>";
        slot.appendChild(frame);
      });
    }
    if (verified()) loadAds();
    else document.addEventListener("age-verified", loadAds);
  });
})();
