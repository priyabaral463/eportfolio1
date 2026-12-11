/* Demos for the CET138 ePortfolio. Each block runs only if its page has the matching elements. */
(function () {
  "use strict";
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };

  /* ---------- Full stack: fake server + localStorage "database" ---------- */
  var noteForm = $("#noteForm");
  if (noteForm) {
    var KEY = "cet138-notes";
    var db = {
      read: function () { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } },
      write: function (rows) { try { localStorage.setItem(KEY, JSON.stringify(rows)); } catch (e) { /* storage blocked */ } }
    };
    var fakeServer = {
      post: function (body) {
        var text = (body.text || "").trim();
        if (!text) return { status: 400, json: { error: "Text is required" } };
        var rows = db.read();
        var row = { id: rows.length ? rows[rows.length - 1].id + 1 : 1, text: text };
        rows.push(row);
        db.write(rows);
        return { status: 201, json: row };
      },
      get: function () { return { status: 200, json: db.read() }; },
      remove: function (id) {
        var rows = db.read();
        var left = rows.filter(function (r) { return r.id !== id; });
        if (left.length === rows.length) return { status: 404, json: { error: "Not found" } };
        db.write(left);
        return { status: 200, json: { deleted: id } };
      }
    };
    var log = $("#flowLog"), list = $("#noteList"), input = $("#noteText");

    var addLog = function (text, cls) {
      var first = log.querySelector(".muted");
      if (first) log.innerHTML = "";
      var li = document.createElement("li");
      li.textContent = text;
      if (cls) li.className = cls;
      log.appendChild(li);
    };
    var draw = function () {
      var rows = fakeServer.get().json;
      list.innerHTML = "";
      if (!rows.length) {
        var empty = document.createElement("li");
        empty.className = "muted";
        empty.textContent = "No rows yet.";
        list.appendChild(empty);
      }
      rows.forEach(function (r) {
        var li = document.createElement("li");
        var id = document.createElement("span");
        id.className = "id";
        id.textContent = "#" + r.id;
        li.appendChild(id);
        li.appendChild(document.createTextNode(r.text));
        var del = document.createElement("button");
        del.type = "button";
        del.className = "btn btn-link btn-sm text-danger p-0 ms-2 note-del";
        del.textContent = "Delete";
        del.setAttribute("data-id", r.id);
        del.setAttribute("aria-label", "Delete note " + r.id);
        li.appendChild(del);
        list.appendChild(li);
      });
    };

    noteForm.addEventListener("submit", function (e) {
      e.preventDefault();
      log.innerHTML = "";
      var body = { text: input.value };
      addLog("Browser: sending POST /notes with " + JSON.stringify(body));
      addLog("Server: route found, validating the text");
      var res = fakeServer.post(body);
      if (res.status === 201) {
        input.classList.remove("is-invalid");
        addLog("Database: saved row #" + res.json.id);
        addLog("Server: replying " + res.status + " Created");
        addLog("Browser: redrawing the list");
        input.value = "";
      } else {
        input.classList.add("is-invalid");
        addLog("Server: replying " + res.status + " Bad Request (" + res.json.error + ")", "err");
      }
      draw();
    });
    list.addEventListener("click", function (e) {
      var id = e.target.getAttribute && e.target.getAttribute("data-id");
      if (!id) return;
      id = Number(id);
      log.innerHTML = "";
      addLog("Browser: sending DELETE /notes/" + id);
      addLog("Server: route found, looking for row #" + id);
      var res = fakeServer.remove(id);
      addLog("Database: row #" + id + (res.status === 200 ? " deleted" : " not found"));
      addLog("Server: replying " + res.status + (res.status === 200 ? " OK" : " Not Found"), res.status === 200 ? "" : "err");
      addLog("Browser: redrawing the list");
      draw();
    });
    $("#clearNotes").addEventListener("click", function () { db.write([]); draw(); });
    draw();
  }

  /* ---------- HTML: semantic page map ---------- */
  var pmInfo = $("#pmInfo");
  if (pmInfo) {
    var info = {
      header: "<header>: introductory content or the top of a page. It often holds the logo and the main heading.",
      nav: "<nav>: a group of links for moving around the site. Screen readers can jump straight to it.",
      article: "<article>: a self-contained piece of content that would make sense on its own, like a blog post.",
      aside: "<aside>: content related to the main content but not essential to it, such as a sidebar or tip.",
      footer: "<footer>: closing information such as copyright, contact details or related links."
    };
    $$(".pm").forEach(function (btn) {
      btn.addEventListener("click", function () {
        $$(".pm").forEach(function (b) { b.classList.remove("on"); });
        btn.classList.add("on");
        pmInfo.textContent = info[btn.dataset.tag];
      });
    });
  }

  /* ---------- HTML: built-in validation form ---------- */
  var htmlForm = $("#htmlForm");
  if (htmlForm) {
    htmlForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var msg = $("#htmlFormMsg");
      if (htmlForm.checkValidity()) {
        msg.textContent = "All checks passed.";
        msg.className = "ms-2 small text-success";
      } else {
        msg.textContent = "";
        htmlForm.reportValidity();
      }
    });
  }

  /* ---------- CSS: box model ---------- */
  var bmBox = $("#bmBox");
  if (bmBox) {
    var bm = function () {
      var m = $("#bmMargin").value, b = $("#bmBorder").value, p = $("#bmPadding").value;
      var sizing = $("#bmSizing").checked ? "border-box" : "content-box";
      $("#bmMarginV").textContent = m;
      $("#bmBorderV").textContent = b;
      $("#bmPaddingV").textContent = p;
      bmBox.style.margin = m + "px";
      bmBox.style.borderWidth = b + "px";
      bmBox.style.padding = p + "px";
      bmBox.style.boxSizing = sizing;
      var width = sizing === "border-box" ? 160 : 160 + 2 * p + 2 * b;
      $("#bmTotal").textContent = "Visible box width: " + width + "px. Space it takes up with margin: " + (width + 2 * m) + "px.";
      $("#bmCode").textContent = ".box {\n  width: 160px;\n  padding: " + p + "px;\n  border: " + b + "px solid;\n  margin: " + m + "px;\n  box-sizing: " + sizing + ";\n}";
    };
    $$("#bmMargin, #bmBorder, #bmPadding, #bmSizing").forEach(function (el) { el.addEventListener("input", bm); });
    bm();
  }

  /* ---------- CSS: flexbox ---------- */
  var fxBox = $("#fxBox");
  if (fxBox) {
    var fx = function () {
      var d = $("#fxDir").value, j = $("#fxJust").value, a = $("#fxAlign").value, g = $("#fxGap").value;
      fxBox.style.flexDirection = d;
      fxBox.style.justifyContent = j;
      fxBox.style.alignItems = a;
      fxBox.style.gap = g + "px";
      $("#fxGapV").textContent = g;
      $("#fxCode").textContent = ".container {\n  display: flex;\n  flex-direction: " + d + ";\n  justify-content: " + j + ";\n  align-items: " + a + ";\n  gap: " + g + "px;\n}";
    };
    $$("#fxDir, #fxJust, #fxAlign, #fxGap").forEach(function (el) { el.addEventListener("input", fx); });
    fx();
  }

  /* ---------- CSS: media query readout ---------- */
  var mqState = $("#mqState");
  if (mqState) {
    var mqWidth = $("#mqWidth");
    var mq = function () {
      var w = window.innerWidth;
      mqState.textContent = w >= 992 ? "Desktop layout (min-width: 992px)" : w >= 576 ? "Tablet layout (min-width: 576px)" : "Mobile layout (base style)";
      mqWidth.textContent = "Window width: " + w + "px";
    };
    window.addEventListener("resize", mq);
    mq();
  }

  /* ---------- CSS: variables ---------- */
  var varDemo = $("#varDemo");
  if (varDemo) {
    $$("#swatches .swatch").forEach(function (s, i) {
      if (i === 0) s.classList.add("on");
      s.addEventListener("click", function () {
        $$("#swatches .swatch").forEach(function (x) { x.classList.remove("on"); });
        s.classList.add("on");
        varDemo.style.setProperty("--demo-accent", s.dataset.c);
      });
    });
  }

  /* ---------- Bootstrap: grid layouts ---------- */
  var gridOut = $("#gridOut");
  if (gridOut) {
    var showGrid = function (layout) {
      var cols = layout.split(",").map(Number);
      gridOut.innerHTML = cols.map(function (n) { return '<div class="col-md-' + n + '"><div>col-md-' + n + "</div></div>"; }).join("");
      $("#gridCode").textContent = '<div class="row">\n' + cols.map(function (n) { return '  <div class="col-md-' + n + '">...</div>'; }).join("\n") + "\n</div>";
    };
    $$("#gridBtns button").forEach(function (btn) {
      btn.addEventListener("click", function () {
        $$("#gridBtns button").forEach(function (b) { b.classList.remove("active"); });
        btn.classList.add("active");
        showGrid(btn.dataset.l);
      });
    });
    showGrid("4,4,4");
  }

  /* ---------- HTML: live editor ---------- */
  var liveHtml = $("#liveHtml");
  if (liveHtml) {
    var livePreview = $("#livePreview");
    var showLive = function () { livePreview.srcdoc = '<body style="font-family:sans-serif;margin:12px">' + liveHtml.value; };
    liveHtml.addEventListener("input", showLive);
    showLive();
  }

  /* ---------- Bootstrap: utility playground ---------- */
  var utBox = $("#utBox");
  if (utBox) {
    var ut = function () {
      var cls = ["#utPad", "#utRound", "#utShadow", "#utBg", "#utAlign"].map(function (s) { return $(s).value; }).filter(Boolean).join(" ");
      utBox.className = cls;
      $("#utCode").textContent = '<div class="' + cls + '">\n  Utility classes\n</div>';
    };
    $$("#utPad, #utRound, #utShadow, #utBg, #utAlign").forEach(function (el) { el.addEventListener("input", ut); });
    ut();
  }

  /* ---------- JavaScript: to-do app ---------- */
  var todoForm = $("#todoForm");
  if (todoForm) {
    var TKEY = "cet138-todos";
    var todos = [];
    try { todos = JSON.parse(localStorage.getItem(TKEY)) || []; } catch (e) { todos = []; }
    var todoList = $("#todoList"), todoInput = $("#todoInput"), todoCount = $("#todoCount");
    var saveTodos = function () { try { localStorage.setItem(TKEY, JSON.stringify(todos)); } catch (e) { /* storage blocked */ } };
    var renderTodos = function () {
      todoList.innerHTML = "";
      todos.forEach(function (t, i) {
        var li = document.createElement("li");
        li.className = "list-group-item d-flex align-items-center gap-2";
        var box = document.createElement("input");
        box.type = "checkbox";
        box.className = "form-check-input";
        box.id = "todo" + i;
        box.checked = t.done;
        box.addEventListener("change", function () { todos[i].done = box.checked; saveTodos(); renderTodos(); });
        var label = document.createElement("label");
        label.htmlFor = box.id;
        label.textContent = t.text;
        if (t.done) label.className = "done";
        li.appendChild(box);
        li.appendChild(label);
        todoList.appendChild(li);
      });
      var left = todos.filter(function (t) { return !t.done; }).length;
      todoCount.textContent = todos.length ? left + " of " + todos.length + " tasks left" : "No tasks yet. Add one above.";
    };
    todoForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var text = todoInput.value.trim();
      if (!text) { todoInput.classList.add("is-invalid"); return; }
      todoInput.classList.remove("is-invalid");
      todos.push({ text: text, done: false });
      todoInput.value = "";
      saveTodos();
      renderTodos();
    });
    $("#todoClear").addEventListener("click", function () {
      todos = todos.filter(function (t) { return !t.done; });
      saveTodos();
      renderTodos();
    });
    renderTodos();
  }

  /* ---------- JavaScript: counter ---------- */
  var count = $("#count");
  if (count) {
    var n = 0;
    var msg = $("#countMsg");
    var render = function () {
      count.textContent = n;
      msg.textContent = n === 0 ? "" : n > 0 ? "positive" : "negative";
    };
    $("#incBtn").addEventListener("click", function () { n++; render(); });
    $("#decBtn").addEventListener("click", function () { n--; render(); });
    $("#resetBtn").addEventListener("click", function () { n = 0; render(); });
    count.addEventListener("keydown", function (e) {
      if (e.key === "ArrowUp") { e.preventDefault(); n++; render(); }
      if (e.key === "ArrowDown") { e.preventDefault(); n--; render(); }
    });
    render();
  }

  /* ---------- JavaScript: array methods ---------- */
  var numIn = $("#numIn");
  if (numIn) {
    var chips = function (arr) {
      return arr.length ? arr.map(function (x) { return '<span class="chip">' + x + "</span>"; }).join(" ") : '<span class="muted">(empty)</span>';
    };
    var arrOut = $("#arrOut");
    var run = function () {
      var nums = numIn.value.split(",").map(function (s) { return s.trim(); }).filter(function (s) { return s !== ""; }).map(Number).filter(function (x) { return !isNaN(x); });
      var sum = nums.reduce(function (a, b) { return a + b; }, 0);
      var rows = [
        ["Numbers", chips(nums)],
        ["map(n => n * 2)", chips(nums.map(function (x) { return x * 2; }))],
        ["filter(n => n % 2 === 0)", chips(nums.filter(function (x) { return x % 2 === 0; }))],
        ["reduce (sum)", '<span class="chip">' + sum + "</span>"],
        ["sort, smallest first", chips(nums.slice().sort(function (a, b) { return a - b; }))]
      ];
      arrOut.innerHTML = rows.map(function (r) { return '<div class="col-12"><span class="mini">' + r[0] + "</span><br>" + r[1] + "</div>"; }).join("");
    };
    numIn.addEventListener("input", run);
    run();
  }

  /* ---------- JavaScript: sign-up validation ---------- */
  var signup = $("#signup");
  if (signup) {
    var user = $("#suUser"), pass = $("#suPass"), suMsg = $("#suMsg");
    var mark = function (el, ok) { el.classList.toggle("is-valid", ok); el.classList.toggle("is-invalid", !ok); return ok; };
    signup.addEventListener("submit", function (e) {
      e.preventDefault();
      var u = mark(user, /^[A-Za-z0-9]{3,12}$/.test(user.value));
      var p = mark(pass, pass.value.length >= 8 && /\d/.test(pass.value));
      suMsg.textContent = u && p ? "Looks good. (Nothing was sent.)" : "Please fix the highlighted fields.";
      suMsg.className = "small ms-2 " + (u && p ? "text-success" : "text-danger");
    });
  }

  /* ---------- JavaScript: fetch ---------- */
  var fetchBtn = $("#fetchBtn");
  if (fetchBtn) {
    fetchBtn.addEventListener("click", async function () {
      var out = $("#fetchOut");
      out.textContent = "Loading...";
      try {
        var res = await fetch("https://jsonplaceholder.typicode.com/users?_limit=3");
        if (!res.ok) throw new Error("Server said " + res.status);
        var users = await res.json();
        out.innerHTML = "";
        var ul = document.createElement("ul");
        users.forEach(function (u) {
          var li = document.createElement("li");
          li.textContent = u.name + " (" + u.email + ")";
          ul.appendChild(li);
        });
        out.appendChild(ul);
      } catch (err) {
        var sample = [
          { name: "Leanne Graham", email: "sincere@april.biz" },
          { name: "Ervin Howell", email: "shanna@melissa.tv" },
          { name: "Clementine Bauch", email: "nathan@yesenia.net" }
        ];
        out.innerHTML = "";
        var note = document.createElement("p");
        note.className = "text-secondary mb-1";
        note.textContent = "Could not reach the server (" + err.message + "). Showing built-in sample data instead:";
        out.appendChild(note);
        var ul2 = document.createElement("ul");
        sample.forEach(function (u) {
          var li = document.createElement("li");
          li.textContent = u.name + " (" + u.email + ")";
          ul2.appendChild(li);
        });
        out.appendChild(ul2);
      }
    });
  }

  /* ---------- Databases: SQL query builder ---------- */
  var sqlOut = $("#sqlOut");
  if (sqlOut) {
    var students = [
      { id: 1, name: "Aisha", year: 1, mark: 72 }, { id: 2, name: "Ben", year: 2, mark: 58 },
      { id: 3, name: "Chen", year: 2, mark: 81 }, { id: 4, name: "Dev", year: 1, mark: 65 },
      { id: 5, name: "Elena", year: 3, mark: 90 }, { id: 6, name: "Farid", year: 3, mark: 47 },
      { id: 7, name: "Grace", year: 2, mark: 76 }
    ];
    var runSql = function () {
      var year = $("#sqlYear").value, order = $("#sqlOrder").value.split(" ");
      var q = "SELECT name, year, mark FROM students";
      var rows = students.slice();
      if (year !== "all") { q += " WHERE year = " + year; rows = rows.filter(function (r) { return r.year === Number(year); }); }
      q += " ORDER BY " + order[0] + " " + order[1] + ";";
      rows.sort(function (a, b) {
        var r = order[0] === "name" ? a.name.localeCompare(b.name) : a.mark - b.mark;
        return order[1] === "DESC" ? -r : r;
      });
      $("#sqlQuery").textContent = q;
      var html = '<table class="table table-sm table-bordered mb-0"><thead><tr><th>name</th><th>year</th><th>mark</th></tr></thead><tbody>';
      rows.forEach(function (r) { html += "<tr><td>" + r.name + "</td><td>" + r.year + "</td><td>" + r.mark + "</td></tr>"; });
      sqlOut.innerHTML = html + "</tbody></table><p class=\"small mt-1 mb-0\">" + rows.length + " row(s) returned.</p>";
    };
    $("#sqlYear").addEventListener("input", runSql);
    $("#sqlOrder").addEventListener("input", runSql);
    runSql();
  }
})();
