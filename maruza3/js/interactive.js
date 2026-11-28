/* Buildless, offline activities for lecture 3. Inputs stay in this page. */
(() => {
  "use strict";

  const ru = document.documentElement.lang.startsWith("ru");
  const t = (uz, russian) => ru ? russian : uz;
  const mono = text => element("code", "", text);

  function element(tag, className = "", text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function button(text, action) {
    const control = element("button", "lab-button", text);
    control.type = "button";
    if (action) control.dataset.action = action;
    return control;
  }

  function heading(host, title, instructions) {
    const titleNode = element("h3", "lab-heading", title);
    titleNode.id = "lab-" + host.dataset.lab + "-title";
    host.setAttribute("role", "group");
    host.setAttribute("aria-labelledby", titleNode.id);
    host.append(titleNode);
    if (instructions) host.append(element("p", "lab-help", instructions));
  }

  function field(id, labelText, value) {
    const label = element("label", "lab-field");
    label.htmlFor = id;
    const input = element("input");
    input.id = id;
    input.type = "text";
    input.autocomplete = "off";
    input.spellcheck = false;
    input.setAttribute("autocapitalize", "off");
    input.value = value;
    label.append(element("span", "lab-field-label", labelText), input);
    return {label, input};
  }

  function live(className = "lab-feedback") {
    const node = element("div", className);
    node.setAttribute("role", "status");
    node.setAttribute("aria-atomic", "true");
    return node;
  }

  function presets(values, input) {
    const group = element("div", "lab-presets");
    group.setAttribute("role", "group");
    group.setAttribute("aria-label", t("Misollar", "Примеры"));
    for (const value of values) {
      const choice = button(value);
      choice.addEventListener("click", () => {
        input.value = value;
        input.dispatchEvent(new Event("input", {bubbles: true}));
      });
      group.append(choice);
    }
    return group;
  }

  // C++17 includes alternative operator spellings such as "and" and "not".
  const keywords = new Set((
    "alignas alignof and and_eq asm auto bitand bitor bool break case catch char char16_t char32_t " +
    "class compl const constexpr const_cast continue decltype default delete do double dynamic_cast " +
    "else enum explicit export extern false float for friend goto if inline int long mutable " +
    "namespace new noexcept not not_eq nullptr operator or or_eq private protected public register " +
    "reinterpret_cast return short signed sizeof static static_assert static_cast struct switch " +
    "template this thread_local throw true try typedef typeid typename union unsigned using virtual " +
    "void volatile wchar_t while xor xor_eq"
  ).split(" "));

  // Unicode ranges in C++17 [lex.name], tables 2 and 3. Later editions differ.
  const nonAsciiRanges = [
    [0x00A8, 0x00A8], [0x00AA, 0x00AA], [0x00AD, 0x00AD], [0x00AF, 0x00AF],
    [0x00B2, 0x00B5], [0x00B7, 0x00BA], [0x00BC, 0x00BE], [0x00C0, 0x00D6],
    [0x00D8, 0x00F6], [0x00F8, 0x167F], [0x1681, 0x180D], [0x180F, 0x1FFF],
    [0x200B, 0x200D], [0x202A, 0x202E], [0x203F, 0x2040], [0x2054, 0x2054],
    [0x2060, 0x206F], [0x2070, 0x218F], [0x2460, 0x24FF], [0x2776, 0x2793],
    [0x2C00, 0x2DFF], [0x2E80, 0x2FFF], [0x3004, 0x3007], [0x3021, 0x302F],
    [0x3031, 0xD7FF], [0xF900, 0xFD3D], [0xFD40, 0xFDCF], [0xFDF0, 0xFE44],
    [0xFE47, 0xFFFD]
  ];

  function identifierCharacter(ch) {
    if (/^[A-Za-z_0-9]$/.test(ch)) return true;
    const cp = ch.codePointAt(0);
    if (cp >= 0x10000) return cp <= 0xEFFFD && (cp & 0xFFFF) <= 0xFFFD;
    return nonAsciiRanges.some(([low, high]) => cp >= low && cp <= high);
  }

  function checkName(value) {
    if (!value) return ["empty", t("Tekşiriş uçun nom kiriting.", "Введите имя для проверки.")];
    if (/\s/.test(value)) return ["invalid", t(
      "Nomda böş joy bor. Masalan, ikki sözni bookCount yoki book_count kabi birlaştiring.",
      "В имени есть пробел. Соедините два слова, например bookCount или book_count."
    )];
    const first = String.fromCodePoint(value.codePointAt(0));
    if (/^[0-9]$/.test(first)) return ["invalid", t(
      "Birinçi belgi raqam. Raqamni harf yoki tagçiziqdan keyin yozing.",
      "Первый знак — цифра. Поставьте цифру после буквы или подчёркивания."
    )];
    if (/^[\u0300-\u036F\u1DC0-\u1DFF\u20D0-\u20FF\uFE20-\uFE2F]$/u.test(first)) {
      return ["invalid", t("Nom qöşimça diakritik belgi bilan boşlanmaydi.", "Имя не может начинаться с комбинируемого знака.")];
    }
    const bad = Array.from(value).find(ch => !identifierCharacter(ch));
    if (bad) return ["invalid", t(
      "Bu belgi identifikatorda qatnaşa olmaydi", "Этот знак не допускается в идентификаторе"
    ) + " (" + formatPoint(bad) + ")."];
    if (keywords.has(value)) return ["keyword", t(
      "Bu yozuv C++17 tilida band. Masalan, int tur nomi, and esa operator.",
      "Это написание занято в C++17. Например, int обозначает тип, а and — оператор."
    )];
    if (value.includes("__") || /^_[A-Z]/.test(value)) return ["reserved", t(
      "Ikki yonma-yon tagçiziq yoki nom boşidagi tagçiziq va katta harf kompilyator uçun ajratilgan.",
      "Два подчёркивания подряд или начальное подчёркивание с заглавной буквой зарезервированы для реализации."
    )];
    if (value.startsWith("_")) return ["valid", t(
      "Funksiya içida mumkin. Global nomlar fazosida bunday nomlar til realizatsiyasiga ajratilgan.",
      "Внутри функции допустимо. В глобальном пространстве имён такие имена зарезервированы для реализации."
    )];
    if (!/^[\p{L}_][\p{L}\p{M}\p{Nd}_]*$/u.test(value)) return ["valid", t(
      "C++17 belgi oraliğiga mos. Özga standart va kompilyatorlarda qoidalar farq qilişi mumkin. Öqilişi oson harflarni tanlang.",
      "Знаки входят в диапазоны C++17. В других стандартах и компиляторах правила могут отличаться. Выбирайте легко читаемые буквы."
    )];
    return ["valid", t(
      "Bu nomni funksiya içidagi özgaruvçiga beriş mumkin. Katta va kiçik harflar farqlanadi.",
      "Так можно назвать переменную внутри функции. Заглавные и строчные буквы различаются."
    )];
  }

  function identifier(host) {
    heading(host, t("Identifikatorni tekşirib köring", "Проверьте имя переменной"), t(
      "C++17 funksiyasi içidagi özgaruvçi uçun nom yozing yoki misolni tanlang. Unicode belgilarini bevosita kiriting.",
      "Введите имя локальной переменной C++17 или выберите пример. Символы Unicode вводите непосредственно."
    ));
    const {label, input} = field("lab-identifier-input", t("Özgaruvçi nomi", "Имя переменной"), "my_age");
    const feedback = live();
    const states = {
      empty: t("Nom kutilmoqda", "Ожидание имени"), invalid: t("Yaroqsiz nom", "Недопустимое имя"),
      keyword: t("Band söz", "Зарезервированное слово"), reserved: t("Band nom", "Зарезервированное имя"),
      valid: t("Yaroqli nom", "Допустимое имя")
    };
    function update() {
      const [state, reason] = checkName(input.value);
      feedback.dataset.state = state;
      feedback.replaceChildren(element("strong", "", states[state]), element("span", "", reason));
      input.setAttribute("aria-invalid", String(["invalid", "keyword", "reserved"].includes(state)));
    }
    host.append(label, presets(["2name", "my_age", "int", "talabaNomi", "__count"], input), feedback);
    input.addEventListener("input", update);
    update();
  }

  function formatPoint(ch) {
    return "U+" + ch.codePointAt(0).toString(16).toUpperCase().padStart(4, "0");
  }

  function glyphName(ch) {
    const names = {
      " ": t("Böş joy", "Пробел"), "\u200d": "ZWJ", "\u200c": "ZWNJ", "\ufe0f": "VS16", "\ufe0e": "VS15"
    };
    if (names[ch]) return names[ch];
    if (/\p{M}/u.test(ch)) return "◌" + ch;
    if (/\p{C}|\p{Z}/u.test(ch)) return formatPoint(ch);
    return ch;
  }

  function encoding(host) {
    heading(host, t("Unicode va UTF-8 ni tekşiring", "Исследуйте Unicode и UTF-8"), t(
      "Bir harf yoki emoji kiriting. Ekranda bitta belgi körinsa ham, u bir neça kod nuqtasidan tuzilgan bölişi mumkin.",
      "Введите букву или эмодзи. Даже если виден один знак, он может состоять из нескольких кодовых точек."
    ));
    const {label, input} = field("lab-encoding-input", t("Belgi yoki qisqa yozuv", "Знак или короткая запись"), "A");
    const encoder = new TextEncoder();
    const summary = live("lab-summary");
    const readings = element("div", "lab-encodings");
    function update() {
      const chars = Array.from(input.value);
      const byteCount = encoder.encode(input.value).length;
      summary.textContent = chars.length ? t(
        "Kod nuqtalari soni — " + chars.length + ". UTF-8 baytlari soni — " + byteCount + ".",
        "Кодовых точек — " + chars.length + ". Байтов UTF-8 — " + byteCount + "."
      ) : t("Kodini köriş uçun belgi kiriting.", "Введите знак, чтобы увидеть его код.");
      const rows = document.createDocumentFragment();
      for (const ch of chars.slice(0, 24)) {
        const bytes = Array.from(encoder.encode(ch), b => b.toString(16).toUpperCase().padStart(2, "0")).join(" ");
        const row = element("div", "lab-encoding-row");
        row.append(element("b", "lab-glyph", glyphName(ch)));
        const point = element("div");
        point.append(element("small", "", t("Unicode · önlik", "Unicode · десятичный код")), mono(formatPoint(ch) + " · " + ch.codePointAt(0)));
        const hex = element("div");
        hex.append(element("small", "", t("UTF-8 · ön oltilik", "UTF-8 · байты в hex")), mono(bytes));
        row.append(point, hex);
        rows.append(row);
      }
      if (chars.length > 24) rows.append(element("p", "lab-help", t("Birinçi 24 kod nuqtasi körsatildi.", "Показаны первые 24 кодовые точки.")));
      readings.replaceChildren(rows);
    }
    host.append(label, presets(["A", "ö", "ğ", "oʻ", "gʻ", "ж", "🙂", "👩‍💻"], input), summary, readings);
    input.addEventListener("input", update);
    update();
  }

  function typing(host) {
    heading(host, t("Bir nom, ikki til", "Одно имя в двух языках"), t(
      "Satrni tanlang va qiymat qanday özgarişini kuzating.",
      "Выберите строку и проследите, что происходит со значением."
    ));
    const lines = {
      cpp: ["int total{7};", "total = 9;", 'total = "7";'],
      python: ["total = 7", "total = 9", 'total = "7"']
    };
    const notes = {
      cpp: [
        t("total turini int deb belgiladik va unga 7 qiymatini berdik.", "Объявляем total с типом int и начальным значением 7."),
        t("9 ham int. Qiymat özgaradi, özgaruvçining turi saqlanadi.", "9 тоже имеет тип int. Значение меняется, тип переменной сохраняется."),
        t("Qöştirnoq içidagi «7» — matn. Bu satr qöşilsa, C++ dasturi kompilyatsiyadan ötmaydi.", "В двойных кавычках записан текст. С этой строкой программа на C++ не скомпилируется.")
      ],
      python: [
        t("total nomi butun qiymati 7 bölgan int obyektiga boğlandi.", "Имя total связывается с объектом int со значением 7."),
        t("Endi total butun qiymati 9 bölgan obyektga boğlangan.", "Теперь total ссылается на целое значение 9."),
        t("total endi str turidagi matnga boğlandi. Obyektning turi öziga tegişli.", "Теперь имя total связано с текстом типа str. Тип принадлежит самому объекту.")
      ]
    };
    const languages = {cpp: "C++17", python: "Python 3"};
    const modes = {both: t("Taqqoslaş", "Сравнение"), cpp: "C++", python: "Python"};
    const tabs = element("div", "lab-tabs");
    tabs.setAttribute("role", "tablist");
    tabs.setAttribute("aria-label", t("Kod körişi", "Вид примера"));
    const panel = element("div", "lab-panes");
    panel.id = "lab-typing-panel";
    panel.setAttribute("role", "tabpanel");
    const panes = {};
    const tabButtons = [];
    function chooseLine(index) {
      for (const [language, pane] of Object.entries(panes)) {
        pane.querySelectorAll("[data-line]").forEach((b, i) => b.setAttribute("aria-pressed", String(i === index)));
        pane.querySelector(".lab-line-note").textContent = notes[language][index];
      }
    }
    function selectTab(mode) {
      for (const tab of tabButtons) {
        const selected = tab.dataset.mode === mode;
        tab.setAttribute("aria-selected", String(selected));
        tab.tabIndex = selected ? 0 : -1;
        if (selected) panel.setAttribute("aria-labelledby", tab.id);
      }
      for (const [lang, pane] of Object.entries(panes)) pane.hidden = mode !== "both" && lang !== mode;
    }
    for (const [key, text] of Object.entries(modes)) {
      const b = button(text);
      b.id = "lab-typing-tab-" + key;
      b.dataset.mode = key;
      b.setAttribute("role", "tab");
      b.setAttribute("aria-controls", panel.id);
      b.addEventListener("click", () => selectTab(key));
      b.addEventListener("keydown", event => {
        const i = tabButtons.indexOf(b);
        const last = tabButtons.length - 1;
        const next = {ArrowLeft: (i + last) % (last + 1), ArrowRight: (i + 1) % (last + 1), Home: 0, End: last}[event.key];
        if (next === undefined) return;
        event.preventDefault();
        tabButtons[next].focus();
        selectTab(tabButtons[next].dataset.mode);
      });
      tabs.append(b);
      tabButtons.push(b);
    }
    for (const [key, title] of Object.entries(languages)) {
      const pane = element("div", "lab-pane");
      pane.dataset.language = key;
      pane.append(element("h4", "", title));
      const choices = element("div", "lab-lines");
      for (const [i, line] of lines[key].entries()) {
        const b = button("");
        b.dataset.line = String(i + 1);
        b.setAttribute("aria-label", title + " · " + (i + 1) + " · " + line);
        b.append(element("span", "lab-line-number", String(i + 1)), mono(line));
        b.addEventListener("click", () => chooseLine(i));
        choices.append(b);
      }
      pane.append(choices, live("lab-line-note"));
      panel.append(pane);
      panes[key] = pane;
    }
    host.append(tabs, panel);
    chooseLine(0);
    selectTab("both");
  }

  function division(host) {
    heading(host, t("Böliş natijalarini taqqoslang", "Сравните два деления"), t(
      "a va b uçun 32 bitli işorali butun son kiriting. Natijalarni operandlarning turlari belgilaydi.",
      "Введите два знаковых 32-битных целых числа a и b. Сравните результаты для разных типов операндов."
    ));
    const inputs = element("div", "lab-pair");
    const a = field("lab-division-a", t("Bölinuvçi a", "Делимое a"), "7");
    const b = field("lab-division-b", t("Böluvçi b", "Делитель b"), "2");
    a.input.inputMode = b.input.inputMode = "text";
    inputs.append(a.label, b.label);
    const results = live("lab-quotients");
    const note = element("p", "lab-help");
    function result(expression, value) {
      const box = element("div", "lab-quotient");
      box.append(mono(expression), element("strong", "", value));
      return box;
    }
    function update() {
      const values = [a.input, b.input].map(input => {
        const raw = input.value.trim();
        const n = Number(raw);
        const valid = /^[+-]?\d+$/.test(raw) && Number.isInteger(n) && n >= -2147483648 && n <= 2147483647;
        input.setAttribute("aria-invalid", String(!valid));
        return valid ? n : null;
      });
      const [numerator, denominator] = values;
      if (values.includes(null) || denominator === 0) {
        results.replaceChildren();
        if (values.includes(null)) {
          results.append(element("span", "lab-error", t("Har ikki maydonga −2147483648 dan 2147483647 gaça butun son kiriting.", "В каждом поле нужно целое число от −2147483648 до 2147483647.")));
        } else {
          b.input.setAttribute("aria-invalid", "true");
          results.append(element("span", "lab-error", t("Böluvçi nol. Bu maşqda nolga bölib bölmaydi.", "Делитель равен нулю. В этом опыте деление на ноль не выполняется.")));
        }
        note.textContent = "";
        return;
      }
      const value = numerator / denominator;
      const overflow = numerator === -2147483648 && denominator === -1;
      const intValue = overflow ? t("Oraliqdan taşqari", "Вне диапазона") : String(Math.trunc(value));
      const doubleValue = Number.isInteger(value) ? value.toFixed(1) : String(value);
      results.replaceChildren(result("a / b", intValue), result("static_cast<double>(a) / b", doubleValue));
      note.textContent = overflow ? t(
        "2147483648 qiymati 32 bitli işorali int oraliğiga siğmaydi. C++ da bu butun sonli böliş amalining xatti-harakati aniqlanmagan.",
        "2147483648 не помещается в знаковый 32-битный int. Для этого целочисленного деления поведение C++ не определено."
      ) : t(
        "Butun sonlar bölinganda kasr qismi nol tomonga taşlanadi. Ikkinçi ifodada a bölişdan oldin double turiga ötkaziladi.",
        "При целочисленном делении дробная часть отбрасывается в сторону нуля. Во втором выражении a становится double до деления."
      );
    }
    host.append(inputs, results, note);
    for (const f of [a, b]) f.input.addEventListener("input", update);
    update();
  }

  function styleLab(host) {
    heading(host, t("Bir hisobning ikki xil yozilişi", "Две записи одного вычисления"), t(
      "Har ikki dastur 7 ta kitobni 2 guruhga taqsimlaşdagi örtaça sonni çiqaradi. Yozuvni almaştirib, farqlarni toping.",
      "Обе программы выводят среднее число книг для 7 книг и 2 групп. Переключите запись и найдите отличия."
    ));
    const toggle = button(t("Tartibli yozuv", "Аккуратная запись"), "toggle-style");
    toggle.setAttribute("role", "switch");
    const pre = element("pre", "lab-listing");
    pre.tabIndex = 0;
    const code = element("code");
    pre.append(code);
    const note = live("lab-line-note");
    const comment = t("  // Bu misolda kitob va guruh soni özgarmaydi.", "  // В этом примере число книг и групп постоянно.");
    const compact = ["#include <iostream>", "int main(){int b=7,g=2;std::cout<<static_cast<double>(b)/g<<'\\n';}"];
    const clean = [
      "#include <iostream>", "", "int main() {", comment, "  const int bookCount{7};",
      "  const int groupCount{2};", "  const double mean = static_cast<double>(bookCount) / groupCount;",
      "  std::cout << mean << '\\n';", "}"
    ];
    function draw(formatted) {
      toggle.setAttribute("aria-checked", String(formatted));
      code.replaceChildren();
      (formatted ? clean : compact).forEach((line, i) => {
        if (i > 0) code.append("\n");
        const row = element("span", "lab-source-line", line);
        if (formatted && i >= 3 && i <= 6) row.dataset.improvement = "true";
        code.append(row);
      });
      note.textContent = formatted ? t(
        "Ajratilgan satrlarda izoh va ma’noli nomlar bor. const yordamida misoldagi özgarmas qiymatlar belgilangan.",
        "На выделенных строках видны комментарий и осмысленные имена. Слово const отмечает постоянные значения примера."
      ) : t(
        "b va g nimani bildiradi? Bir satrga siğdirilgan amallarni alohida öqiş qiyin.",
        "Что обозначают b и g? Несколько действий в одной строке трудно читать по отдельности."
      );
    }
    toggle.addEventListener("click", () => draw(toggle.getAttribute("aria-checked") !== "true"));
    host.append(toggle, pre, note);
    draw(false);
  }

  const svgNS = "http://www.w3.org/2000/svg";

  function svgNode(parent, tag, attrs, text) {
    const node = document.createElementNS(svgNS, tag);
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
    if (text !== undefined) node.textContent = text;
    parent.append(node);
    return node;
  }

  function svgText(svg, x, y, text, cls) {
    return svgNode(svg, "text", {x, y, class: cls, "text-anchor": "middle"}, text);
  }

  function rect(svg, x, y, width, height, cls, rx = 7) {
    return svgNode(svg, "rect", {x, y, width, height, rx, class: cls});
  }

  function arrow(svg, x, xEnd, y, active = false) {
    return svgNode(svg, "path", {
      d: "M" + x + " " + y + "H" + xEnd + "m-6 -5 6 5 -6 5",
      class: active ? "lab-arrow lab-arrow-active" : "lab-arrow"
    });
  }

  function boxesScene(svg, step, animate) {
    rect(svg, 15, 43, 200, 97, "lab-svg-cell");
    rect(svg, 245, 43, 200, 97, "lab-svg-cell lab-svg-fixed");
    svgText(svg, 115, 77, "int total", "lab-svg-type");
    svgText(svg, 345, 77, "const int groups", "lab-svg-type");
    svgText(svg, 115, 123, ["—", "7", "9", "9"][step],
      "lab-svg-value" + (animate && (step === 1 || step === 2) ? " lab-assign-enter" : ""));
    svgText(svg, 345, 123, "2", "lab-svg-value");
    const lock = svgNode(svg, "g", {class: step === 3 ? "lab-lock-denied" : ""});
    svgNode(lock, "path", {d: "M390 107v-6a7 7 0 0 1 14 0v6", class: "lab-lock"});
    rect(lock, 387, 106, 20, 16, "lab-lock-body", 3);
    if (step === 3) {
      svgText(svg, 397, 31, "3", "lab-svg-attempt" + (animate ? " lab-blocked" : ""));
      svgNode(svg, "path", {d: "M386 39h22", class: "lab-stop"});
    }
  }

  function asciiScene(svg, step, animate) {
    const entries = [["ASCII", "'A'"], [t("Önlik", "Десятичный"), "65"], [t("Bitlar", "Биты"), "01000001"]];
    const xs = [9, 165, 310], widths = [111, 105, 141];
    entries.forEach(([label, value], index) => {
      const x = xs[index], w = widths[index];
      rect(svg, x, 38, w, 90, index === step ? "lab-svg-cell lab-svg-current" : "lab-svg-cell");
      svgText(svg, x + w / 2, 70, label, "lab-svg-label");
      const cls = index === 2 ? "lab-svg-binary" : "lab-svg-value";
      svgText(svg, x + w / 2, 109, index <= step ? value : "?", cls + (animate && index === step ? " lab-value-enter" : ""));
      if (index < 2) arrow(svg, x + w + 5, xs[index + 1] - 8, 88, step === index + 1);
    });
  }

  function odometerScene(svg, step, animate) {
    const numbers = ["254", "255", "000", "001"];
    const digits = numbers[step], prev = numbers[Math.max(0, step - 1)];
    const defs = svgNode(svg, "defs", {});
    svgText(svg, 230, 29, t("8 bit · işorasiz", "8 бит · без знака"), "lab-svg-label");
    rect(svg, 91, 43, 278, 85, "lab-odo-body", 12);
    for (let i = 0; i < digits.length; i++) {
      const x = 115 + 83 * i, clipId = "l3-odometer-window-" + i;
      rect(svg, x, 55, 65, 58, "lab-odo-window", 4);
      const clip = svgNode(defs, "clipPath", {id: clipId});
      rect(clip, x, 55, 65, 58, "", 4);
      const slot = svgNode(svg, "g", {"clip-path": "url(#" + clipId + ")"});
      if (animate && prev[i] !== digits[i]) {
        const reel = svgNode(slot, "g", {class: "lab-digit-roll"});
        svgText(reel, x + 32.5, 101, prev[i], "lab-svg-digit");
        svgText(reel, x + 32.5, 159, digits[i], "lab-svg-digit");
      } else {
        svgText(slot, x + 32.5, 101, digits[i], "lab-svg-digit");
      }
    }
    svgText(svg, 230, 150, "0 … 255", "lab-svg-range");
  }

  function castingScene(svg, step, animate) {
    const narrow = step >= 2;
    const reveal = step % 2 === 1;
    rect(svg, 24, 30, 159, 97, "lab-svg-cell");
    rect(svg, 277, 30, 159, 97, "lab-svg-cell" + (reveal ? " lab-svg-current" : ""));
    svgText(svg, 103, 63, narrow ? "double" : "int", "lab-svg-type");
    svgText(svg, 356, 63, narrow ? "int" : "double", "lab-svg-type");
    svgText(svg, 103, 108, narrow ? "3.8" : "7", "lab-svg-value");
    svgText(svg, 356, 108, reveal ? (narrow ? "3" : "7.0") : "?",
      "lab-svg-value" + (animate && reveal ? " lab-value-enter" : ""));
    arrow(svg, 195, 264, 84, reveal);
    if (step === 3) {
      svgText(svg, 230, 131, ".8", "lab-fraction" + (animate ? " lab-fraction-fall" : ""));
      svgNode(svg, "path", {d: "M230 95v12m-4 -4 4 4 4 -4", class: "lab-arrow"});
    }
  }

  const visualizations = {
    boxes: {
      title: t("Xotira katagidagi qiymatni özgartiring", "Как значение попадает в ячейку?"),
      render: boxesScene,
      steps: [
        ["const int groups{2};", t("Guruhlar soni 2 deb belgilanadi. Qulf const qiymatiga keyin böşqa qiymat beri ş mumkin emasligini bildiradi.",
          "Число групп равно 2. Замок означает, что после инициализации константе нельзя присвоить другое значение.")],
        ["int total{7};", t("total uçun int turidagi katak yaratildi. Uning boşlanğiç qiymati 7.",
          "Для total создаётся ячейка типа int. Начальное значение равно 7.")],
        ["total = 9;", t("Ayni katakka 9 yozildi. Avvalgi 7 qiymati almaşdi.", "В ту же ячейку записывается 9. Прежнее значение 7 заменяется.")],
        ["groups = 3;", t("Bu buyruqni qöşib bölmaydi. Kompilyator const özgaruvçiga takror qiymat berişni xato deb topadi.",
          "Добавить такую команду нельзя. Компилятор отклонит повторное присваивание константе.")]
      ]
    },
    ascii: {
      title: t("A harfidan bir baytgaça", "От буквы A до одного байта"),
      render: asciiScene,
      steps: [
        ["'A'", t("Matndan katta lotin harfi A ni tanladik.", "Берём из текста прописную латинскую букву A.")],
        ["U+0041 = 65", t("A harfining ASCII kodi 65. Unicode ham bu harf uçun öşa raqamni saqlaydi.", "Код буквы A в ASCII равен 65. Unicode сохраняет этот же номер.")],
        ["0x41 = 01000001", t("UTF-8 da A bitta bayt egallaydi. 01000001 — öşa baytning bitlari.", "В UTF-8 буква A занимает один байт. Его восемь битов записываются как 01000001.")]
      ]
    },
    odometer: {
      title: t("8 bitli hisoblagiçni aylantiring", "Прокрутите восьмибитный счётчик"),
      render: odometerScene,
      steps: [
        ["254", t("Uçta önlik raqam 8 bitli işorasiz qiymatni körsatmoqda. Eng katta qiymat 255.", "Три десятичные цифры показывают восьмибитное беззнаковое значение. Его максимум равен 255.")],
        ["254 + 1 → 255", t("Bir qöşsak, eng katta qiymatga yetamiz.", "Прибавляем единицу и получаем наибольшее значение.")],
        ["255 + 1 → 0", t("Yana bir qöşildi. 8 bitli işorasiz katakda 256 örniga 0 saqlanadi.", "Прибавляем ещё единицу. В восьмибитной беззнаковой ячейке вместо 256 сохраняется 0.")],
        ["0 + 1 → 1", t("Sanaş yana davom etadi. Bu aylaniş qoidasi işorasiz turga tegişli.", "Счёт продолжается с 1. Такое поведение с переходом через ноль относится к беззнаковому типу.")]
      ]
    },
    casting: {
      title: t("Tur almaşganda qiymatni kuzating", "Проследите значение при смене типа"),
      render: castingScene,
      steps: [
        ["int total{7};", t("Manba katakda butun son 7 turibdi.", "В исходной ячейке хранится целое число 7.")],
        ["double value = total;", t("7 soni double turida aniq ifodalanadi. Ötkaziş avtomatik bajarildi.", "Число 7 точно представимо в double. Преобразование происходит автоматически.")],
        ["double mean{3.8};", t("Endi manba qiymatida kasr qismi bor. Natija uçun int tanlangan.", "Теперь в исходном значении есть дробная часть. Для результата выбран int.")],
        ["static_cast<int>(mean)", t("Kasr qismi taşlanadi va natija 3 böladi. −3.8 ötkazilsa, −3 hosil böladi.", "Дробная часть отбрасывается, результат равен 3. Для −3.8 тем же способом получится −3.")]
      ]
    }
  };

  function animation(host, activity) {
    heading(host, activity.title);
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("viewBox", "0 0 460 162");
    svg.setAttribute("role", "img");
    svg.classList.add("lab-drawing");
    const counter = element("span", "lab-progress");
    const command = mono("");
    const feedback = live("lab-scene-note");
    const caption = element("span");
    feedback.append(command, caption);
    const tools = element("div", "lab-scene-controls");
    const stepButton = button(t("Keyingi qadam", "Следующий шаг"), "step");
    const restart = button(t("Boşidan", "Сначала"), "restart");
    const play = button("", "play");
    tools.append(stepButton, play, restart, counter);
    host.append(svg, feedback, tools);

    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let step = 0;
    let timer = null;

    function playState() {
      play.textContent = timer === null ? t("Ijro etiş", "Воспроизвести") : t("Pauza", "Пауза");
    }
    function stop() {
      clearInterval(timer);
      timer = null;
      playState();
    }
    function render(animate) {
      const [statement, explanation] = activity.steps[step];
      svg.replaceChildren();
      svgNode(svg, "title", {}, activity.title + ". " + explanation);
      activity.render(svg, step, animate && !reduced.matches);
      command.textContent = statement;
      caption.textContent = explanation;
      host.dataset.step = String(step);
      counter.textContent = t("Qadam", "Шаг") + " " + (step + 1) + " / " + activity.steps.length;
      stepButton.disabled = step === activity.steps.length - 1;
      restart.disabled = step === 0;
      if (stepButton.disabled) stop();
    }
    stepButton.addEventListener("click", () => {
      stop();
      step++;
      render(true);
    });
    restart.addEventListener("click", () => {
      stop();
      step = 0;
      render(false);
    });
    play.addEventListener("click", () => {
      if (timer !== null) {
        stop();
        return;
      }
      step = step === activity.steps.length - 1 ? 0 : step + 1;
      render(true);
      if (step === activity.steps.length - 1) return;
      timer = setInterval(() => {
        step++;
        render(true);
      }, 2800);
      playState();
    });
    function motionPreference() {
      stop();
      play.hidden = reduced.matches;
      render(false);
    }
    reduced.addEventListener("change", motionPreference);
    document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); });
    motionPreference();
  }

  const labs = {identifier, encoding, typing, division, style: styleLab};
  document.querySelectorAll(".lecture-lab[data-lab]").forEach(host => {
    const key = host.dataset.lab;
    if (visualizations[key]) animation(host, visualizations[key]);
    else if (labs[key]) labs[key](host);
  });
})();
