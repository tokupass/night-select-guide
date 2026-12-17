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
      document.dispatchEvent(new Event("age-verified"));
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
        // リンク未設定の導線は表示しない
        el.style.display = "none";
        if (el.parentElement && el.parentElement.tagName === "TD") {
          el.parentElement.appendChild(document.createTextNode("—"));
        }
      }
    });

    // ---- 忍者AdMax成人向け枠 ----
    // document.write依存のタグでも表示できるようiframe srcdocで読み込む。
    // 年齢確認が済むまでは広告を読み込まない。
    var adsLoaded = false;
    function loadAds() {
      if (adsLoaded || !cfg.admaxAdultTag) return;
      adsLoaded = true;
      document.querySelectorAll("[data-admax]").forEach(function (slot) {
        slot.innerHTML = '<span class="adlabel">広告</span>';
        var frame = document.createElement("iframe");
        frame.width = "320";
        frame.height = "50";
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
