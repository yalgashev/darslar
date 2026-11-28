"""Render both static subject catalogs after editing courses.json. Run: python catalog/build.py"""
from html import escape
import json
from pathlib import Path
from string import Template

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
PAGES = {"uz": "index.html", "ru": "index_ru.html"}
UI = {
    "uz": dict(catalog="Fanlar katalogi", university="Samarqand davlat universiteti", skip="Mazmunga ötiş",
               size="Matn ölçami", smaller="Matnni kiçraytiriş", normal="Odatiy ölçam", larger="Matnni kattalaştiriş",
               dark="Tun rejimi", language="Til", top="Yuqoriga", open="Ma’ruzalarni oçiş"),
    "ru": dict(catalog="Каталог дисциплин", university="Самаркандский государственный университет", skip="К содержанию",
               size="Размер текста", smaller="Уменьшить текст", normal="Обычный размер", larger="Увеличить текст",
               dark="Тёмная тема", language="Язык", top="Наверх", open="Открыть лекции"),
}
LOCALES = {"uz": {"uz": "Özbekça", "ru": "Rusça"}, "ru": {"uz": "Узбекский", "ru": "Русский"}}
ICONS = {
    "terminal": '<rect x="3" y="5" width="26" height="22" rx="4"/><path d="m8 12 5 4-5 4m8 1h7"/>',
    "cluster": '<rect x="11" y="3" width="10" height="8" rx="2"/><path d="M16 11v6M6.5 21v-4h19v4"/><rect x="2" y="21" width="9" height="8" rx="2"/><rect x="21" y="21" width="9" height="8" rx="2"/>',
    "book": '<path d="M3 6q7-2 13 2 6-4 13-2v21q-7-2-13 2-6-4-13-2zM16 8v21"/>',
}

def counted(n, lang, uz, forms):
    if lang == "uz":
        return f"{n} ta {uz}"
    form = 2 if 11 <= n % 100 <= 14 else 0 if n % 10 == 1 else 1 if 2 <= n % 10 <= 4 else 2
    return f"{n} {forms[form]}"

def lectures(n, lang):
    return counted(n, lang, "ma’ruza", ("лекция", "лекции", "лекций"))

def language_links(lang):
    return " ".join(
        f'<a href="{href}" lang="{key}" hreflang="{key}"' +
        (' aria-current="page"' if key == lang else '') + f'>{key.upper()}</a>'
        for key, href in PAGES.items()
    )

def subject_card(course, lang):
    editions = course["editions"]
    edition = lang if lang in editions else next(iter(editions))
    href = editions[edition]
    if not (ROOT / href).is_file():
        raise FileNotFoundError(href)
    style = course.get("icon", "book")
    if style not in ICONS:
        style = "book"
    available = " · ".join(LOCALES[lang].get(code, code) for code in editions)
    code = escape(course["slug"], quote=True)
    quiz = counted(course["questions"], lang, "test savoli", ("тестовый вопрос", "тестовых вопроса", "тестовых вопросов"))
    title = escape(course["title"][lang])
    summary = escape(course["summary"][lang])
    return f'''      <li><article class="subject subject-{style}">
        <div class="subject-meta"><span class="subject-icon" aria-hidden="true"><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">{ICONS[style]}</svg></span><span>{escape(available)}</span></div>
        <h2 id="subject-{code}">{title}</h2><p class="subject-description">{summary}</p>
        <div class="subject-bottom"><p class="subject-stats"><span>{lectures(course["lectures"],lang)}</span><span>{quiz}</span></p>
        <a class="subject-link" href="{escape(href,quote=True)}" hreflang="{edition}" aria-labelledby="open-{code} subject-{code}"><span id="open-{code}">{UI[lang]["open"]}</span></a></div>
      </article></li>'''

def build():
    courses = json.loads((HERE / "courses.json").read_text("utf-8-sig"))
    if len({course["slug"] for course in courses}) != len(courses):
        raise ValueError("Course slugs must be unique.")
    template = Template((HERE / "page.tmpl").read_text("utf-8-sig"))
    for lang, name in PAGES.items():
        n = counted(len(courses), lang, "fan", ("дисциплина", "дисциплины", "дисциплин"))
        total = lectures(sum(course["lectures"] for course in courses), lang)
        page = template.substitute(UI[lang], lang=lang, home=name, counts=f"{n} · {total}",
                                   languages=language_links(lang), cards="\n".join(subject_card(c, lang) for c in courses))
        (ROOT / name).write_text(page.rstrip() + "\n", encoding="utf-8")

if __name__ == "__main__":
    build()
