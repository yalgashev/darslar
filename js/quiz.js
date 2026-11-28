/* A quiz host names its adjacent JSON payload with data-source.
   Each question has prompt, options, a zero-based correct index, and explanation. */
(() => {
  "use strict";
  function node(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
  }

  function mount(host) {
    const {questions, labels} = JSON.parse(document.getElementById(host.dataset.source).textContent);
    const answers = questions.map(() => null);
    let index = 0;
    host.classList.add("quiz-box");
    const info = node("div","quiz-info");
    const position = node("span");
    const score = node("span");
    score.setAttribute("aria-live","polite");
    info.append(position, score);
    const meter = node("div","quiz-meter");
    const fill = node("span");
    meter.append(fill);
    host.append(info,meter);
    const cards = questions.map((question, n) => {
      const card = node("div","quiz-prompt");
      const title = node("h3","",question.prompt);
      title.tabIndex = -1;
      const choices = node("div","choices");
      choices.setAttribute("role","group");
      choices.setAttribute("aria-label",question.prompt);
      const feedback = node("p","feedback");
      feedback.setAttribute("role","status");
      question.options.forEach((option, i) => {
        const button = node("button","choice");
        button.type = "button";
        button.append(node("b","",String.fromCharCode(65+i)), node("span","",option));
        choices.append(button);
        button.addEventListener("click", () => {
          if (answers[n] !== null) return;
          answers[n] = i;
          choices.querySelectorAll("button").forEach((b, k) => {
            b.disabled = true;
            b.classList.toggle("good", k === question.correct);
            b.classList.toggle("bad", k === i && i !== question.correct);
          });
          const right = i === question.correct;
          const message = right ? labels.correct + ". " :
            labels.wrong + ". " + labels.correctAnswer + ": " + question.options[question.correct] + " ";
          feedback.textContent = message + question.explanation;
          refresh();
          next.focus({preventScroll:true});
        });
      });
      card.append(title,choices,feedback);
      host.append(card);
      return card;
    });
    const result = node("div","result");
    result.tabIndex = -1;
    const resultTitle = node("h3");
    const resultScore = node("p");
    result.append(resultTitle,resultScore);
    const nav = node("div","quiz-nav");
    const prev = node("button","button",labels.prev);
    const next = node("button","button primary");
    const reset = node("button","button",labels.reset);
    nav.append(prev,reset,next);
    host.append(result,nav);
    function refresh() {
      const count = answers.filter(v => v !== null).length;
      const correct = answers.reduce((sum,a,n) => sum + Number(a === questions[n].correct),0);
      const done = index === questions.length;
      const total = questions.length;
      cards.forEach((card,n) => {card.hidden = n !== index;});
      result.hidden = !done;
      prev.disabled = index === 0;
      next.hidden = done;
      next.disabled = !done && answers[index] === null;
      reset.disabled = !count;
      next.textContent = index === total-1 ? labels.finish : labels.next;
      position.textContent = done ? labels.result : labels.question + " " + (index+1) + " / " + total;
      score.textContent = labels.score + ": " + correct + " / " + total;
      fill.style.width = (count/total*100) + "%";
      resultTitle.textContent = Math.round(correct/total*100) + "%";
      resultScore.textContent = labels.score + ": " + correct + " / " + total;
    }
    function navigate(n) {
      index = n;
      refresh();
      const target = cards[index]?.querySelector("h3") || result;
      target.focus({preventScroll:true});
      if (host.getBoundingClientRect().top < 90) host.scrollIntoView({block:"start"});
    }
    prev.addEventListener("click", () => navigate(index-1));
    next.addEventListener("click", () => navigate(index+1));
    reset.addEventListener("click", () => {
      answers.fill(null);
      cards.forEach(card => {
        card.querySelectorAll("button").forEach(b => {b.disabled = false; b.classList.remove("good","bad");});
        card.querySelector(".feedback").textContent = "";
      });
      navigate(0);
    });
    refresh();
  }
  document.querySelectorAll("[data-quiz]").forEach(mount);
})();

