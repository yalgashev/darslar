(() => {
  "use strict";
  const ru = document.documentElement.lang.startsWith("ru");
  const t = (uz, russian) => ru ? russian : uz;
  const node = (tag, cls, value) => {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (value !== undefined) el.textContent = value;
    return el;
  };
  const control = (value, act, title) => {
    const b = node("button", "", value);
    b.type = "button";
    if (title) { b.title = title; b.setAttribute("aria-label", title); }
    b.addEventListener("click", act);
    return b;
  };
  function timeline(parent, onFrame) {
    const box = node("div", "trace-view");
    const bar = node("div", "trace-bar");
    const readout = node("div", "trace-readout");
    const stepLabel = node("span", "trace-position");
    const value = node("strong", "trace-value");
    const note = node("p", "trace-note");
    readout.append(value, note);
    let frames = [], current = 0, timer = null;
    const halt = () => {
      if (timer !== null) window.clearInterval(timer);
      timer = null;
      play.textContent = t("Ijro", "Пуск");
      play.setAttribute("aria-pressed", "false");
      readout.setAttribute("aria-live","polite");
    };
    function show(i) {
      current = i;
      const f = frames[i];
      back.disabled = i === 0;
      next.disabled = i === frames.length-1;
      play.disabled = frames.length < 2;
      stepLabel.textContent = t("Qadam ", "Шаг ") + (i+1) + " / " + frames.length;
      value.textContent = f.value;
      note.textContent = f.note;
      if (onFrame) onFrame(f);
    }
    const back = control("←", () => { halt(); show(current-1); }, t("Oldingi qadam","Предыдущий шаг"));
    const next = control("→", () => { halt(); show(current+1); }, t("Keyingi qadam","Следующий шаг"));
    const play = control(t("Ijro","Пуск"), () => {
      if (timer !== null) { halt(); return; }
      if (current === frames.length-1) show(0);
      play.textContent = t("Pauza","Пауза"); play.setAttribute("aria-pressed","true");
      readout.setAttribute("aria-live","off");
      timer = window.setInterval(() => {
        show(current+1);
        if (current === frames.length-1) halt();
      }, 1400);
    });
    const last = control(t("Yakun","Итог"), () => { halt(); show(frames.length-1); });
    bar.append(stepLabel,back,next,play,last);
    box.append(bar,readout); parent.append(box);
    document.addEventListener("visibilitychange", () => { if (document.hidden) halt(); });
    return {
      set(list) { halt(); frames = list; box.hidden = list.length===0; if (list.length) show(0); }
    };
  }
  document.querySelectorAll("[data-process]").forEach(figure => {
    const frames = JSON.parse(figure.querySelector(".process-data").textContent);
    const mark = node("div","trace-highlight"); mark.setAttribute("aria-hidden","true");
    const art = figure.querySelector(".process-art");
    const viewport = node("div","process-pan");
    art.replaceWith(viewport); viewport.append(art); art.append(mark);
    const zoom = control(t("Sxemani kattalaştiriş","Увеличить схему"), () => {
      const expanded = viewport.classList.toggle("enlarged");
      zoom.setAttribute("aria-pressed",String(expanded));
      zoom.textContent = expanded ? t("Töliq köriniş","Схема целиком") : t("Sxemani kattalaştiriş","Увеличить схему");
      if (expanded) { viewport.tabIndex=0; viewport.focus({preventScroll:true}); }
      else { viewport.removeAttribute("tabindex"); viewport.scrollLeft=0; }
    });
    zoom.className="figure-zoom"; zoom.setAttribute("aria-pressed","false");
    figure.querySelector("figcaption").append(zoom);
    const w = Number(figure.dataset.width), h = Number(figure.dataset.height);
    const nav = timeline(figure, f => {
      const [x,y,ww,hh] = f.bounds;
      Object.assign(mark.style, {left:x/w*100+"%",top:y/h*100+"%",width:ww/w*100+"%",height:hh/h*100+"%"});
    });
    nav.set(frames.map(f => ({...f, value:f.action+" · "+f.value})));
  });
  const definitions = {};
  const lab = (id, title, prompt, fields, run) => { definitions[id] = {title,prompt,fields,run}; };
  const number = (key, label, initial, min, max, step="1") => ({key,label,initial,min,max,step,type:"number"});
  const text = (key,label,initial) => ({key,label,initial,type:"text"});
  const menu = (key,label,options) => ({key,label,options,initial:options[0][0],type:"select"});
  const mode = (...options) => menu("mode",t("Usul","Способ"),options);
  const frame = (value,note) => ({value:String(value),note});
  const bad = msg => { throw new RangeError(msg); };
  const nums = (s,limit=12) => {
    const words = s.trim().split(/[\s,;]+/);
    if (!s.trim() || words.length>limit || words.some(v => !/^[+-]?\d+$/.test(v) || Math.abs(Number(v))>10000)) {
      bad(t("1 dan "+limit+" tagaça butun son kiriting. Har biri −10000…10000 oraliğida bölsin.","Введите от 1 до "+limit+" целых чисел от −10000 до 10000."));
    }
    return words.map(Number);
  };
  const itemsField = (initial="4 7 2 9") => text("seq",t("Sonlar (böş joy bilan)","Числа через пробел"),initial);
  const arr = a => "["+a.join(", ")+"]";
  const result = (summary,steps) => ({summary:String(summary),steps});
  const dec = new Intl.NumberFormat(ru?"ru-RU":"uz-Latn-UZ",{maximumFractionDigits:5});
  const before = t("Boşlanğiç qiymatlar.","Исходные значения.");
  const check = t("Şartni tekşiramiz.","Проверяем условие.");
  lab("arithmetic",t("Bölinma va qoldiq","Частное и остаток"),
    t("Işorani özgartiring. Qoldiq orqali dastlabki sonni tiklang.","Измените знак одного числа и восстановите делимое по остатку."),
    [number("a","a",17,-999,999),number("b","b",5,-999,999)],({a,b})=>{
      if (!b) bad(t("Nolga böliş mumkin emas. b ni özgartiring.","На ноль делить нельзя. Измените b."));
      const q=Math.trunc(a/b),r=a-q*b;
      return result("q = "+q+" · r = "+r,[frame(a+" / "+b,before),frame("q = "+q,t("Kasr qism nol tomonga taşlanadi.","Дробная часть отбрасывается в сторону нуля.")),frame("r = "+a+" − ("+q+" × "+b+") = "+r,t("Qoldiq manfiy bölinganda manfiy bölişi mumkin.","При отрицательном делимом остаток может быть отрицательным.")),frame(q+" × "+b+" + ("+r+") = "+a,t("Bölinma va qoldiq bölinuvçini tiklaydi.","Частное и остаток восстанавливают делимое."))]);
    });
  lab("formula",t("Töğri törtburçak hisobi","Расчёт для прямоугольника"),
    t("Tomonlarni tanlang. Diagonal va perimetr çiqişi ikki kasr xonasigaça yoziladi.","Задайте стороны. Диагональ и периметр при выводе округляются до сотых."),
    [number("a","a (cm)",3,0.01,100,"0.01"),number("b","b (cm)",4,0.01,100,"0.01")],({a,b})=>{
      const d=Math.hypot(a,b),p=2*(a+b);
      return result("d = "+d.toFixed(2)+" cm · P = "+p.toFixed(2)+" cm",[frame("a = "+a+"; b = "+b,before),frame("a² + b² = "+dec.format(a*a+b*b),t("Ikkita kvadratni qöşamiz.","Складываем квадраты сторон.")),frame("sqrt(a² + b²) ≈ "+dec.format(d),t("Diagonal Pifagor formulasi bilan hisoblanadi.","Диагональ вычисляется по теореме Пифагора.")),frame("2 × ("+a+" + "+b+") = "+p.toFixed(2),t("Format faqat çiqişdagi yozuvni özgartiradi.","Формат меняет только запись при выводе."))]);
    });
  lab("bands",t("Ball qaysi oraliqqa tuşadi?","В какой диапазон попал балл?"),
    t("59, 60, 79 va 80 ballni soliştiring. Birinçi rost şart zanjirni tugatadi.","Сравните 59, 60, 79 и 80 баллов. Первая истинная ветвь завершает выбор."),
    [number("score",t("Ball","Балл"),79,0,100)],({score})=>{
      const steps=[]; let grade="RETRY";
      for(const [cut,g] of [[80,"ADVANCED"],[60,"BASIC"]]) {
        const yes=score>=cut; steps.push(frame(score+" >= "+cut+" → "+yes,check));
        if(yes){ grade=g;break; }
      }
      steps.push(frame(grade,t("Faqat bitta tarmoq tanlandi.","Выбрана ровно одна ветвь.")));
      return result(grade,steps);
    });
  lab("selection",t("Menyu buyruğini tanlaş","Диспетчер команд меню"),
    t("Kod kiriting. Mos belgi topilmasa, default tarmoği işlaydi.","Введите код. При отсутствии метки выполняется ветвь default."),
    [number("choice",t("Buyruq kodi","Код команды"),2,0,9)],({choice})=>{
      const actions=[t("Çop etiş","Печать"),t("Skanerlaş","Сканирование")];
      const ok=choice>=1&&choice<=2, name=ok?actions[choice-1]:t("Noma’lum buyruq","Неизвестная команда");
      return result(name,[frame("switch ("+choice+")",t("Selektor bir marta hisoblanadi.","Селектор вычисляется один раз.")),frame(ok?"case "+choice+":":"default:",t("Selektorga mos tarmoq tanlanadi.","Выбирается ветвь для значения селектора.")),frame(name,ok?t("break tanlovdan çiqaradi.","break завершает выбор."):t("Standart holat kutilmagan kodni qamrab oladi.","Стандартная ветвь обрабатывает незнакомый код."))]);
    });
  lab("loop",t("Şart qaçon tekşiriladi?","Когда проверяется условие?"),
    t("n = 0 da while va do…while ni sinang. Har bir aylanada jamini kuzating.","Проверьте while и do…while при n = 0. Следите за суммой после каждого прохода."),
    [number("n","n",3,0,10),mode(["while","while"],["do","do…while"])],({n,mode})=>{
      let i=1,sum=0; const steps=[frame("i = 1; sum = 0",before)];
      while(i<=n||(mode==="do"&&i===1)){
        if(mode==="while") steps.push(frame(i+" <= "+n+" → true",check));
        sum+=i; steps.push(frame("sum += "+i+" → "+sum,t("Tana bajarildi. Hisoblagiç bittaga ortadi.","Тело выполнено. Счётчик увеличивается на один.")));i++;
      }
      steps.push(frame(i+" <= "+n+" → false",t("Takrorlaniş yakunlandi.","Цикл завершён.")));
      return result("sum = "+sum,steps);
    });
  lab("sentinel",t("Maxsus qiymatgaça jamlaş","Сумма до признака конца"),
    t("−1 ni ketma-ketlik örtasiga yoki oxiriga joylaştiring. Nol jamga hissa qöşmaydi.","Поместите −1 в середину или в конец последовательности. Ноль пропускается."),
    [itemsField("6 0 4 -1 8")],({seq})=>{
      const vs=nums(seq);let sum=0;const steps=[frame("sum = 0",before)];
      for(const v of vs){
        if(v===-1){steps.push(frame("−1 → break",t("Belgi jamga kirmaydi. Keyingi sonlar öqilmaydi.","Признак не прибавляется. Следующие числа не читаются.")));break;}
        if(v===0){steps.push(frame("0 → continue",t("Keyingi ötishga ötamiz.","Переходим к следующей итерации.")));continue;}
        sum+=v;steps.push(frame("sum += "+v+" → "+sum,t("Navbatdagi qiymat qöşildi.","Очередное значение прибавлено.")));
      }
      return result("sum = "+sum,steps);
    });
  lab("nested",t("Içki siklning çegarasi","Граница внутреннего цикла"),
    t("Uçburçak va kvadrat jadvallarda kataklar sonini soliştiring.","Сравните число посещённых ячеек в треугольной и квадратной таблицах."),
    [number("n",t("Satrlar","Строки"),3,1,6),mode(["triangle",t("Uçburçak","Треугольник")],["square",t("Kvadrat","Квадрат")])],({n,mode})=>{
      const steps=[];let k=0;
      for(let r=1;r<=n;r++)for(let c=1;c<=(mode==="triangle"?r:n);c++){
        steps.push(frame("("+r+", "+c+") → "+r*c,t("Tartib raqami ","Номер посещения ")+(++k)+t(". Katak qiymati satr va ustun köpaytmasi.",". Значение ячейки — произведение строки на столбец.")));
      }
      return result(t("Kataklar soni ","Посещено ячеек ")+k,steps);
    });
  lab("divisors",t("Tub sonni izohlab tekşiriş","Проверка простоты по делителям"),
    t("1, 29 va 49 ni sinang. Kvadrat ildizgaça böluvçi izlaymiz.","Проверьте 1, 29 и 49. Ищем делитель до квадратного корня."),
    [number("n","n",49,1,400)],({n})=>{
      const steps=[frame("n = "+n,before)]; let divisor=0;
      for(let d=2;d<=Math.floor(n/d);d++){
        steps.push(frame(n+" % "+d+" = "+(n%d),t("Qoldiq nol bölsa, böluvçi topildi.","Нулевой остаток означает, что делитель найден.")));
        if(n%d===0){divisor=d;break;}
      }
      const answer=n===1?t("1 tub ham, murakkab ham emas.","1 не является ни простым, ни составным."):divisor? n+" = "+divisor+" × "+n/divisor:t("Tub son","Простое число");
      steps.push(frame(answer,t("Har bir böluvçilar juftining kiçigi √n dan oşmaydi.","Меньший делитель каждой пары не превосходит √n.")));
      return result(answer,steps);
    });
lab("parameters",t("Argument qaçon özgaradi?","Когда изменится аргумент?"),
    t("Funksiyaga sonni nusxa yoki havola orqali uzating.","Передайте число в функцию по значению или по ссылке."),
    [number("x","stock",6,0,100),number("d","delta",2,-20,20),mode(["value","int"],["ref","int&"],["const","const int&"])],({x,d,mode})=>{
      const param=mode==="value"?t("Nusxa yaratiladi.","Создаётся отдельная копия."):t("Parametr mavjud obyektga boğlanadi.","Параметр связывается с существующим объектом.");
      const writable=mode!=="const",changed=mode==="ref"?x+d:x;
      const steps=[frame("stock = "+x,before),frame("p = "+x,param)];
      if(writable)steps.push(frame("p += "+d+" → "+(x+d),t("Yozuv parametr nışoniga ta’sir qiladi.","Запись изменяет объект, обозначенный параметром.")));
      else steps.push(frame("const int& p",t("p orqali qiymatni öqiş mumkin. Yozuvni kompilyator rad etadi.","Через p можно читать. Попытку записи компилятор отклонит.")));
      steps.push(frame("stock = "+changed,t("Bu çaqiruvçidagi natija. Özgarmas havola holatida faqat öqişni bajardik.","Это результат у вызывающей стороны. В варианте с константной ссылкой выполнялось только чтение.")));
      return result("stock = "+changed,steps);
    });
  lab("defaults",t("Tuşirib qoldirilgan argument","Пропущенный аргумент"),
    t("Qadoq narxi uçun fee(items, rate = 3) ni çaqiring.","Вызовите fee(items, rate = 3), чтобы посчитать стоимость упаковки."),
    [number("n","items",4,0,99),mode(["omit",t("Standart qiymat","По умолчанию")],["supply",t("Aniq qiymat","Явное значение")]),number("rate","rate",5,0,99)],({n,mode,rate})=>{
      const r=mode==="omit"?3:rate;
      return result("fee = "+n*r,[frame("fee("+n+(mode==="omit"?"":", "+rate)+")",t("Çaqiruvdagi argumentlarni öqiymiz.","Читаем переданные аргументы.")),frame("items = "+n+"; rate = "+r,mode==="omit"?t("Oxirgi argument berilmadi. E’londagi 3 olindi.","Последний аргумент пропущен. Взято значение 3 из объявления."):t("Aniq uzatilgan qiymat işlatiladi.","Используется явно переданное значение.")),frame("return "+n+" × "+r+" → "+n*r,t("Funksiya natijani qaytaradi.","Функция возвращает результат."))]);
    });
  lab("recursion",t("Faktorial steki","Стек факториала"),t("Kirişi kiçrayib boradi. Qaytiş paytida kutayotgan köpaytmalar bajariladi.","Аргумент уменьшается. При возврате выполняются отложенные умножения."),
    [number("n","n",4,0,10)],({n})=>{
      const steps=[];let product=1;
      for(let k=n;k>0;k--)steps.push(frame("fact("+k+") → "+k+" × fact("+(k-1)+")",t("Bu çaqiruv kiçikroq masalaning javobini kutadi.","Этот вызов ждёт ответ меньшей задачи.")));
      steps.push(frame("fact(0) = 1",t("Bazaviy holat yangi çaqiruvsiz javob beradi.","Базовый случай возвращает ответ без нового вызова.")));
      for(let k=1;k<=n;k++){product*=k;steps.push(frame("fact("+k+") = "+product,t("Bitta çaqiruv yakunlandi.","Один вызов завершён.")));}
      return result(n+"! = "+product,steps);
    });
  lab("gcd",t("Yevklid algoritmi","Алгоритм Евклида"),t("Katta sonni qoldiqqa almaştiring. Umumiy böluvçilar saqlanadi.","Заменяйте пару чисел делителем и остатком. Общие делители сохраняются."),
    [number("a","a",84,0,1000),number("b","b",30,0,1000)],({a,b})=>{
      if(a===0&&b===0)bad(t("Bu maşqda kamida bitta son musbat bölsin.","В этой задаче хотя бы одно число должно быть положительным."));
      const steps=[];
      while(b!==0){const r=a%b;steps.push(frame("gcd("+a+", "+b+") → gcd("+b+", "+r+")",a+" % "+b+" = "+r));a=b;b=r;}
      steps.push(frame("gcd("+a+", 0) = "+a,t("Ikkinçi son nol. Birinçi son javobdir.","Второе число равно нулю. Ответ — первое число.")));
      return result(t("EKUB = ","НОД = ")+a,steps);
    });
  lab("array",t("Vektorda indeks va tahrir","Индекс и редактирование вектора"),
    t("Örtadagi elementni qöşing, özgartiring yoki öçiring. Siljigan indekslarni kuzating.","Вставьте, измените или удалите элемент в середине и проследите за сдвигом индексов."),
    [itemsField(),mode(["insert",t("Qöşiş","Вставка")],["update",t("Yangilaş","Замена")],["erase",t("Öçiriş","Удаление")]),number("i",t("Indeks","Индекс"),1,0,12),number("v",t("Yangi qiymat","Новое значение"),8,-999,999)],({seq,mode,i,v})=>{
      const a=nums(seq),max=mode==="insert"?a.length:a.length-1;
      if(i>max)bad(t("Bu amal uçun indeks 0…","Допустимый индекс для этой операции 0…")+max+".");
      const steps=[frame(arr(a),before),frame("0 ≤ "+i+" ≤ "+max,check)];
      if(mode==="insert")a.splice(i,0,v);else if(mode==="erase")a.splice(i,1);else a[i]=v;
      steps.push(frame(arr(a),mode==="update"?t("Ölçam va qolgan indekslar özgarmadi.","Размер и остальные индексы сохранились."):t("Keyingi elementlar bir öringa siljidi.","Последующие элементы сдвинулись на одну позицию.")));
      return result(arr(a)+" · size = "+a.length,steps);
    });
  lab("copy",t("Ikkinçi vektor yoki ikkinçi nom?","Второй вектор или второе имя?"),t("Birinçi elementni b orqali özgartirib a ni tekşiring.","Измените первый элемент через b и проверьте a."),
    [itemsField(),number("x","b[0]",15,-999,999),mode(["copy","auto b = a"],["ref","auto& b = a"])],({seq,x,mode})=>{
      const a=nums(seq),b=mode==="copy"?a.slice():a;const start=arr(a);
      b[0]=x;
      return result("a = "+arr(a)+" · b = "+arr(b),[frame("a = "+start,before),frame(mode==="copy"?"auto b = a":"auto& b = a",mode==="copy"?t("Elementlar yangi vektorga nusxalanadi.","Элементы копируются в новый вектор."):t("Ikkala nom bitta vektorni bildiradi.","Оба имени обозначают один вектор.")),frame("b[0] = "+x,t("Birinçi elementga yozamiz.","Записываем в первый элемент.")),frame("a = "+arr(a)+" · b = "+arr(b),t("Natijani ikkala nom orqali öqiymiz.","Читаем результат через оба имени."))]);
    });
  lab("matrix",t("Matritsani transponirlaş","Транспонирование матрицы"),
    t("Ustunlarni böş joy, satrlarni nuqtali vergul bilan ajrating.","Разделяйте столбцы пробелами, а строки точкой с запятой."),
    [text("matrix",t("Matritsa","Матрица"),"1 2 3; 4 5 6")],({matrix})=>{
      const rows=matrix.split(";").map(r=>nums(r,5));
      if(rows.length>5||rows.some(r=>r.length!==rows[0].length))bad(t("1–5 ta teng uzunlikdagi satr kiriting.","Введите от одной до пяти строк одинаковой длины."));
      const cols=rows[0].length,out=Array.from({length:cols},()=>Array(rows.length)),steps=[];
      rows.forEach((r,i)=>r.forEach((v,j)=>{out[j][i]=v;steps.push(frame("B["+j+"]["+i+"] = A["+i+"]["+j+"] = "+v,t("Satr va ustun indekslari örin almaşadi.","Индексы строки и столбца меняются местами.")));}));
      return result(out.map(arr).join(" · "),steps);
    });
  lab("search",t("Izlaş oraliği","Интервал поиска"),
    t("Nişon qiymatni va usulni tanlang. Binar izlaş ösuvçi tartibni talab qiladi.","Задайте искомое значение и способ. Для двоичного поиска нужен порядок по неубыванию."),
    [itemsField("2 4 7 11 18 25"),number("x",t("Izlanayotgan son","Искомое число"),11,-999,999),mode(["binary",t("Binar","Двоичный")],["linear",t("Çiziqli","Линейный")])],({seq,x,mode})=>{
      const a=nums(seq),steps=[];let pos=-1;
      if(mode==="binary"){
        if(a.some((v,i)=>i&&v<a[i-1]))bad(t("Avval massivni ösiş tartibida saralang.","Сначала отсортируйте массив по неубыванию."));
        let lo=0,hi=a.length;
        while(lo<hi){const m=lo+Math.floor((hi-lo)/2);
          steps.push(frame("["+lo+", "+hi+") · mid = "+m+" · a[mid] = "+a[m],t("Örta elementni nişon bilan soliştiramiz.","Сравниваем средний элемент с искомым.")));
          if(a[m]===x){pos=m;break;} if(a[m]<x)lo=m+1;else hi=m;
        }
      }else{for(let i=0;i<a.length;i++){steps.push(frame("a["+i+"] = "+a[i],check));if(a[i]===x){pos=i;break;}}}
      const ans=pos<0?t("Topilmadi","Не найдено"):"index = "+pos;
      steps.push(frame(ans,t("Izlaş yakunlandi.","Поиск завершён.")));return result(ans,steps);
    });
  lab("sort",t("Saralaş bosqiçlari","Проходы сортировки"),
    t("Bir xil röyxatda ikki algoritm har bir ötişda nimani tartibga keltirişini kuzating.","Посмотрите, что упорядочивает каждый проход двух алгоритмов на одних данных."),
    [itemsField("5 2 4 1"),mode(["insertion",t("Kiritiş","Вставками")],["selection",t("Tanlaş","Выбором")])],({seq,mode})=>{
      const a=nums(seq);let compares=0;const steps=[frame(arr(a),before)];
      if(mode==="selection"){for(let i=0;i<a.length-1;i++){let k=i;for(let j=i+1;j<a.length;j++){compares++;if(a[j]<a[k])k=j;}[a[i],a[k]]=[a[k],a[i]];steps.push(frame(arr(a),t("Qolgan qism minimumi joyiga ötdi. Indeks ","Минимум оставшейся части занял позицию ")+i+"."));}}
      else{for(let i=1;i<a.length;i++){const x=a[i];let j=i;while(j>0){compares++;if(a[j-1]<=x)break;a[j]=a[j-1];j--;}a[j]=x;steps.push(frame(arr(a),t("Kalit saralangan qismga kiritildi. Indeks ","Ключ вставлен в упорядоченную часть на позицию ")+j+"."));}}
      return result(arr(a)+" · "+t("qiymat taqqoslaşlari ","сравнений значений ")+compares,steps);
    });
const encoder = new TextEncoder();
  lab("edit",t("UTF-8 matnidan qidiriş va almaştiriş","Поиск и замена в тексте UTF-8"),
    t("Birinçi mos parçaning bayt indeksini va almaşgandan keyingi natijani köring.","Найдите байтовый индекс первого совпадения и посмотрите результат замены."),
    [text("line",t("Matn","Текст"),"öğ 🌿 Atlas"),text("find",t("Izlanadigan parça","Что искать"),"Atlas"),text("replace",t("Yangi parça","Чем заменить"),"Kitob")],({line,find,replace})=>{
      if(!find)bad(t("Izlanadigan parçani kiriting.","Введите непустой фрагмент для поиска."));
      const pos=line.indexOf(find), steps=[frame(line,"UTF-8 · "+encoder.encode(line).length+t(" bayt"," байт"))];
      if(pos<0){steps.push(frame("std::string::npos",t("Parça topilmadi. Matn saqlanadi.","Фрагмент не найден. Текст сохранён.")));return result(line,steps);}
      const byte=encoder.encode(line.slice(0,pos)).length, len=encoder.encode(find).length;
      steps.push(frame("find → "+byte,t("Parçadan oldingi UTF-8 baytlar soni.","Число байтов UTF-8 перед совпадением.")),frame("replace("+byte+", "+len+", …)",t("Mos parçaning butun bayt oraliği almaşadi.","Заменяется весь диапазон байтов совпадения.")));
      const out=line.slice(0,pos)+replace+line.slice(pos+find.length);
      steps.push(frame(out,t("Qolgan belgilar öz tartibida qoldi.","Остальные знаки сохранили порядок.")));
      return result(out,steps);
    });
  lab("parse",t("Katalog satrini ajratiş","Разбор строки каталога"),
    t("Nom va 0…99 oraliğidagi butun sonni nuqtali vergul bilan ajrating. 12x ni sinang.","Разделите название и целое число от 0 до 99 точкой с запятой. Попробуйте 12x."),
    [text("line",t("Yozuv","Запись"),"Atlas;12")],({line})=>{
      const fields=line.split(";"), yes=t("Qabul qilindi","Принято"), no=t("Rad etildi","Отклонено");
      const steps=[frame(line,t("Yozuvni bir butun satr sifatida öqiymiz.","Читаем запись целой строкой."))];
      if(fields.length!==2||!fields[0]){steps.push(frame(no,t("Bitta ajratgiç va böş bölmagan nom kerak.","Нужны один разделитель и непустое название.")));return result(no,steps);}
      steps.push(frame(arr(fields),t("Chapda nom, öngda son maydoni.","Слева название, справа числовое поле.")));
      if(!/^\d+$/.test(fields[1])||Number(fields[1])>99){steps.push(frame(no,t("Son maydonining hammasi 0…99 ni ifodalaşi kerak.","Всё числовое поле должно представлять значение от 0 до 99.")));return result(no,steps);}
      const count=Number(fields[1]);steps.push(frame("count = "+count,t("Öqiş maydon oxiriga yetdi.","Разбор дошёл до конца поля.")));
      return result(yes+" · "+fields[0]+" · "+count,steps);
    });
  lab("records",t("Katalog yozuvini yangilaş","Обновление записи каталога"),
    t("Satrlarni nuqtali vergul bilan ajrating. Har bir yozuvda ID, nom va nusxalar soni bor.","Разделите записи точкой с запятой. Каждая содержит ID, название и число экземпляров."),
    [text("rows",t("ID|nom|son","ID|название|число"),"2|Atlas|3; 1|Luna|1"),number("id","ID",2,1,999),number("count",t("Yangi son","Новое количество"),5,0,99)],({rows,id,count})=>{
      const fields=rows.split(";").map(row=>row.trim().split("|").map(x=>x.trim()));
      const set=new Set(),data=[];
      for(const [idx,f] of fields.entries()){
        if(f.length!==3||!/^\d+$/.test(f[0])||Number(f[0])<1||Number(f[0])>999||!f[1]||!/^\d+$/.test(f[2])||Number(f[2])>99)bad(t("Xato yozuv raqami ","Ошибка в записи № ")+(idx+1));
        const key=Number(f[0]);if(set.has(key))bad(t("Takrorlangan ID ","Повторяющийся ID ")+key);set.add(key);data.push({id:key,name:f[1],qty:Number(f[2])});
      }
      const steps=[];let found=false;
      for(const book of data){steps.push(frame("id = "+book.id+" · "+book.name,check));if(book.id===id){steps.push(frame(book.qty+" → "+count,t("Faqat topilgan yozuv maydoni özgaradi.","Меняется поле только найденной записи.")));book.qty=count;found=true;break;}}
      if(!found){const msg=t("ID topilmadi","ID не найден");steps.push(frame(msg,t("Katalogda bu kalit yöq.","Такого ключа в каталоге нет.")));return result(msg,steps);}
      const output=data.sort((a,b)=>a.id-b.id).map(b=>b.id+" | "+b.name+" | "+b.qty).join("; ");
      steps.push(frame(output,t("Yozuvlar ID böyiça tartiblandi.","Записи упорядочены по ID.")));return result(output,steps);
    });
  lab("loan",t("Kitob holatini özgartiriş","Переходы состояния книги"),
    t("Boşlanğiç holat va amalni tanlang. Katalog ruxsat etilgan ötişnigina bajaradi.","Выберите начальное состояние и действие. Каталог выполнит только допустимый переход."),
    [menu("state",t("Holat","Состояние"),[["shelf",t("Tokçada","На полке")],["loan",t("Öquvçida","На руках")]]),mode(["borrow",t("Beriş","Выдать")],["return",t("Qaytariş","Вернуть")])],({state,mode})=>{
      const on=t("Tokçada","На полке"),off=t("Öquvçida","На руках"),allowed=(state==="shelf")===(mode==="borrow"),start=state==="shelf"?on:off, end=allowed?(state==="shelf"?off:on):start;
      return result(end,[frame(start,before),frame(mode==="borrow"?"borrow()":"giveBack()",allowed?t("Ötiş şartga mos.","Переход допустим."):t("Joriy holat bu amalga yöl qöymaydi.","Текущее состояние не допускает операцию.")),frame(end,t("Oxirgi holat katalogga yoziladi.","Конечное состояние сохраняется в каталоге."))]);
    });
  lab("alias",t("Nusxa, havola va körsatkiç","Копия, ссылка и указатель"),
    t("Xotiradagi A ni son deb olaylik. Ikkinçi nom orqali yozilganda nimani öqiymiz?","Пусть A — ячейка с числом. Что прочитаем после записи через второе имя?"),
    [number("a","A",10,-999,999),number("b",t("Yoziladigan son","Новое значение"),24,-999,999),mode(["copy",t("Nusxa","Копия")],["ref",t("Havola","Ссылка")],["ptr",t("Körsatkiç → A","Указатель → A")],["null","nullptr"])],({a,b,mode})=>{
      const steps=[frame("A = "+a,before)];let changed=a;
      if(mode==="copy"){steps.push(frame("B = A",t("B alohida obyekt.","B — отдельный объект.")),frame("B = "+b,t("Faqat nusxa özgaradi.","Меняется только копия.")));}
      else if(mode==="null"){steps.push(frame("p = nullptr",t("Körsatkiç obyektga boğlanmagan.","Указатель ни с чем не связан.")),frame("if (p) → false",t("Tekşiruv tufayli yozuv bajarilmaydi.","Проверка предотвращает обращение.")));}
      else{changed=b;steps.push(frame(mode==="ref"?"int& r = A":"int* p = &A",t("Manzil tirik A obyektiga tegişli.","Цель — живой объект A.")),frame((mode==="ref"?"r":"*p")+" = "+b,t("Ikkinçi nom orqali A ga yozildi.","Запись через второе обозначение меняет A.")));}
      steps.push(frame("A = "+changed,t("A ni öz nomi orqali qayta öqiymiz.","Снова читаем A по его имени.")));return result("A = "+changed,steps);
    });
  lab("ownership",t("Xotiraning yagona egasi","Единственный владелец памяти"),
    t("Egalikni köçiring yoki mavjud eganing sohadan çiqişini kuzating.","Передайте владение или проследите за выходом владельца из области видимости."),
    [number("x",t("Obyekt qiymati","Значение объекта"),42,-999,999),mode(["move","std::move"],["scope","RAII"],["reset","reset()"])],({x,mode})=>{
      const steps=[frame("p = make_unique<int>("+x+")",t("Obyekt yaratildi. p uning yagona egasi.","Объект создан. Его единственный владелец — p."))];
      if(mode==="move")steps.push(frame("q = std::move(p)",t("q egalikni oladi. p endi böş.","q принимает владение, p становится пустым.")),frame("*q = "+x,t("Obyekt tirik. Qiymat yangi ega orqali öqiladi.","Объект жив. Читаем значение через нового владельца.")));
      steps.push(frame(mode==="reset"?"p.reset()":mode==="move"?"~q()":"~p()",t("Ega resursni bir marta böşatadi.","Владелец освобождает ресурс ровно один раз.")));
      const end=t("Tirik obyektlar soni 0","Живых объектов 0");steps.push(frame(end,t("Böşatilgan obyektga murojaat tugadi.","Обращения к освобождённому объекту прекращены.")));return result(end,steps);
    });
  lab("files",t("Faylda qiymat qanday saqlanadi?","Как число хранится в файле?"),
    t("0…255 sonini matn yoki bir baytli ikkilik formatda yozib, qayta öqing. Baytlar xotirada taqlid qilinadi.","Запишите и прочитайте число 0…255 в текстовом или однобайтовом двоичном формате. Байты моделируются в памяти."),
    [number("n",t("Qiymat","Значение"),65,0,255),mode(["text",t("UTF-8 matn","Текст UTF-8")],["binary",t("Bir bayt","Один байт")])],({n,mode})=>{
      const bytes=mode==="text"?Array.from(encoder.encode(String(n))):[n];
      const hex=bytes.map(v=>v.toString(16).toUpperCase().padStart(2,"0")).join(" ");
      return result("0x "+hex+" → "+n,[frame(String(n),t("Dasturdagi son.","Число в программе.")),frame(hex,mode==="text"?t("Har bir önlik raqam alohida UTF-8 baytida saqlanadi.","Каждая десятичная цифра — отдельный байт UTF-8."):t("Sonning bevosita bayt qiymati yozildi.","Записано непосредственно байтовое значение числа.")),frame(bytes.length+t(" bayt"," байт"),t("Fayl mazmuni belgilangan formatda saqlandi.","Содержимое сохранено по выбранным правилам.")),frame("read → "+n,t("Öquvçi ham xuddi şu formatdan foydalanadi.","Чтение использует те же правила формата."))]);
    });
  lab("testcase",t("Çegaraviy sinov stendi","Стенд граничных тестов"),
    t("Talab böyiça 0…99 qabul qilinadi. Qaysi kirişlar dasturdagi bitta belgilik xatoni oçadi?","По условию допустимы значения 0…99. Какие входы обнаружат ошибку в одном знаке?"),
    [itemsField("-1 0 98 99 100"),mode(["bug","0 <= n && n < 99"],["fix","0 <= n && n <= 99"])],({seq,mode})=>{
      const inputs=nums(seq);let passed=0;
      const steps=inputs.map(v=>{
        const wanted=v>=0&&v<=99, got=v>=0&&(mode==="bug"?v<99:v<=99);
        if(wanted===got)passed++;
        return frame("n = "+v+" · "+(wanted===got?t("Ötdi","Пройдено"):t("Xato","Ошибка")),t("Kutilgan ","Ожидалось ")+wanted+t(" · olingan "," · получено ")+got);
      });
      return result(passed+" / "+inputs.length,steps);
    });
  function mount(container) {
    const spec=definitions[container.dataset.experiment]; if (!spec) return;
    const heading=node("h3","",spec.title),prompt=node("p","lab-prompt",spec.prompt);
    const fields=node("div","lab-fields"), out=node("output","lab-answer");
    out.setAttribute("aria-live","polite");
    const inputs=new Map();
    for(const f of spec.fields) {
      const label=node("label","lab-field");label.append(node("span","",f.label));
      const el=node(f.type==="select"?"select":"input");
      if(f.type==="select"){f.options.forEach(([key,name])=>{const opt=node("option","",name);opt.value=key;el.append(opt);});}
      else{el.type=f.type;if(f.type==="number"){el.min=f.min;el.max=f.max;el.step=f.step;}else{el.maxLength=200;el.spellcheck=false;}}
      el.name=f.key;el.value=f.initial;label.append(el);fields.append(label);inputs.set(f.key,el);
      el.addEventListener(el.tagName==="SELECT"?"change":"input",update);
    }
    const reset=control(t("Qiymatlarni tiklaş","Сбросить значения"),()=>{
      spec.fields.forEach(f=>{inputs.get(f.key).value=f.initial;}); update();
    });
    const actions=node("div","lab-actions");actions.append(reset);
    container.append(heading,prompt,fields,actions,out);
    const trace=timeline(container);
    function update(){
      const v={}; const label=t("Natija","Результат");
      for(const f of spec.fields) {
        const el=inputs.get(f.key);el.removeAttribute("aria-invalid");
        if(f.type==="number"&&(!el.value.trim()||!el.validity.valid)){
          el.setAttribute("aria-invalid","true");
          out.textContent=f.label+" · "+t("son kiriting: ","введите число: ")+f.min+"…"+f.max;
          container.classList.add("has-error");trace.set([]);return;
        }
        v[f.key]=f.type==="number"?Number(el.value):el.value;
      }
      try{
        const res=spec.run(v);container.classList.remove("has-error");out.textContent=label+" · "+res.summary;trace.set(res.steps);
      }catch(error){
        if(!(error instanceof RangeError))throw error;
        container.classList.add("has-error");out.textContent=error.message;trace.set([]);
      }
    }
    update();
  }
  document.querySelectorAll("[data-experiment]").forEach(mount);
})();
