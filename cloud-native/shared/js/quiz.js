(() => {
  'use strict';

  const form = document.getElementById('quiz-form');
  const result = document.getElementById('quiz-result');
  if (!form || !result) return;

  const questions = Array.from(form.querySelectorAll('.quiz-question'));
  const checkedClasses = ['is-correct', 'is-wrong', 'is-missing'];
  let checked = false;

  function clearQuestion(fieldset) {
    fieldset.classList.remove(...checkedClasses);
    const feedback = fieldset.querySelector('.feedback');
    feedback.textContent = '';
    feedback.hidden = true;
  }

  function showResult(message) {
    result.hidden = false;
    result.textContent = message;
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    let correct = 0;
    let unanswered = 0;
    let firstMissing = null;

    for (const fieldset of questions) {
      clearQuestion(fieldset);
      const feedback = fieldset.querySelector('.feedback');
      const selected = fieldset.querySelector('input[type="radio"]:checked');
      if (!selected) {
        unanswered++;
        if (!firstMissing) firstMissing = fieldset;
        fieldset.classList.add('is-missing');
        feedback.textContent = 'Javob tanlang.';
      } else {
        const answers = Array.from(fieldset.querySelectorAll('input[type="radio"]'));
        const correctOption = answers.find(input => input.value === fieldset.dataset.answer);
        const isCorrect = selected === correctOption;
        if (isCorrect) correct++;
        fieldset.classList.add(isCorrect ? 'is-correct' : 'is-wrong');
        const correctText = correctOption.labels[0].textContent.trim();
        const finding = isCorrect ? 'Toʻgʻri.' : 'Toʻgʻri javob: ' + correctText;
        feedback.textContent = finding + ' ' + feedback.dataset.why;
      }
      feedback.hidden = false;
    }

    checked = true;
    const score = 'Toʻgʻri javoblar: ' + correct + ' / ' + questions.length + '.';
    if (unanswered) {
      showResult(score + ' Javobsiz savollar: ' + unanswered + '. Ularni toʻldirib, qayta tekshiring.');
      firstMissing.querySelector('input[type="radio"]').focus();
    } else {
      showResult(score + ' Har bir savol ostida javob izohi berilgan.');
      result.focus();
    }
  });

  form.addEventListener('change', event => {
    const fieldset = event.target.closest('.quiz-question');
    if (!checked || !fieldset) return;
    clearQuestion(fieldset);
    showResult('Javob oʻzgartirildi. Yangilangan natijani olish uchun testni qayta tekshiring.');
  });

  form.addEventListener('reset', () => {
    for (const fieldset of questions) clearQuestion(fieldset);
    checked = false;
    showResult('Javoblar tozalandi. Testni qaytadan boshlashingiz mumkin.');
  });
})();
