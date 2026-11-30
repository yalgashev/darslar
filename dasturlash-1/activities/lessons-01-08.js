(() => {
  'use strict';

  const activities = window.DasturLessonActivities = window.DasturLessonActivities || {};
  const words = (uz, ru) => ({ uz, ru });
  const say = (lang, uz, ru) => lang === 'ru' ? ru : uz;
  const preset = (uz, ru, input) => ({ label: words(uz, ru), input });
  const step = (lang, uz, ru, value) => ({ label: say(lang, uz, ru), value: String(value) });
  const failure = (lang, uz, ru) => ({ error: say(lang, uz, ru) });
  const text = raw => typeof raw === 'string' ? raw : '';
  const fields = raw => text(raw).trim().split(/\s+/).filter(Boolean);

  function integer(token, low, high) {
    if (typeof token !== 'string' || !/^[+-]?\d+$/.test(token)) return null;
    const n = Number(token);
    return Number.isSafeInteger(n) && n >= low && n <= high ? n : null;
  }

  activities[1] = {
    title: words('Qaysi fayl işga tuşdi?', 'Какая версия программы запустилась?'),
    intro: words(
      'Kitob muddati dastlab 14 kun. save:N manbadagi muddatni N kunga özgartiradi, build saqlangan manbadan dastur yiğadi, run:N esa yiğilgan dasturni N kun uçun işga tuşiradi. Avval bajariluvçi fayl yöq.',
      'Срок выдачи книги в исходнике равен 14 дням. save:N сохраняет новый срок N, build собирает сохранённый исходник, run:N запускает собранную программу для N дней. В начале исполняемого файла нет.'
    ),
    inputLabel: words('1–8 ta buyruq, oralarida böş joy. N = 0–365.', 'От 1 до 8 команд через пробел. N от 0 до 365.'),
    presets: [
      preset('Saqlaşdan keyingi işga tuşiriş', 'Запуск после сохранения', 'build save:21 run:18'),
      preset('Qayta yiğişdan söng', 'После повторной сборки', 'build save:21 build run:18'),
      preset('Yiğişdan oldin', 'До первой сборки', 'run:14')
    ],
    evaluate(raw, lang) {
      const commands = fields(raw);
      const bad = () => failure(lang, 'build, save:N yoki run:N yozing (1–8 ta buyruq, N = 0–365).',
        'Используйте build, save:N или run:N (1–8 команд, N от 0 до 365).');
      if (!commands.length || commands.length > 8) return bad();
      let sourceLimit = 14;
      let compiledLimit = null;
      let lastRun = null;
      const steps = [];
      for (const command of commands) {
        if (command === 'build') {
          compiledLimit = sourceLimit;
          steps.push(step(lang, 'Dastur yiğildi', 'Программа собрана', 'loan.cpp → loan.exe · ' + compiledLimit));
          continue;
        }
        const match = /^(save|run):(\d+)$/.exec(command);
        if (!match) return bad();
        const days = integer(match[2], 0, 365);
        if (days === null) return bad();
        if (match[1] === 'save') {
          sourceLimit = days;
          steps.push(step(lang, 'Manba saqlandi', 'Исходник сохранён', 'loan.cpp · ' + sourceLimit));
        } else if (compiledLimit === null) {
          lastRun = say(lang, 'loan.exe hali yiğilmagan.', 'Файл loan.exe ещё не собран.');
          steps.push(step(lang, 'Işga tuşiriş', 'Запуск', lastRun));
        } else {
          const overdue = Math.max(0, days - compiledLimit);
          lastRun = say(lang, 'Oxirgi işga tuşirişdagi çiqiş: ', 'Вывод последнего запуска: ') + overdue;
          steps.push(step(lang, 'Yiğilgan dastur natijasi', 'Результат собранной программы',
            'max(0, ' + days + ' − ' + compiledLimit + ') = ' + overdue));
        }
      }
      return { steps, result: lastRun ?? say(lang, 'Hali run:N bajarilmadi.', 'Команды run:N ещё не было.') };
    }
  };

  activities[2] = {
    title: words('Davomat javobini sinang', 'Проверьте ответ по журналу'),
    intro: words(
      'Har bir + qatnaşgan, har bir - qatnaşmagan talabani bildiradi. Belgilar ketma-ketligidan keyin / va taxmin qilingan javobni yozing. Tekşiruv taxmin talabga mosligini körsatadi.',
      'Каждый + означает присутствующего, каждый - — отсутствующего. После записи поставьте / и ожидаемый ответ. Проверьте, совпадёт ли предсказание с требованиями задачи.'
    ),
    inputLabel: words('Davomat / kutilgan javob (0–30 yoki ERROR)', 'Запись / ожидаемый ответ (0–30 или ERROR)'),
    presets: [
      preset('Aralaş röyxat', 'Смешанный список', '++-+- / 3'),
      preset('Heç kim kelmadi', 'Никто не пришёл', '--- / 0'),
      preset('Nolmi yoki xatomi?', 'Ноль или ошибка?', '/ 0')
    ],
    evaluate(raw, lang) {
      const parts = text(raw).split('/');
      if (parts.length !== 2) return failure(lang, 'Röyxat va javobni bitta / bilan ajrating.', 'Разделите запись и ответ одним знаком /.');
      const record = parts[0].trim();
      const expected = parts[1].trim();
      if (!/^(?:[0-9]|[12][0-9]|30|ERROR)$/.test(expected)) {
        return failure(lang, 'Kutilgan javob sifatida 0–30 yoki ERROR yozing.', 'Ожидаемый ответ должен быть числом от 0 до 30 или словом ERROR.');
      }
      const steps = [step(lang, 'Röyxat uzunligi', 'Длина записи', record.length)];
      let actual = 'ERROR';
      if (record.length < 1 || record.length > 30) {
        steps.push(step(lang, 'Uzunlik şarti', 'Ограничение длины', say(lang, '1–30 ta belgi kerak.', 'Нужно от 1 до 30 знаков.')));
      } else {
        const firstBad = record.search(/[^+-]/);
        if (firstBad !== -1) {
          steps.push(step(lang, 'Yaroqsiz belgi örni (1 dan)', 'Позиция неверного знака, начиная с 1', firstBad + 1));
        } else {
          const present = [...record].filter(ch => ch === '+').length;
          actual = String(present);
          steps.push(step(lang, 'Qatnaşganlar', 'Присутствовали', '+ × ' + present));
          steps.push(step(lang, 'Qatnaşmaganlar', 'Отсутствовали', '− × ' + (record.length - present)));
        }
      }
      steps.push(step(lang, 'Kutilgan / hisoblangan', 'Ожидалось / получено', expected + ' / ' + actual));
      return { steps, result: expected === actual ? say(lang, 'Taxmin talabga mos.', 'Предсказание совпало с требованием.')
        : say(lang, 'Talab böyiça javob: ', 'Ответ по условию: ') + actual };
    }
  };

  activities[3] = {
    title: words('UTF-8 baytlaridan belgini tiklang', 'Восстановите символ по байтам UTF-8'),
    intro: words('Bitta Unicode belgisi uçun baytlarni ön oltilikda yozing. Birinçi bayt uzunlikni, davom baytlari esa kod nuqtasining qolgan bitlarini beradi.',
      'Введите байты одного символа в шестнадцатеричной записи. Первый байт задаёт длину, байты продолжения дополняют кодовую точку.'),
    inputLabel: words('1–4 bayt, har biri ikki ön oltilik raqamdan', '1–4 байта, по две шестнадцатеричные цифры'),
    presets: [
      preset('Özbekça harf', 'Узбекская буква', 'C3 B6'),
      preset('Törtta bayt', 'Четыре байта', 'F0 9F 93 9A'),
      preset('Tugallanmagan belgi', 'Неполный символ', 'D0')
    ],
    evaluate(raw, lang) {
      const tokens = fields(raw);
      if (!tokens.length || tokens.length > 4 || tokens.some(t => !/^[\da-fA-F]{2}$/.test(t))) {
        return failure(lang, 'Bitta belgi uçun 1–4 ta bayt yozing, masalan C3 B6.', 'Введите от 1 до 4 байтов одного символа, например C3 B6.');
      }
      const bytes = tokens.map(t => Number.parseInt(t, 16));
      const lead = bytes[0];
      let size;
      let point;
      if (lead <= 0x7f) { size = 1; point = lead; }
      else if (lead >= 0xc2 && lead <= 0xdf) { size = 2; point = lead & 0x1f; }
      else if (lead >= 0xe0 && lead <= 0xef) { size = 3; point = lead & 0x0f; }
      else if (lead >= 0xf0 && lead <= 0xf4) { size = 4; point = lead & 0x07; }
      else return failure(lang, 'Birinçi bayt UTF-8 belgisini boşlay olmaydi.', 'Первый байт не может начинать символ UTF-8.');
      if (bytes.length !== size) {
        return failure(lang, 'Birinçi bayt körsatgan uzunlik: ' + size + '. Kiritilgan baytlar: ' + bytes.length + '.',
          'Длина по первому байту: ' + size + '. Введено байтов: ' + bytes.length + '.');
      }
      const steps = [step(lang, 'Birinçi bayt (ikkilikda)', 'Первый байт в двоичной записи', lead.toString(2).padStart(8, '0'))];
      for (let i = 1; i < bytes.length; i++) {
        if ((bytes[i] & 0xc0) !== 0x80) return failure(lang, (i + 1) + '-bayt 10 bitlari bilan boşlanişi kerak.',
          'Байт № ' + (i + 1) + ' должен начинаться с битов 10.');
        const bits = bytes[i] & 0x3f;
        point = point * 64 + bits;
        steps.push(step(lang, (i + 1) + '-baytdan olingan bitlar', 'Полезные биты байта № ' + (i + 1), bits.toString(2).padStart(6, '0')));
      }
      const minimum = [0, 0, 0x80, 0x800, 0x10000][size];
      if (point < minimum || (point >= 0xd800 && point <= 0xdfff) || point > 0x10ffff) {
        return failure(lang, 'Bu ketma-ketlik ruxsat etilgan Unicode qiymatini eng qisqa UTF-8 yozuvida bermaydi.',
          'Эта последовательность не является кратчайшей записью допустимого значения Unicode.');
      }
      const notation = 'U+' + point.toString(16).toUpperCase().padStart(4, '0');
      steps.push(step(lang, 'Kod nuqtasi', 'Кодовая точка', notation));
      let glyph = String.fromCodePoint(point);
      if (point < 0x20 || (point >= 0x7f && point <= 0x9f)) glyph = say(lang, 'boşqaruv belgisi', 'управляющий символ');
      if (point === 0x20) glyph = say(lang, 'böş joy', 'пробел');
      return { steps, result: notation + ' → ' + glyph };
    }
  };

  activities[4] = {
    title: words('Çekdagi qavs xatosini toping', 'Найдите ошибку в скобках по чеку'),
    intro: words('Qadoq haqi butun buyurtmaga bir marta qöşiladi. Çekdagi jami qaysi formulaga mosligini tekşiring: n × p + w yoki n × (p + w).',
      'Упаковка оплачивается один раз за весь заказ. Выясните, какой формуле соответствует сумма в чеке: n × p + w или n × (p + w).'),
    inputLabel: words('Miqdor (1–100), dona narxi, qadoq haqi (0–1000), çekdagi jami', 'Количество (1–100), цена, упаковка (0–1000), сумма в чеке'),
    presets: [
      preset('Bir martalik qadoq haqi', 'Одна упаковка на заказ', '3 6 1 19'),
      preset('Har donaga qadoq qöşilgan', 'Упаковка на каждую штуку', '3 6 1 21'),
      preset('Ajratib bölmaydigan sinov', 'Неразличимые формулы', '1 6 1 7')
    ],
    evaluate(raw, lang) {
      const parts = fields(raw);
      const count = integer(parts[0], 1, 100);
      const price = integer(parts[1], 0, 1000);
      const wrap = integer(parts[2], 0, 1000);
      const receipt = integer(parts[3], 0, 200000);
      if (parts.length !== 4 || [count, price, wrap, receipt].includes(null)) {
        return failure(lang, 'Törtta butun son kerak: miqdor 1–100, narx va qadoq 0–1000, jami 0–200000.',
          'Нужны четыре целых числа: количество 1–100, цена и упаковка 0–1000, сумма 0–200000.');
      }
      const goods = count * price;
      const perOrder = goods + wrap;
      const perItem = count * (price + wrap);
      const steps = [
        step(lang, 'Faqat tovarlar', 'Только товары', count + ' × ' + price + ' = ' + goods),
        step(lang, 'Qadoq bir marta', 'Упаковка один раз', goods + ' + ' + wrap + ' = ' + perOrder),
        step(lang, 'Qadoq har birida', 'Упаковка на каждую штуку', count + ' × (' + price + ' + ' + wrap + ') = ' + perItem),
        step(lang, 'Çekdagi qiymat', 'Сумма в чеке', receipt)
      ];
      let result;
      if (receipt === perOrder && receipt === perItem) {
        result = say(lang, 'Ikkala formula ham mos. Ularni ajratiş uçun n > 1 va w > 0 ni sinang.',
          'Обе формулы подходят. Чтобы различить их, попробуйте n > 1 и w > 0.');
      } else if (receipt === perOrder) {
        result = say(lang, 'Çek şartga mos: qadoq bir marta qöşilgan.', 'Чек соответствует условию: упаковка начислена один раз.');
      } else if (receipt === perItem) {
        result = say(lang, 'Çekda qadoq haqi har bir donaga qöşilgan.', 'В чеке упаковка начислена на каждую штуку.');
      } else {
        result = say(lang, 'Çek ikkala formulaga ham mos kelmadi.', 'Сумма в чеке не совпала ни с одной формулой.');
      }
      return { steps, result };
    }
  };

  activities[5] = {
    title: words('Qaysi sinov mantiqiy xatoni oçadi?', 'Какой тест выявит ошибку в условии?'),
    intro: words('Yetkaziş bepul, agar summa kamida 100 bölsa yoki abonement bor bölsa. Öz sinovlaringizda töğri || va adaşib yozilgan && qay holatda farq qilişini tekşiring.',
      'Доставка бесплатна при сумме от 100 или наличии абонемента. Составьте испытания, которые различают верное || и ошибочное &&.'),
    inputLabel: words('1–6 ta summa:abonement juftligi. Summa 0–1000, abonement 0 yoki 1.', 'От 1 до 6 пар сумма:абонемент. Сумма 0–1000, абонемент 0 или 1.'),
    presets: [
      preset('Faqat summa yetarli', 'Хватает только суммы', '99:0 100:0'),
      preset('Faqat abonement yetarli', 'Достаточно абонемента', '20:1'),
      preset('Xatoni oçmaydigan sinovlar', 'Ошибка остаётся скрытой', '99:0 100:1')
    ],
    evaluate(raw, lang) {
      const cases = fields(raw);
      const bad = () => failure(lang, '1–6 ta summa:abonement yozing, masalan 99:0 100:1.',
        'Введите от 1 до 6 пар сумма:абонемент, например 99:0 100:1.');
      if (!cases.length || cases.length > 6) return bad();
      const steps = [];
      let discovered = 0;
      for (const token of cases) {
        const match = /^(\d+):([01])$/.exec(token);
        if (!match) return bad();
        const amount = integer(match[1], 0, 1000);
        if (amount === null) return bad();
        const reachesThreshold = amount >= 100;
        const hasPass = match[2] === '1';
        const correct = reachesThreshold || hasPass;
        const incorrect = reachesThreshold && hasPass;
        if (correct !== incorrect) discovered++;
        const fee = free => free ? say(lang, 'bepul', 'бесплатно') : say(lang, 'pulli', 'платно');
        steps.push(step(lang, 'Sinov ' + token, 'Испытание ' + token,
          '|| → ' + fee(correct) + ' · && → ' + fee(incorrect)));
      }
      return { steps, result: discovered
        ? say(lang, 'Xatoni oçgan sinovlar: ', 'Тестов, выявивших ошибку: ') + discovered + '/' + cases.length
        : say(lang, 'Hali farq topilmadi. Ikki şartdan faqat bittasi rost bölgan juftlikni sinang.',
          'Расхождения пока нет. Подберите пару, где истинно только одно из условий.') };
    }
  };

  activities[6] = {
    title: words('Sikl maqsadga yetadimi?', 'Дойдёт ли цикл до цели?'),
    intro: words('Balans maqsaddan kiçik bölsa, har hafta unga bir xil qadam qöşiladi. Qiymatlar yordamida sikl tugaşini asoslang yoki balans özgarmay qolişini körsating.',
      'Пока баланс ниже цели, каждую неделю к нему прибавляют один и тот же шаг. По значениям докажите завершение цикла или обнаружьте неподвижное состояние.'),
    inputLabel: words('Boşlanğiç balans, maqsad (0–1000), haftalik qadam (0–100)', 'Начальный баланс, цель (0–1000), еженедельный шаг (0–100)'),
    presets: [
      preset('Oxirgi qadam maqsaddan oşadi', 'Цель пройдена с запасом', '10 24 6'),
      preset('Maqsad allaqaçon olingan', 'Цель уже достигнута', '30 30 0'),
      preset('Qiymat joyida qoladi', 'Состояние не меняется', '10 24 0')
    ],
    evaluate(raw, lang) {
      const parts = fields(raw);
      const start = integer(parts[0], 0, 1000);
      const goal = integer(parts[1], 0, 1000);
      const increment = integer(parts[2], 0, 100);
      if (parts.length !== 3 || [start, goal, increment].includes(null)) {
        return failure(lang, 'Balans va maqsad 0–1000, qadam esa 0–100 oraliğidagi butun son bölsin.',
          'Баланс и цель должны быть целыми от 0 до 1000, шаг — от 0 до 100.');
      }
      const truth = b => b ? 'true' : 'false';
      const steps = [step(lang, 'Birinçi tekşiruv', 'Первая проверка', start + ' < ' + goal + ' → ' + truth(start < goal))];
      if (start >= goal) {
        return { steps, result: say(lang, '0 hafta. Balans: ', '0 недель. Баланс: ') + start };
      }
      if (increment === 0) {
        steps.push(step(lang, 'Bitta sinov qadami', 'Один пробный шаг', start + ' + 0 = ' + start));
        return { steps, result: say(lang, 'Sikl tugamaydi: balans özgarmaydi, şart esa rost qoladi.',
          'Цикл не завершится: баланс не изменяется, условие остаётся истинным.') };
      }
      const weeks = Math.ceil((goal - start) / increment);
      const end = start + weeks * increment;
      steps.push(step(lang, 'Birinçi hafta', 'Первая неделя', start + ' + ' + increment + ' = ' + (start + increment)));
      if (weeks > 1) {
        steps.push(step(lang, 'Oxirgi qadamdan oldin', 'Перед последним шагом', end - increment + ' < ' + goal));
      }
      steps.push(step(lang, 'Oxirgi tekşiruv', 'Последняя проверка', end + ' < ' + goal + ' → false'));
      return { steps, result: say(lang, 'Haftalar soni: ', 'Число недель: ') + weeks + say(lang, '. Yakuniy balans: ', '. Конечный баланс: ') + end };
    }
  };

  activities[7] = {
    title: words('Raqam yozuvi va son qiymati', 'Запись числа и его цифры'),
    intro: words('Bir xil songa oldindan nollar qöşib yozing. Önlik son öqilgandan keyin do…while öngdan qaysi raqamlarni ajratişini va qanday yiğindi olişini kuzating.',
      'Запишите одно и то же десятичное число с ведущими нулями и без них. Проследите, какие цифры выделит do…while справа после чтения числа и чему равна их сумма.'),
    inputLabel: words('1–8 ta önlik raqam, oldindagi nollar mumkin', 'От 1 до 8 десятичных цифр, ведущие нули допустимы'),
    presets: [
      preset('Örtada nol', 'Ноль в середине', '407'),
      preset('Oldinda va örtada nollar', 'Нули в начале и середине', '00407'),
      preset('Faqat nollar', 'Только нули', '000')
    ],
    evaluate(raw, lang) {
      const spelling = text(raw).trim();
      if (!/^\d{1,8}$/.test(spelling)) {
        return failure(lang, 'Böş joy yoki işorasiz 1–8 ta önlik raqam yozing.', 'Введите от 1 до 8 десятичных цифр без пробелов и знака.');
      }
      const value = Number(spelling);
      let rest = value;
      let total = 0;
      let digits = 0;
      const steps = [step(lang, 'Yozuvdan son qiymatiga', 'От записи к числовому значению', spelling + ' → ' + value)];
      do {
        const digit = rest % 10;
        const next = Math.trunc(rest / 10);
        total += digit;
        digits++;
        steps.push(step(lang, 'Öngdan ' + digits + '-raqam', 'Цифра справа № ' + digits,
          rest + ' % 10 = ' + digit + ' · ' + say(lang, 'qoldi ', 'осталось ') + next));
        rest = next;
      } while (rest > 0);
      return { steps, result: say(lang, 'Yozuv uzunligi: ', 'Длина записи: ') + spelling.length
        + say(lang, ' · sondagi raqamlar: ', ' · цифр в числе: ') + digits
        + say(lang, ' · yiğindi: ', ' · сумма: ') + total };
    }
  };

  activities[8] = {
    title: words('Funksiya uçun öz sinovingiz', 'Свой тест для функции'),
    intro: words('Kitoblar qutilarga joylanadi. Har bir yaroqli buyurtma uçun kerakli eng kam qutilar sonini oldindan ayting. Kitoblar manfiy yoki siğim musbat bölmasa, buyurtmani INVALID deb belgilang.',
      'Книги укладывают в коробки. Заранее укажите наименьшее нужное число коробок. Если книг меньше нуля или вместимость неположительна, ожидается отказ INVALID.'),
    inputLabel: words('1–5 ta sinov: kitob:siğim:kutilgan. Sonlar −1000…1000.', '1–5 тестов: книги:вместимость:ожидание. Входные числа от −1000 до 1000.'),
    presets: [
      preset('Böş, töla, qoldiqli', 'Пусто, ровно, с остатком', '0:3:0 6:3:2 7:3:3'),
      preset('Xatoli taxmin', 'Ошибочное ожидание', '7:3:2'),
      preset('Kiriş şartini tekşiriş', 'Проверка предусловий', '7:0:INVALID -2:3:INVALID')
    ],
    evaluate(raw, lang) {
      const tests = fields(raw);
      const bad = () => failure(lang, '1–5 ta kitob:siğim:kutilgan yozing. Kutilgan qiymat 0–1000 yoki INVALID.',
        'Введите 1–5 тестов книги:вместимость:ожидание. Ожидание — от 0 до 1000 или INVALID.');
      if (!tests.length || tests.length > 5) return bad();
      const steps = [];
      let passed = 0;
      for (let i = 0; i < tests.length; i++) {
        const values = tests[i].split(':');
        const books = integer(values[0], -1000, 1000);
        const capacity = integer(values[1], -1000, 1000);
        const prediction = values[2] === 'INVALID' ? 'INVALID' : integer(values[2], 0, 1000);
        if (values.length !== 3 || books === null || capacity === null || prediction === null) return bad();

        const valid = books >= 0 && capacity > 0;
        const actual = valid ? Math.ceil(books / capacity) : 'INVALID';
        const agrees = actual === prediction;
        if (agrees) passed++;
        const label = say(lang, 'Sinov ', 'Тест ') + (i + 1) + ': ' + books + ', ' + capacity;
        const comparison = say(lang, 'kutilgan ', 'ожидалось ') + prediction + ' · '
          + (valid ? 'boxesNeeded → ' : 'validOrder = false → ') + actual;
        steps.push({ label, value: comparison + (agrees ? ' ✓' : ' ✗') });
      }
      return { steps, result: say(lang, 'Ötgan sinovlar: ', 'Успешные тесты: ') + passed + '/' + tests.length };
    }
  };
})();
