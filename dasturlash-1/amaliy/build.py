"""Build the static reading pages and source ZIP. Requires Python 3 and PowerShell 7."""
from pathlib import Path
from html import escape, unescape
from zipfile import ZipFile, ZIP_DEFLATED
import json
import re
import subprocess

HERE = Path(__file__).resolve().parent
SITE = HERE.parent.parent
PAGE = {"uz":"index.html", "ru":"index_ru.html"}
TITLES = (
    ("Dasturlaş muhitini sozlaş", "Настройка среды программирования"),
    ("Psevdokod va blok-sxema", "Псевдокод и блок-схема"),
    ("Özgaruvçilar va kiritiş-çiqariş", "Переменные, ввод и вывод"),
    ("Matematik ifodalar", "Математические выражения"),
    ("Şartli tarmoqlaniş", "Условные конструкции"),
    ("Köp variantli tanlaş", "Выбор из нескольких вариантов"),
    ("Şartli takrorlaş", "Циклы с условием"),
    ("Hisoblagiçli va içma-iç sikllar", "Циклы со счётчиком и вложенные циклы"),
    ("Funksiyalar va parametrlar", "Функции и параметры"),
    ("Köriniş sohasi va argumentlar", "Область видимости и передача аргументов"),
    ("Rekursiya va iteratsiya", "Рекурсия и итерация"),
    ("Bir ölçamli massivlar", "Одномерные массивы"),
    ("Ikki ölçamli massivlar", "Двумерные массивы и матрицы"),
    ("Çiziqli va binar qidiriş", "Линейный и двоичный поиск"),
    ("Saralaş algoritmlari", "Алгоритмы сортировки"),
    ("Belgilar va satrlar", "Символы и строки"),
    ("Tuzilmalar va yozuvlar", "Структуры и записи"),
    ("Nusxa va havola", "Копирование и ссылки"),
    ("Fayllar bilan işlaş", "Работа с файлами"),
    ("Modulli dastur va sinovlar", "Модульная программа и тестирование"),
    ("Yakuniy konsol loyihasi", "Итоговый консольный проект"),
)
LECTURES = (1,2,3,4,5,5,6,7,8,8,9,10,11,11,11,12,13,14,15,15,15)
GROUPS = ((1,4,"Dastur tuziş asoslari","Основы программирования"),
          (5,11,"Şartlar, sikllar va funksiyalar","Условия, циклы и функции"),
          (12,18,"Massivlar, satrlar va yozuvlar","Массивы, строки и записи"),
          (19,21,"Fayllar va yakuniy loyiha","Файлы и итоговый проект"))
SLUGS = ["plan"] + [f"section-{i}" for i in range(1,11)] + ["references"]

def read(path):
    return path.read_text(encoding="utf-8-sig")

def plain(markup):
    return unescape(re.sub("<[^>]+>", "", markup)).strip()

def write(path, body):
    path.write_text(body, encoding="utf8")

def render_markdown():
    script = r"""
$ErrorActionPreference='Stop'
[Console]::OutputEncoding=[Text.UTF8Encoding]::new($false)
$out=@{}
foreach($n in 1..21){
  foreach($lang in @('uz','ru')){
    $out["$n.$lang"]=(ConvertFrom-Markdown -LiteralPath "A$n/A$n.$lang.md").Html
  }
}
ConvertTo-Json -Compress -InputObject $out
"""
    result=subprocess.run(["pwsh","-NoProfile","-NonInteractive","-Command",script],cwd=HERE,
                          check=True,stdout=subprocess.PIPE,encoding="utf8")
    return json.loads(result.stdout)

def layout(lang, depth, title, content, reading=False):
    ru=lang=="ru"; page=PAGE[lang]; base="../"*depth
    # Reuse the course's university masthead, language switch and reading controls.
    template=read((SITE/"maruza1" if reading else SITE/"dasturlash-1")/page)
    header=re.search(r"<header\b.*?</header>",template,re.S)[0]
    header=header.replace('src="../assets/','src="'+base+'assets/')
    header=re.sub(r'(<a class="brand" href=")[^"]+',lambda m:m[1]+base+page,header,count=1)
    up="../"+page
    up_label=("Все практические работы" if ru else "Barça amaliy işlar") if reading else ("Программирование I" if ru else "Dasturlaş I")
    header=re.sub(r'<a class="home-link" href="[^"]+">.*?</a>',
                  lambda m:f'<a class="home-link" href="{up}">← {up_label}</a>',header,count=1)
    foot='<footer><div class="wrap"><span>'+('Программирование I' if ru else 'Dasturlaş I')+'</span><a href="'+up+'">'+up_label+'</a></div></footer>'
    top_button=re.search(r'<button class="to-top".*?</button>',template,re.S)[0]
    skip="К содержанию" if ru else "Mazmunga ötiş"
    return f'''<!doctype html>
<html lang="{lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="color-scheme" content="light dark"><title>{escape(title)}</title><link rel="stylesheet" href="{base}css/style.css"><link rel="stylesheet" href="{base}dasturlash-1/amaliy/practice.css"><script defer src="{base}js/main.js"></script></head>
<body><a class="skip" href="#main">{skip}</a><div class="read-progress" aria-hidden="true"></div>{header}
<main id="main" class="wrap practice-main">{content}</main>{foot}{top_button}</body></html>
'''

def catalog(lang):
    ru=lang=="ru";key=int(ru);page=PAGE[lang]
    title="Практические работы" if ru else "Amaliy işlar"
    intro=("21 работа по C++17 с примерами, схемами и 15 индивидуальными вариантами по каждой теме."
           if ru else "C++17 böyiça 21 ta amaliy iş. Har bir mavzuda namuna, çizma va 15 ta individual variant bor.")
    download="Скачать все материалы" if ru else "Barça materiallarni yuklab oliş"
    collection="Сборник A4–A21" if ru else "A4–A21 qöllanmasi"
    content=f'<div class="chapter-hero practical-cover"><p class="eyebrow">{"Программирование I" if ru else "Dasturlaş I"}</p><h1>{title}</h1><p>{intro}</p><div class="resource-actions"><a href="A1-A21.materiallar.zip" download>{download} (ZIP)</a><a href="A4-A21.uz-ru.docx" download>{collection} (Word)</a></div></div>'
    for start,end,uz,russian in GROUPS:
        content+=f'<section class="practice-group"><h2>{russian if ru else uz}</h2><ul class="resource-list">'
        for n in range(start,end+1):
            label=escape(TITLES[n-1][key])
            content+=f'<li><a class="resource-title" href="A{n}/{page}"><span class="work-id">A{n}</span><span>{label}</span></a><a class="download-one" href="A{n}/A{n}.uz-ru.docx" download aria-label="A{n} · {label} (Word)">Word <span aria-hidden="true">↓</span></a></li>'
        content+='</ul></section>'
    write(HERE/page,layout(lang,2,title,content))

def chapter(n,lang,raw):
    ru=lang=="ru";page=PAGE[lang];id_=f"A{n}"
    m=re.match(r"\s*<h1\b[^>]*>(.*?)</h1>",raw,re.S)
    if not m: raise ValueError(id_+" missing title")
    original=plain(m[1]);title=re.sub(r'^.*?\.\s+', '', original, count=1)
    pieces=re.split(r'<h2\b[^>]*>(.*?)</h2>',raw[m.end():],flags=re.S)
    if len(pieces)!=1+2*len(SLUGS):raise ValueError((id_,lang,len(pieces)))
    lead=re.sub(r'^\s*<p><em>[^<]*</em></p>', '', pieces[0],count=1)
    name="Практическая работа" if ru else "Amaliy iş"
    lec=LECTURES[n-1];lec_url=f"../../../maruza{lec}/{page}#interactive-lab"
    lec_text=f"Интерактивное задание лекции {lec}" if ru else f"{lec}-ma’ruzaning interaktiv maşqi"
    titlebar=f'<div class="chapter-hero practical-cover"><p class="eyebrow">{name} {id_}</p><h1>{escape(title)}</h1><div class="resource-actions"><a download href="{id_}.uz-ru.docx">{"Скачать Word" if ru else "Word faylini yuklab oliş"}</a><a href="{lec_url}">{lec_text}</a></div></div>'
    nav=[];sections=[]
    for j,slug in enumerate(SLUGS):
        heading=plain(pieces[1+2*j]);body=pieces[2+2*j]
        # Keep wide data and source code scrollable without scrolling the whole page.
        body=body.replace("<table>",'<div class="lab-table"><table>').replace("</table>","</table></div>")
        nav.append(f'<a href="#{slug}" data-spy="{slug}">{escape(heading)}</a>')
        sections.append(f'<section id="{slug}"><h2>{escape(heading)}</h2>{body}</section>')
    toc="Содержание" if ru else "Mundarija"; close="Закрыть" if ru else "Yopiş"
    sidebar=f'<aside id="contents" class="toc"><div class="toc-head"><b>{toc}</b><button data-toc-close aria-label="{close}">×</button></div><nav aria-label="{toc}">{"".join(nav)}</nav></aside><div class="scrim" hidden></div>'
    ends=[]
    if n>1:ends.append(f'<a href="../A{n-1}/{page}">← A{n-1} · {escape(TITLES[n-2][int(ru)])}</a>')
    if n<len(TITLES):ends.append(f'<a href="../A{n+1}/{page}">A{n+1} · {escape(TITLES[n][int(ru)])} →</a>')
    content=titlebar+f'<div class="reading-layout">{sidebar}<article class="textbook practical-text">{lead}{"".join(sections)}<nav class="lab-neighbours" aria-label="{name}">{"".join(ends)}</nav></article></div>'
    write(HERE/id_/page,layout(lang,3,original,content,True))

def archive():
    files=[HERE/"A4-A21.uz-ru.docx"]
    for n in range(1,len(TITLES)+1):
        files.extend(sorted(f for f in (HERE/f"A{n}").rglob("*") if f.is_file() and f.suffix in {".md",".cpp",".hpp",".txt",".svg",".docx"} and not f.name.startswith("~$")))
    # Stable archive metadata avoids changes when the sources are unchanged.
    from zipfile import ZipInfo
    with ZipFile(HERE/"A1-A21.materiallar.zip","w",compression=ZIP_DEFLATED) as z:
        for f in files:
            info=ZipInfo(f.relative_to(HERE).as_posix());info.compress_type=ZIP_DEFLATED
            z.writestr(info,f.read_bytes())

def attach_lectures():
    """Connect the landing pages and existing lecture pages to the new learning resources."""
    def once(text, old, new):
        if text.count(old)!=1:
            raise ValueError("Could not locate a unique insertion point: "+old[:80])
        return text.replace(old,new,1)

    def add_assets(text, tags):
        return once(text,"</head>","\n"+"\n".join(tags)+"\n</head>")

    for lang,page in PAGE.items():
        ru=lang=="ru"
        activity="Интерактивное задание" if ru else "Interaktiv maşq"
        index=SITE/"dasturlash-1"/page
        text=read(index)
        if 'class="course-collections"' not in text:
            text=add_assets(text,['<link rel="stylesheet" href="amaliy/practice.css">'])
            text=text.replace("Курс лекций" if ru else "Ma’ruzalar töplami",
                              "Лекции и практические работы" if ru else "Ma’ruzalar va amaliy işlar")
            lectures="Лекции" if ru else "Ma’ruzalar"
            practice="Практические работы" if ru else "Amaliy işlar"
            nav=f'<nav class="course-collections" aria-label="{"Разделы курса" if ru else "Kurs bölimlari"}"><a href="#lectures">{lectures}<span>15</span></a><a href="amaliy/{page}">{practice}<span>21</span></a></nav>'
            text=once(text,'<div class="section-title">',nav+'<div class="section-title" id="lectures">')
            quiz_name="quiz_ru.html" if ru else "quiz.html"
            for n in range(1,16):
                marker=f'<a class="quiz-link" href="../maruza{n}/{quiz_name}">'
                text=once(text,marker,f'<a class="course-activity-link" href="../maruza{n}/{page}#interactive-lab">{activity}</a>'+marker)
            write(index,text)
        for n in range(1,16):
            path=SITE/f"maruza{n}"/page
            text=read(path)
            if f'data-lesson-activity="{n}"' in text:continue
            prefix="../dasturlash-1/"
            script="lessons-01-08.js" if n<=8 else "lessons-09-15.js"
            text=add_assets(text,[f'<link rel="stylesheet" href="{prefix}amaliy/practice.css">',
                                  f'<link rel="stylesheet" href="{prefix}activities/player.css">',
                                  f'<script defer src="{prefix}activities/{script}"></script>',
                                  f'<script defer src="{prefix}activities/player.js"></script>'])
            anchor='<a href="#glossary" data-spy="glossary">'
            text=once(text,anchor,f'<a href="#interactive-lab" data-spy="interactive-lab">{activity}</a>'+anchor)
            head=re.search(r'<div class="chapter-hero">.*?</div>',text,re.S)
            link=re.search(r'<a href="quiz(?:_ru)?\.html">.*?</a>',head[0],re.S)[0]
            revised=head[0].replace(link,f'<div class="lecture-actions">{link}<a href="#interactive-lab">{activity}</a></div>')
            text=once(text,head[0],revised)
            linked=[]
            for i,lecture in enumerate(LECTURES,1):
                if lecture==n:
                    linked.append(f'<a href="{prefix}amaliy/A{i}/{page}">A{i} · {escape(TITLES[i-1][int(ru)])}</a>')
            fallback=("Включите JavaScript для пошагового задания или откройте практическую работу ниже." if ru else
                      "Qadamlarni kuzatiş uçun JavaScript’ni yoqing yoki quyidagi amaliy işni oçing.")
            links_label="Практические работы по теме" if ru else "Mavzuga oid amaliy işlar"
            new=f'<section id="interactive-lab" class="lesson-activity" data-lesson-activity="{n}"><noscript><h2>{activity}</h2><p>{fallback}</p></noscript></section><nav class="related-work" aria-label="{links_label}">{"".join(linked)}</nav>'
            text=once(text,'<section id="glossary">',new+'<section id="glossary">')
            write(path,text)

if __name__=="__main__":
    markdown=render_markdown()
    for lang in PAGE:
        catalog(lang)
        for n in range(1,len(TITLES)+1):
            chapter(n,lang,markdown[f"{n}.{lang}"])
    archive()
    attach_lectures()
