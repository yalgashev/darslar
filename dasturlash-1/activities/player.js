(() => {
  "use strict";

  const messages = {
    uz: {
      preset: "Namuna", custom: "Tahrirlangan kiriş", run: "Işga tuşiriş",
      previous: "Oldingi qadam", next: "Keyingi qadam", showResult: "Natijani köriş",
      replay: "Qadamlarni qayta köriş", result: "Natija",
      progress: (position, total) => `Qadam ${position} / ${total}`,
      invalid: "Kiriş ma’lumotlarini tekşirib, qayta urinib köring.",
      unavailable: "Maşqni yuklab bölmadi. Sahifani qayta oçing."
    },
    ru: {
      preset: "Пример", custom: "Изменённые данные", run: "Запустить",
      previous: "Предыдущий шаг", next: "Следующий шаг", showResult: "Показать результат",
      replay: "Посмотреть шаги ещё раз", result: "Результат",
      progress: (position, total) => `Шаг ${position} из ${total}`,
      invalid: "Проверьте входные данные и попробуйте ещё раз.",
      unavailable: "Не удалось загрузить упражнение. Откройте страницу ещё раз."
    }
  };

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function button(text, primary = false) {
    const classes = "activity-button" + (primary ? " activity-primary" : "");
    const node = element("button", classes, text);
    node.type = "button";
    return node;
  }

  function mount(section, number) {
    if (section.dataset.activityReady) return;
    const language = document.documentElement.lang.toLowerCase().startsWith("ru") ? "ru" : "uz";
    const words = messages[language];
    const model = window.DasturLessonActivities?.[section.dataset.lessonActivity];
    if (!model || typeof model.evaluate !== "function") {
      section.append(element("p", "activity-error", words.unavailable));
      return;
    }
    section.dataset.activityReady = "true";
    const id = `lesson-exercise-${number}`;
    const title = element("h2", "activity-title", model.title[language]);
    title.id = id + "-title";
    section.setAttribute("aria-labelledby", title.id);
    const intro = element("p", "activity-intro", model.intro[language]);
    const panel = element("div", "activity-panel");
    const form = element("form", "activity-form");

    const input = element("textarea", "activity-input");
    input.id = id + "-input";
    input.rows = 3;
    input.spellcheck = false;
    input.setAttribute("autocapitalize", "off");
    input.setAttribute("autocomplete", "off");
    const inputLabel = element("label", "activity-label", model.inputLabel[language]);
    inputLabel.htmlFor = input.id;

    const presets = model.presets ?? [];
    const chooser = element("select", "activity-select");
    if (presets.length) {
      const presetLabel = element("label", "activity-preset-label", words.preset);
      chooser.id = id + "-preset";
      presetLabel.htmlFor = chooser.id;
      const presetRow = element("div", "activity-preset");
      const custom = element("option", "", words.custom);
      custom.value = "";
      custom.disabled = true;
      chooser.append(custom);
      presets.forEach((preset, index) => {
        const choice = element("option", "", preset.label[language]);
        choice.value = String(index);
        chooser.append(choice);
      });
      chooser.value = "0";
      input.value = presets[0].input;
      presetRow.append(presetLabel, chooser);
      form.append(presetRow);
    }
    const error = element("p", "activity-error");
    error.id = id + "-error";
    error.setAttribute("role", "alert");
    error.hidden = true;
    const run = button(words.run, true);
    run.type = "submit";
    form.append(inputLabel, input, error, run);

    const trace = element("div", "activity-trace");
    trace.hidden = true;
    const step = element("div", "activity-step");
    step.tabIndex = -1;
    step.setAttribute("role", "group");
    const counter = element("p", "activity-counter");
    const stepTitle = element("h3", "activity-step-title");
    const value = element("div", "activity-value");
    counter.id = id + "-counter";
    stepTitle.id = id + "-heading";
    value.id = id + "-value";
    step.setAttribute("aria-labelledby", counter.id + " " + stepTitle.id);
    step.setAttribute("aria-describedby", value.id);
    const meter = element("div", "activity-track");
    meter.setAttribute("aria-hidden", "true");
    const fill = element("div", "activity-fill");
    meter.append(fill);
    step.append(counter, meter, stepTitle, value);
    const toolbar = element("div", "activity-actions");
    const previous = button(words.previous);
    const forward = button(words.next, true);
    const announcement = element("div", "activity-sr");
    announcement.setAttribute("role", "status");
    toolbar.append(previous, forward);
    trace.append(step, toolbar, announcement);
    panel.append(form, trace);
    section.append(title, intro, panel);

    let execution = null;
    let index = 0;

    function clearRun() {
      execution = null;
      trace.hidden = true;
      value.textContent = "";
      announcement.textContent = "";
      error.hidden = true;
      error.textContent = "";
      input.removeAttribute("aria-invalid");
      input.removeAttribute("aria-describedby");
    }

    function showStep(focusStep = false) {
      const total = execution.steps.length + 1;
      const final = index === total - 1;
      counter.textContent = words.progress(index + 1, total);
      fill.style.width = `${100 * (index + 1) / total}%`;
      stepTitle.textContent = final ? words.result : execution.steps[index].label;
      value.textContent = final ? execution.result : execution.steps[index].value;
      previous.disabled = index === 0;
      forward.textContent = final ? words.replay : index === total - 2 ? words.showResult : words.next;
      toolbar.hidden = total === 1;
      trace.hidden = false;
      if (focusStep) {
        step.focus();
      } else {
        announcement.textContent = [counter.textContent, stepTitle.textContent, value.textContent].join(". ");
      }
    }

    chooser.addEventListener("change", () => {
      const chosen = presets[Number(chooser.value)];
      if (!chosen) return;
      input.value = chosen.input;
      clearRun();
    });
    input.addEventListener("input", () => {
      const match = presets.findIndex(preset => preset.input === input.value);
      chooser.value = match < 0 ? "" : String(match);
      clearRun();
    });
    form.addEventListener("submit", event => {
      event.preventDefault();
      clearRun();
      let evaluated;
      try {
        evaluated = model.evaluate(input.value, language);
      } catch {
        evaluated = { error: words.invalid };
      }
      if (!Array.isArray(evaluated?.steps) || typeof evaluated.result !== "string") {
        error.textContent = evaluated?.error || words.invalid;
        error.hidden = false;
        input.setAttribute("aria-invalid", "true");
        input.setAttribute("aria-describedby", error.id);
        input.focus();
        return;
      }
      execution = evaluated;
      index = 0;
      showStep(true);
    });
    previous.addEventListener("click", () => {
      if (!execution || index <= 0) return;
      index -= 1;
      showStep(index === 0);
    });
    forward.addEventListener("click", () => {
      if (!execution) return;
      index = index === execution.steps.length ? 0 : index + 1;
      showStep();
    });
  }

  function start() {
    document.querySelectorAll("[data-lesson-activity]").forEach(mount);
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start, { once: true });
  } else {
    start();
  }
})();
