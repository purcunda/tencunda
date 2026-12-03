"""Build every language version of the site from the English source + translations.

Inputs
  content/pages.json            original EN + TR pages (converted from WordPress)
  content/i18n/source.json      EN text blocks (from i18n_extract.py), index = position
  content/i18n/<lang>.txt       translations, one entry per block:

      @@ 12
      Discover the restaurant

  A translation without HTML tags is poured into the source's text nodes in
  order; use "||" to separate the pieces when the source has several
  (e.g. "Coast<br/> <em>to</em> Table."  →  "Von der Küste||auf den||Tisch.").
  A translation containing "<" is used as raw HTML. Missing index = keep English.

Outputs
  content/site.json    { langs, pages: { key: { lang: {route,title,description,html,css} } } }
  content/routes.json  { key: { lang: route } }   (small; used by middleware)

Usage: python scripts/i18n_build.py
"""
import copy
import json
import os
import re
import sys

from bs4 import BeautifulSoup, NavigableString

sys.path.insert(0, os.path.dirname(__file__))
from i18n_extract import blocks, norm  # noqa: E402

ROOT = os.path.join(os.path.dirname(__file__), "..", "content")
LANGS = ["en", "tr", "de", "ru", "el", "fr", "nl", "it", "es", "ar"]
TRANSLATED = ["de", "ru", "el", "fr", "nl", "it", "es", "ar"]
# key → existing TR page slug in pages.json
TR_KEYS = {
    "home": "tr", "restaurant": "tr-restoran", "stay": "tr-misafirhane", "beach": "tr-plaj",
    "visit": "tr-ziyaret", "room-type-a": "tr-oda-a", "room-type-b": "tr-oda-b",
}
SITE = "Ten Restaurant"


def load_txt(path):
    out, cur, buf = {}, None, []
    if not os.path.exists(path):
        return out
    for line in open(path, encoding="utf-8").read().splitlines():
        m = re.match(r"^@@\s*(\d+)\s*$", line)
        if m:
            if cur is not None:
                out[cur] = "\n".join(buf).strip()
            cur, buf = int(m.group(1)), []
        elif cur is not None:
            buf.append(line)
    if cur is not None:
        out[cur] = "\n".join(buf).strip()
    return out


def text_nodes(el):
    return [d for d in el.descendants if isinstance(d, NavigableString) and d.strip() and d.parent.name not in ("style", "script")]


def apply(el, translation, soup, errors, idx):
    """Put `translation` into element/text node `el` (whose original text is source[idx])."""
    if "<" in translation:
        frag = BeautifulSoup(translation, "html.parser")
        if isinstance(el, NavigableString):
            el.replace_with(frag)
        else:
            el.clear()
            for ch in list(frag.contents):
                el.append(ch)
        return
    parts = [p for p in translation.split("||")]
    nodes = [el] if isinstance(el, NavigableString) else text_nodes(el)
    if len(parts) != len(nodes):
        errors.append(f"#{idx}: {len(nodes)} text pieces in source, {len(parts)} in translation")
        return
    for node, part in zip(nodes, parts):
        s = str(node)
        lead = s[: len(s) - len(s.lstrip())]
        trail = s[len(s.rstrip()):]
        part = part.strip("\n")
        # Spaces written in the translation win (needed when word order changes
        # around inline tags, e.g. "am||Strand|| serviert."); otherwise keep the source's.
        new = (lead if not part.startswith(" ") else "") + part + (trail if not part.endswith(" ") else "")
        node.replace_with(NavigableString(new))


def localize_hrefs(soup, lang):
    for a in soup.find_all("a", href=True):
        h = a["href"]
        if h.startswith("/") and not h.startswith("//") and not h.startswith("/uploads"):
            a["href"] = f"/{lang}" + ("" if h == "/" else h)


def swap_lr(css):
    """Mirror left/right paddings in the per-page WPBakery CSS (for RTL)."""
    return re.sub(r"(padding|margin)-(left|right)", lambda m: f"{m.group(1)}-{'right' if m.group(2) == 'left' else 'left'}", css)


def main():
    pages = json.load(open(os.path.join(ROOT, "pages.json"), encoding="utf-8"))
    source = json.load(open(os.path.join(ROOT, "i18n", "source.json"), encoding="utf-8"))
    index = {s: i for i, s in enumerate(source)}
    en = {k if k != "home" else "home": p for k, p in pages.items() if p["lang"] == "en"}

    site = {"langs": LANGS, "pages": {}}
    routes = {}
    all_errors = []

    def key_of(slug):
        return slug  # EN slugs are the page keys (home, restaurant, ...)

    for slug, p in en.items():
        key = key_of(slug)
        site["pages"][key] = {"en": {k: p[k] for k in ("route", "title", "description", "html", "css")}}
        routes[key] = {"en": p["route"]}
        if key in TR_KEYS:
            t = pages[TR_KEYS[key]]
            site["pages"][key]["tr"] = {k: t[k] for k in ("route", "title", "description", "html", "css")}
            routes[key]["tr"] = t["route"]

    def build(lang, tr_map, keys):
        for key in keys:
            p = en[key]
            soup = BeautifulSoup(p["html"], "html.parser")
            errors = []
            for kind, el in blocks(soup):
                orig = norm(el.decode_contents() if kind == "block" else str(el))
                i = index.get(orig)
                if i is not None and i in tr_map:
                    apply(el, tr_map[i], soup, errors, i)
            for img in soup.find_all("img"):
                i = index.get(norm(img.get("alt", "")))
                if i is not None and i in tr_map:
                    img["alt"] = tr_map[i]
            if lang != "tr":
                localize_hrefs(soup, lang)
            all_errors.extend(f"[{lang}/{key}] {e}" for e in errors)

            title_src = p["title"].replace(" – " + SITE, "")
            ti = index.get(norm(title_src))
            title = tr_map.get(ti, title_src) if ti is not None else title_src
            route = f"/{lang}" + ("" if p["route"] == "/" else p["route"])
            css = swap_lr(p["css"]) if lang == "ar" else p["css"]
            site["pages"][key][lang] = {
                "route": route,
                "title": SITE if key == "home" else f"{title} – {SITE}",
                "description": tr_map.get(index.get(norm(p["description"])), p["description"]) if p["description"] else "",
                "html": str(soup),
                "css": css,
            }
            routes[key][lang] = route

    for lang in TRANSLATED:
        tr_map = load_txt(os.path.join(ROOT, "i18n", f"{lang}.txt"))
        missing = [i for i, s in enumerate(source) if i not in tr_map and re.search(r"[A-Za-z]{3,}", re.sub(r"<[^>]+>", "", s))]
        print(f"{lang}: {len(tr_map)} translations, {len(missing)} English blocks kept")
        build(lang, tr_map, list(en.keys()))

    # Turkish: only the cookie policy is new (other TR pages are hand-written)
    tr_map = load_txt(os.path.join(ROOT, "i18n", "tr.txt"))
    if tr_map:
        build("tr", tr_map, ["cookie-policy"])
        site["pages"]["cookie-policy"]["tr"]["route"] = "/tr/cookie-policy"
        routes["cookie-policy"]["tr"] = "/tr/cookie-policy"

    if all_errors:
        print("\n".join(all_errors))
        sys.exit(1)

    json.dump(site, open(os.path.join(ROOT, "site.json"), "w", encoding="utf-8"), ensure_ascii=False)
    json.dump(routes, open(os.path.join(ROOT, "routes.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("pages:", sum(len(v) for v in site["pages"].values()))


if __name__ == "__main__":
    main()
