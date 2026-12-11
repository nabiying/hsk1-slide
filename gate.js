/* Cổng mật khẩu chung (chỉ là khóa phía trình duyệt, không phải bảo mật tuyệt đối).
   Chỉ lưu mã băm SHA-256 của mật khẩu, không lưu mật khẩu. */
(function () {
  var HASH = "8dbcdef8711094cbcdbba77553be32b6c9c617a902c2196cce4d81ed63152915";
  var KEY = "hsk1-site-ok";

  var CONFIGURED = /^[0-9a-f]{64}$/.test(HASH);
  if (CONFIGURED && sessionStorage.getItem(KEY) === HASH) return;

  function hex(buf) {
    return Array.prototype.map.call(new Uint8Array(buf), function (b) {
      return ("0" + b.toString(16)).slice(-2);
    }).join("");
  }

  function build() {
    var css = document.createElement("style");
    css.textContent =
      "#gate{position:fixed;inset:0;z-index:99999;background:#fff8e1;display:flex;align-items:center;justify-content:center;font-family:'Segoe UI',Arial,sans-serif;padding:1rem}" +
      "#gate .box{background:#fff;padding:1.4rem;border-radius:14px;border:1px solid #e8d9a8;width:min(340px,92vw);text-align:center;color:#3b3320}" +
      "#gate h2{margin:.2rem 0 .6rem;font-size:1.3rem}" +
      "#gate input{width:100%;padding:.6rem;font-size:1.05rem;margin:.6rem 0;border:1px solid #e8d9a8;border-radius:8px;box-sizing:border-box}" +
      "#gate button{padding:.55rem 1.4rem;border-radius:999px;border:1px solid #5eb08d;background:#7fc8a9;font-size:1rem;color:#1d3b2e;cursor:pointer}" +
      "#gate .err{color:#b5483f;min-height:1.2em;font-size:.9rem;margin-top:.3rem}";
    document.head.appendChild(css);

    var g = document.createElement("div");
    g.id = "gate";
    g.innerHTML =
      '<div class="box"><h2>HSK1 · Hoa ngữ DingDing</h2>' +
      '<div>Nhập mật khẩu để xem slide</div>' +
      '<input id="gate-pw" type="password" autocomplete="current-password" placeholder="Mật khẩu">' +
      '<button id="gate-go">Vào xem</button><div class="err" id="gate-err"></div></div>';
    document.body.appendChild(g);

    var input = document.getElementById("gate-pw");
    var err = document.getElementById("gate-err");

    function check() {
      if (!CONFIGURED) { err.textContent = "Trang chưa được đặt mật khẩu."; return; }
      var pw = input.value;
      if (!pw) { err.textContent = "Nhập mật khẩu."; return; }
      crypto.subtle.digest("SHA-256", new TextEncoder().encode(pw)).then(function (d) {
        if (hex(d) === HASH) {
          sessionStorage.setItem(KEY, HASH);
          g.remove();
        } else {
          err.textContent = "Mật khẩu chưa đúng.";
          input.select();
        }
      });
    }

    document.getElementById("gate-go").addEventListener("click", check);
    input.addEventListener("keydown", function (e) { if (e.key === "Enter") check(); });
    input.focus();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", build);
  } else {
    build();
  }
})();
