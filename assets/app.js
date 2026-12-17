(function () {
  "use strict";
  var KEY = "age_verified_18";
  var cfg = window.SITE_CONFIG || { links: {}, admaxAdultTag: "" };

  // ---- 年齢確認ゲート ----
  function verified() {
    try { return localStorage.getItem(KEY) === "yes"; } catch (e) { return false; }
  }
  function showGate() {
    var gate = document.createElement("div");
    gate.id = "agegate";
    gate.setAttribute("role", "dialog");
    gate.setAttribute("aria-modal", "true");
    gate.innerHTML =
      '<div class="box">' +
      '<span class="badge18">18歳以上向け</span>' +
      "<h2>年齢確認</h2>" +
      "<p>このサイトは成人向けコンテンツ（18歳以上向け）の紹介サイトです。<br>18歳未満の方、高校生の方はご利用いただけません。</p>" +
      "<p>あなたは18歳以上ですか？</p>" +
      '<div class="actions">' +
      '<button class="btn" id="age-yes" type="button">はい、18歳以上です</button>' +
      '<a class="exit" href="https://www.google.com/">いいえ、退出する</a>' +
      "</div></div>";
    document.body.appendChild(gate);
    document.body.style.overflow = "hidden";
    document.getElementById("age-yes").addEventListener("click", function () {
      try { localStorage.setItem(KEY, "yes"); } catch (e) {}
      gate.remove();
      document.body.style.overflow = "";
    });
  }
  if (!verified()) {
    if (document.body) showGate();
    else document.addEventListener("DOMContentLoaded", showGate);
  }

  // ---- アフィリエイトリンク差し替え ----
  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll("[data-aff]").forEach(function (el) {
      var url = cfg.links[el.getAttribute("data-aff")];
      if (url) {
        el.setAttribute("href", url);
        el.setAttribute("rel", "sponsored nofollow noopener noreferrer");
        el.setAttribute("target", "_blank");
      } else {
        el.classList.add("disabled");
        el.setAttribute("aria-disabled", "true");
        el.textContent = "準備中（審査完了後に公開）";
      }
    });

    // ---- 忍者AdMax成人向け枠 ----
    document.querySelectorAll("[data-admax]").forEach(function (slot) {
      if (cfg.admaxAdultTag) {
        slot.innerHTML = '<span class="adlabel">広告</span>' + cfg.admaxAdultTag;
      }
    });
  });
})();
