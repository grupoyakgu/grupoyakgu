#!/usr/bin/env python3
"""One-off import: builds the filterable news list of public/_pages/{es,en}/actualidad.html
from data/actualidad-externas.json (external articles) plus the 3 internal articles already on
the page. It refuses to run on a page that already has the filters. To add news later, add a
card by hand in both actualidad.html files (copy an existing one and set data-cat / data-date).
"""
import html, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = json.load(open(os.path.join(ROOT, "data/actualidad-externas.json"), encoding="utf8"))
PAGE_SIZE = 10

UI = {
    "es": {"all": "Todas", "read": "Leer la noticia", "nav": "Categorías de noticias", "more": "Ver más noticias",
           "shown": "Mostrando {a} de {b}", "empty": "No hay noticias en esta categoría.", "title": "Últimas noticias"},
    "en": {"all": "All", "read": "Read the article", "nav": "News categories", "more": "Show more news",
           "shown": "Showing {a} of {b}", "empty": "There are no news items in this category.", "title": "Latest news"},
}
e = html.escape


def internal_items(lang, page):
    """Existing internal cards, tagged with category/date."""
    meta = {i["slug"]: i for i in DATA["internal"]}
    out = []
    for m in re.finditer(r'<div class="actualidad-item">.*?</div>\s*</div>\s*</div>', page, re.S):
        block = m.group(0)
        slug = re.search(r"entrada=([a-z0-9-]+)", block).group(1)
        d = meta[slug]
        block = block.replace('<div class="actualidad-item">',
                              f'<div class="actualidad-item" data-cat="{d["cat"]}" data-date="{d["date"]}">', 1)
        out.append((d["date"], block))
    return out


def external_item(a, lang):
    cat = DATA["categories"][a["cat"]][lang]
    return (a["date"], f'''<div class="actualidad-item" data-cat="{a["cat"]}" data-date="{a["date"]}">
                        <div class="item-date">{a["shown"]}</div>
                        <div class="item-image item-tile" aria-hidden="true">
                            <span class="tile-dash"></span>
                            <span class="tile-cat">{e(cat)}</span>
                        </div>
                        <div class="item-info">
                            <h3 class="info-title">{e(a["title"])}</h3>
                            <p class="info-source">{e(a["source"][lang])}</p>
                            <p class="info-description">{e(a[lang])}</p>
                            <div class="info-bottom">
                                <a href="{e(a["link"])}" target="_blank" rel="noopener noreferrer"
                                    class="button button-dark bottom-moreinfo">{UI[lang]["read"]}</a>
                            </div>
                        </div>
                    </div>''')


def build(lang):
    path = os.path.join(ROOT, f"public/_pages/{lang}/actualidad.html")
    page = open(path, encoding="utf8").read()
    if "data-filter" in page:
        sys.exit(f"{path} already has the filters; nothing to do")
    ui = UI[lang]
    items = internal_items(lang, page) + [external_item(a, lang) for a in DATA["articles"]]
    items.sort(key=lambda t: t[0], reverse=True)
    counts = {}
    for _, b in items:
        c = re.search(r'data-cat="([a-z]+)"', b).group(1)
        counts[c] = counts.get(c, 0) + 1
    buttons = [f'<button type="button" class="filter-btn is-active" data-filter="all" aria-pressed="true">{ui["all"]} <span>{len(items)}</span></button>']
    for key, names in DATA["categories"].items():
        buttons.append(f'<button type="button" class="filter-btn" data-filter="{key}" aria-pressed="false">{e(names[lang])} <span>{counts.get(key, 0)}</span></button>')
    nav = ('<nav class="actualidad-filters" aria-label="%s">\n                    %s\n                </nav>'
           % (ui["nav"], "\n                    ".join(buttons)))
    list_html = "\n                    ".join(b for _, b in items)

    # header: add filters after the title
    page = re.sub(r'(<h2 class="section-title guion-top">[^<]*</h2>\s*)</div>',
                  lambda m: m.group(1) + "\n                " + nav + "\n            </div>", page, count=1)
    # list
    page = re.sub(r'(<div class="section-actualidad-list">).*?(</div>\s*</div>\s*</section>\s*<!-- ACTUALIDAD PAGINACI)',
                  lambda m: m.group(1) + "\n                    " + list_html +
                  f'\n                    <p class="actualidad-empty" hidden>{ui["empty"]}</p>\n            ' + m.group(2),
                  page, count=1, flags=re.S)
    # pagination
    page = re.sub(r'<div class="pagination">.*?</div>',
                  f'<div class="pagination">\n                <span class="pagination-info" aria-live="polite"></span>\n'
                  f'                <button type="button" class="button button-dark" id="actualidad-more" hidden>{ui["more"]}</button>\n            </div>',
                  page, count=1, flags=re.S)
    page = page.replace("</head>", f'<script>window.ACTUALIDAD_I18N={json.dumps({"shown": ui["shown"], "pageSize": PAGE_SIZE})};</script>\n</head>', 1)
    page = page.replace('<link rel="stylesheet" href="css/form-feedback.css" type="text/css" />',
                        '<link rel="stylesheet" href="css/form-feedback.css" type="text/css" />\n<link rel="stylesheet" href="css/actualidad-filter.css" type="text/css" />', 1)
    page = page.replace('<script src="./js/form-feedback.js" defer></script>',
                        '<script src="./js/form-feedback.js" defer></script>\n<script src="./js/actualidad-filter.js" defer></script>', 1)
    open(path, "w", encoding="utf8").write(page)
    print(lang, len(items), "items", counts)


for lang in ("es", "en"):
    build(lang)
