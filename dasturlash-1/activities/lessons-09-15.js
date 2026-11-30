(function () {
  "use strict";

  const activities = window.DasturLessonActivities || {};
  window.DasturLessonActivities = activities;

  const both = (uz, ru) => ({ uz, ru });
  const say = (lang, uz, ru) => lang === "ru" ? ru : uz;
  const fail = (lang, uz, ru) => ({ error: say(lang, uz, ru) });

  function integer(token, low, high) {
    if (typeof token !== "string" || !/^[+-]?[0-9]+$/.test(token)) return null;
    const number = Number(token);
    return Number.isSafeInteger(number) && number >= low && number <= high ? number : null;
  }

  function tokens(raw) {
    if (typeof raw !== "string" || raw.length > 256 || !raw.trim()) return [];
    return raw.trim().split(/\s+/);
  }

  activities[9] = {
    title: both("Raqamlar yiğindisi qanday qaytadi?", "Как возвращается сумма цифр?"),
    intro: both(
      "Har çaqiriq oxirgi raqamni saqlab, qolgan sonni keyingi çaqiriqqa beradi. Bir xonali songa yetgaç, javoblar qaytişini kuzating.",
      "Каждый вызов запоминает последнюю цифру и передаёт оставшуюся часть числа дальше. После однозначного числа проследите возвраты."
    ),
    inputLabel: both("0–99999999 oraliğidagi butun son", "Целое число от 0 до 99999999"),
    presets: [
      { label: both("Örtada nol", "Ноль внутри"), input: "4072" },
      { label: both("Bazaviy holat", "Базовый случай"), input: "0" },
      { label: both("Oxirida nollar", "Нули на конце"), input: "9000" }
    ],
    evaluate(raw, lang) {
      const parts = tokens(raw);
      const n = parts.length === 1 ? integer(parts[0], 0, 99999999) : null;
      if (n === null) return fail(lang, "0 dan 99999999 gaça bitta butun son kiriting.", "Введите одно целое число от 0 до 99999999.");
      const pending = [];
      const steps = [];
      let current = n;
      while (current >= 10) {
        const digit = current % 10;
        const rest = Math.floor(current / 10);
        steps.push({ label: "digitSum(" + current + ")", value: digit + " + digitSum(" + rest + ")" });
        pending.push({ number: current, digit });
        current = rest;
      }
      let sum = current;
      steps.push({ label: say(lang, "Bazaviy holat", "Базовый случай"), value: "digitSum(" + current + ") = " + current });
      for (let i = pending.length - 1; i >= 0; i--) {
        const frame = pending[i];
        const previous = sum;
        sum += frame.digit;
        steps.push({ label: say(lang, "Qaytiş: ", "Возврат: ") + frame.number, value: frame.digit + " + " + previous + " = " + sum });
      }
      return { steps, result: "digitSum(" + n + ") = " + sum };
    }
  };

  activities[10] = {
    title: both("Ketma-ket faol kunlar", "Серия активных дней"),
    intro: both(
      "Noldan katta qiymatlar ketma-ket kelgan eng uzun bölakni toping. Teng uzunlikda avvalgi bölak saqlanadi. Indekslar 0 dan boşlanadi.",
      "Найдите самую длинную непрерывную серию положительных значений. При равной длине сохраняется первая серия. Индексы начинаются с нуля."
    ),
    inputLabel: both("1–10 ta butun son (−99…99) yoki böş röyxat uçun []", "От 1 до 10 целых чисел (−99…99) или [] для пустого списка"),
    presets: [
      { label: both("Teng uzunlik", "Равная длина"), input: "3 1 0 4 2 -1" },
      { label: both("Eng uzuni oxirida", "Лучшая в конце"), input: "4 0 2 3 4" },
      { label: both("Böş röyxat", "Пустой список"), input: "[]" }
    ],
    evaluate(raw, lang) {
      const empty = typeof raw === "string" && raw.trim() === "[]";
      const parts = empty ? [] : tokens(raw);
      const values = parts.map(token => integer(token, -99, 99));
      if ((!empty && !parts.length) || parts.length > 10 || values.includes(null)) {
        return fail(lang, "−99…99 oraliğidagi 1–10 ta sonni böş joy bilan ajrating yoki [] kiriting.", "Введите через пробел от 1 до 10 целых чисел от −99 до 99 или укажите [].");
      }
      let length = 0;
      let best = 0;
      let start = -1;
      const steps = values.map((value, i) => {
        length = value > 0 ? length + 1 : 0;
        if (length > best) {
          best = length;
          start = i - length + 1;
        }
        return { label: "a[" + i + "] = " + value, value: "length = " + length + ", best = " + best + ", start = " + start };
      });
      if (empty) steps.push({ label: say(lang, "Elementlar soni", "Число элементов"), value: "0" });
      const result = best ? say(lang, "Boşlanğiç indeks: ", "Начальный индекс: ") + start + say(lang, ", uzunlik: ", ", длина: ") + best
        : say(lang, "Musbat bölak yöq: −1 0", "Положительной серии нет: −1 0");
      return { steps, result };
    }
  };

  activities[11] = {
    title: both("Satr va ustun yiğindilari", "Суммы строк и столбцов"),
    intro: both(
      "Eng katta yiğindili satrni va ustunni toping. Tenglikda eng kiçik indeksni tanlang. Indekslar 0 dan boşlanadi.",
      "Найдите строку и столбец с наибольшей суммой. При равенстве выберите меньший индекс. Отсчёт с нуля."
    ),
    inputLabel: both("1–4 satr va 1–4 ustun (−99…99). Satrlar orasida ;", "1–4 строки и 1–4 столбца (−99…99). Разделитель строк — ;"),
    presets: [
      { label: both("2 × 3 jadval", "Таблица 2 × 3"), input: "3 -1 0; 1 2 4" },
      { label: both("Manfiy yiğindilar", "Отрицательные суммы"), input: "-5 -1; -2 -4" },
      { label: both("Bitta katak", "Одна ячейка"), input: "-5" }
    ],
    evaluate(raw, lang) {
      const rows = typeof raw === "string" && raw.length <= 256 && raw.trim()
        ? raw.trim().split(/\r\n|[\n\r;]/).map(row => row.trim() ? row.trim().split(/\s+/) : [])
        : [];
      const width = rows.length ? rows[0].length : 0;
      if (rows.length < 1 || rows.length > 4 || width < 1 || width > 4 || rows.some(row => row.length !== width)) {
        return fail(lang, "Har satrda bir xil miqdorda son bölsin. Ikkala ölçam ham 1–4 oraliğida.", "В каждой строке должно быть одинаковое число элементов. Обе размерности от 1 до 4.");
      }
      const matrix = rows.map(row => row.map(token => integer(token, -99, 99)));
      if (matrix.some(row => row.includes(null))) return fail(lang, "Kataklarga −99…99 oraliğidagi butun sonlarni kiriting.", "Введите в ячейки целые числа от −99 до 99.");
      const steps = [];
      const colSums = Array(width).fill(0);
      const rowSums = matrix.map((row, index) => {
        const total = row.reduce((sum, value, col) => {
          colSums[col] += value;
          return sum + value;
        }, 0);
        steps.push({ label: say(lang, "Satr ", "Строка ") + index, value: row.join(" + ") + " = " + total });
        return total;
      });
      colSums.forEach((sum, col) => {
        steps.push({ label: say(lang, "Ustun ", "Столбец ") + col, value: matrix.map(row => row[col]).join(" + ") + " = " + sum });
      });
      const row = rowSums.indexOf(Math.max(...rowSums));
      const col = colSums.indexOf(Math.max(...colSums));
      return {
        steps,
        result: say(lang, "Satr ", "Строка ") + row + " (Σ = " + rowSums[row] + ")" +
          say(lang, ", ustun ", ", столбец ") + col + " (Σ = " + colSums[col] + ")"
      };
    }
  };

  activities[12] = {
    title: both("Kod nuqtasi va UTF-8 baytlari", "Кодовые точки и байты UTF-8"),
    intro: both(
      "Qisqa matn kiriting. Har bir Unicode kod nuqtasi uçun UTF-8 neça bayt ajratişini köring. Böş joy ham hisoblanadi.",
      "Введите короткий текст. Посмотрите, сколько байтов UTF-8 занимает каждая кодовая точка Unicode. Пробелы тоже учитываются."
    ),
    inputLabel: both("0–8 ta Unicode kod nuqtasidan iborat matn", "Текст из 0–8 кодовых точек Unicode"),
    presets: [
      { label: both("Lotin va kirill", "Латиница и кириллица"), input: "Aж" },
      { label: both("Yozuv va emoji", "Буква и эмодзи"), input: "ö📚" },
      { label: both("Birikaladigan belgi", "Комбинируемый знак"), input: "e\u0301" }
    ],
    evaluate(raw, lang) {
      if (typeof raw !== "string" || raw.length > 16) return fail(lang, "Matn uzunligi köpi bilan 8 ta kod nuqtasi bölsin.", "Введите не более 8 кодовых точек.");
      const characters = Array.from(raw);
      if (characters.length > 8 || /[\u0000-\u001f\u007f-\u009f\u2028\u2029]/u.test(raw)) {
        return fail(lang, "Bir satrda 0–8 ta matn belgisi kiriting. Boşqaruv belgilarini olib taşlang.", "Введите 0–8 кодовых точек в одной строке без управляющих символов.");
      }
      const steps = [];
      let total = 0;
      for (const character of characters) {
        const code = character.codePointAt(0);
        if (code >= 0xd800 && code <= 0xdfff) return fail(lang, "Matnda tugallanmagan Unicode belgisi bor.", "В тексте незавершённая последовательность Unicode.");
        const size = code < 0x80 ? 1 : code < 0x800 ? 2 : code < 0x10000 ? 3 : 4;
        const name = "U+" + code.toString(16).toUpperCase().padStart(4, "0");
        steps.push({
          label: (character === " " ? say(lang, "Böş joy", "Пробел") : "«" + character + "»") + " · " + name,
          value: say(lang, "Baytlar soni: ", "Байтов: ") + size
        });
        total += size;
      }
      if (!steps.length) steps.push({ label: say(lang, "Böş satr", "Пустая строка"), value: "∅" });
      return { steps, result: say(lang, "Kod nuqtalari: ", "Кодовых точек: ") + characters.length + say(lang, ", UTF-8 baytlari: ", ", байтов UTF-8: ") + total };
    }
  };

  activities[13] = {
    title: both("Qaysi kitobdan köproq nusxa berilgan?", "У какой книги больше экземпляров на руках?"),
    intro: both(
      "Har bir yozuvda berilgan nusxalar soni copies − available ga teng. Eng katta natijani toping. Tenglikda kiçik ID ni tanlang.",
      "Для каждой записи число выданных экземпляров равно copies − available. Найдите максимум. При равенстве выберите меньший ID."
    ),
    inputLabel: both("1–4 ta yozuv. id | nom | copies | available. Yozuvlar orasida ;", "1–4 записи вида id | название | copies | available. Между записями — ;"),
    presets: [
      { label: both("Teng natija", "Ничья"), input: "42|Atlas|5|2; 7|Orbit|3|0" },
      { label: both("Bitta yozuv", "Одна запись"), input: "3|World Atlas|4|2" },
      { label: both("Hammasi tokçada", "Всё на полке"), input: "2|Luna|1|1; 5|Terra|2|2" }
    ],
    evaluate(raw, lang) {
      const lines = typeof raw === "string" && raw.length <= 320 && raw.trim() ? raw.trim().split(/\r\n|[;\r\n]/) : [];
      if (!lines.length || lines.length > 4) return fail(lang, "Nuqtali vergul bilan ajratilgan 1–4 ta yozuv kiriting.", "Введите от 1 до 4 записей через точку с запятой.");
      const ids = new Set();
      const steps = [];
      let leader = null;
      for (let i = 0; i < lines.length; i++) {
        const fields = lines[i].split("|").map(field => field.trim());
        const [idText, title, totalText, availableText] = fields;
        const id = integer(idText, 1, 9999);
        const total = integer(totalText, 0, 99);
        const available = integer(availableText, 0, 99);
        const index = i + 1;
        if (fields.length !== 4 || id === null || !title || title.length > 40) {
          return fail(lang, index + "-yozuvda 1–9999 oraliğidagi id, qisqa nom va ikkita miqdor bölişi kerak.", "Запись №" + index + " должна содержать id от 1 до 9999, короткое название и два количества.");
        }
        if (ids.has(id)) return fail(lang, "ID takrorlangan: " + id, "Повторяется ID: " + id);
        if (total === null || available === null || available > total) {
          return fail(lang, index + "-yozuv uçun 0 ≤ available ≤ copies ≤ 99 bölişi kerak.", "Для записи №" + index + " должно выполняться 0 ≤ available ≤ copies ≤ 99.");
        }
        ids.add(id);
        const issued = total - available;
        if (!leader || issued > leader.issued || (issued === leader.issued && id < leader.id)) leader = { id, title, issued };
        steps.push({
          label: "#" + id + " · " + title,
          value: total + " − " + available + " = " + issued + say(lang, " · hozirgi tanlov: #", " · текущий выбор: #") + leader.id
        });
      }
      return { steps, result: "#" + leader.id + " · " + leader.title + say(lang, " · berilgan nusxalar: ", " · выдано экземпляров: ") + leader.issued };
    }
  };

  activities[14] = {
    title: both("Vektor ösganda element manzili", "Адрес элемента при росте вектора"),
    intro: both(
      "p birinçi elementni körsatadi. Oxiriga bitta element qöşing. Joy yetmasa, eski manzildan foydalanmay, elementni yana 0-indeksda toping.",
      "Указатель p указывает на первый элемент. Добавьте элемент в конец. Если места не хватило, найдите первый элемент заново по индексу 0."
    ),
    inputLabel: both("Elementlar (1–6 ta) | joriy siğim (1–8) | yangi qiymat (−99…99)", "Элементы (1–6) | текущая ёмкость (1–8) | новое значение (−99…99)"),
    presets: [
      { label: both("Böş joy bor", "Место есть"), input: "4 7 | 4 | 2" },
      { label: both("Siğim tölgan", "Ёмкость исчерпана"), input: "4 7 | 2 | 2" },
      { label: both("Bitta element", "Один элемент"), input: "-3 | 1 | 0" }
    ],
    evaluate(raw, lang) {
      const fields = typeof raw === "string" && raw.length <= 256 ? raw.split("|").map(part => part.trim()) : [];
      if (fields.length !== 3) return fail(lang, "Elementlar, siğim va yangi qiymatni | bilan ajrating.", "Разделите элементы, ёмкость и новое значение знаком |.");
      const values = tokens(fields[0]).map(token => integer(token, -99, 99));
      const capacity = integer(fields[1], 1, 8);
      const added = integer(fields[2], -99, 99);
      if (!values.length || values.length > 6 || values.includes(null) || added === null) return fail(lang, "1–6 ta element va bitta yangi butun qiymat kiriting (−99…99).", "Введите 1–6 элементов и одно новое целое значение (−99…99).");
      if (capacity === null || capacity < values.length) return fail(lang, "Joriy siğim elementlar sonidan kam bölmasin va 8 dan oşmasin.", "Текущая ёмкость должна быть не меньше числа элементов и не больше 8.");
      const moved = values.length === capacity;
      const steps = [
        { label: "p = &v[0]", value: "*p = " + values[0] + ", size = " + values.length + ", capacity = " + capacity },
        { label: "v.push_back(" + added + ")", value: "[" + values.concat(added).join(", ") + "]" },
        { label: say(lang, "Xotira", "Память"), value: moved
          ? say(lang, "Yangi saqlaş joyi ajratildi. Eski p yaroqsiz.", "Выделено новое хранилище. Старый p недействителен.")
          : say(lang, "Siğim yetdi. p birinçi elementni körsatadi.", "Ёмкости хватило. p указывает на первый элемент.") }
      ];
      if (moved) steps.push({ label: "p = &v[0]", value: say(lang, "Manzil qayta olindi.", "Адрес получен заново.") });
      return { steps, result: "*p = " + values[0] + ", size = " + (values.length + 1) };
    }
  };

  activities[15] = {
    title: both("Faylni töliq tekşirib yuklaş", "Загрузка файла после полной проверки"),
    intro: both(
      "INV1 faylida har satrda 1–999 oraliğidagi id (oldinda nolsiz) va 0–99 oraliğidagi miqdor yoziladi. Yozuvlar avval vaqtinça röyxatga öqiladi. Bitta xato bölsa ham katalogga heç narsa qöşilmaydi.",
      "В каждой строке файла INV1 хранятся id от 1 до 999 без начальных нулей и количество от 0 до 99. Записи сначала читаются во временный список. При любой ошибке каталог не пополняется."
    ),
    inputLabel: both("INV1 | id,miqdor | … (1–4 yozuv). | yangi satrni bildiradi", "INV1 | id,количество | … (1–4 записи). Знак | заменяет новую строку"),
    presets: [
      { label: both("Ikki yozuv", "Две записи"), input: "INV1|7,03|42,9" },
      { label: both("Takrorlangan ID", "Повтор ID"), input: "INV1|7,03|7,8" },
      { label: both("Oxirgi satr xato", "Ошибка в конце"), input: "INV1|1,2|4,9x" }
    ],
    evaluate(raw, lang) {
      if (typeof raw !== "string" || raw.length > 160) return fail(lang, "Fayl matni köpi bilan 160 ta belgidan iborat bölsin.", "Введите до 160 знаков текста файла.");
      const text = raw.replace(/\r\n?/g, "\n").replace(/\|/g, "\n");
      const lines = text.split("\n");
      if (!text || text.endsWith("\n")) lines.pop();
      const steps = [];
      function reject(uz, ru) {
        steps.push({ label: "FORMAT", value: say(lang, uz, ru) });
        return { steps, result: say(lang, "FORMAT · katalogga 0 ta yozuv qöşildi.", "FORMAT · в каталог добавлено 0 записей.") };
      }
      if (lines[0] !== "INV1") return reject("Birinçi satr INV1 bölişi kerak.", "Первая строка должна содержать INV1.");
      steps.push({ label: say(lang, "1-satr", "Строка 1"), value: "INV1" });
      if (lines.length < 2 || lines.length > 5) return reject("Sarlavhadan keyin 1–4 ta yozuv kerak.", "После заголовка должно быть от 1 до 4 записей.");
      const pending = new Map();
      for (let i = 1; i < lines.length; i++) {
        const rowNo = i + 1;
        const match = /^([1-9][0-9]{0,2}),([0-9]{1,2})$/.exec(lines[i].trim());
        if (!match) return reject(rowNo + "-satr: id 1–999 (oldinda nolsiz), keyin vergul va 1–2 raqam kerak.", "Строка " + rowNo + ": нужны id 1–999 без начальных нулей, запятая и 1–2 цифры количества.");
        const id = Number(match[1]);
        if (pending.has(id)) return reject(rowNo + "-satrda ID takrorlangan: " + id, "Строка " + rowNo + ": повторяется ID " + id);
        const quantity = Number(match[2]);
        pending.set(id, quantity);
        steps.push({ label: say(lang, "Vaqtinça yozuv ", "Временная запись ") + pending.size, value: "id = " + id + ", qty = " + quantity });
      }
      return { steps, result: say(lang, "Katalogga qöşilgan yozuvlar: ", "Записей добавлено в каталог: ") + pending.size };
    }
  };
})();
