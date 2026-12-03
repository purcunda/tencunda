"""Extract translatable blocks from the English pages.

A "block" is the innerHTML of the outermost element whose content is only
text + inline markup (em, strong, br, span, a, ...). Translating whole blocks
(with their inline tags) keeps sentences intact.

Usage: python scripts/i18n_extract.py content/pages.json content/i18n/source.json
"""
import json
import sys

from bs4 import BeautifulSoup, NavigableString, Tag

INLINE = {"em", "strong", "b", "i", "br", "span", "a", "small", "sup", "sub", "u"}
BLOCKY = {"p", "h1", "h2", "h3", "h4", "li", "div", "td", "th", "button", "label", "figcaption", "a", "span"}
# Proper names / tokens that are never translated
SKIP = {"TEN", "→", "←", "·", "—", "-", "|"}


def is_leaf_block(el: Tag) -> bool:
    if el.name not in BLOCKY:
        return False
    if not el.get_text(strip=True):
        return False
    for d in el.descendants:
        if isinstance(d, Tag) and d.name not in INLINE:
            return False
    return True


def blocks(soup):
    out = []

    def walk(node):
        for ch in node.children:
            if isinstance(ch, NavigableString):
                t = str(ch).strip()
                if t and node.name not in ("style", "script"):
                    # loose text directly in a non-leaf container
                    out.append(("text", ch))
                continue
            if not isinstance(ch, Tag) or ch.name in ("style", "script", "iframe"):
                continue
            if is_leaf_block(ch):
                out.append(("block", ch))
            else:
                walk(ch)

    walk(soup)
    return out


def norm(s: str) -> str:
    return " ".join(s.split())


def main(src, dst):
    pages = json.load(open(src, encoding="utf-8"))
    seen, strings = {}, []

    def add(s):
        s = norm(s)
        if not s or s in SKIP or s in seen:
            return
        seen[s] = len(strings)
        strings.append(s)

    for key, p in pages.items():
        if p["lang"] != "en":
            continue
        add(p["title"].replace(" – Ten Restaurant", ""))
        if p["description"]:
            add(p["description"])
        soup = BeautifulSoup(p["html"], "html.parser")
        for kind, el in blocks(soup):
            add(el.decode_contents() if kind == "block" else str(el))
        for img in soup.find_all("img"):
            if img.get("alt"):
                add(img["alt"])

    json.dump(strings, open(dst, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(len(strings), "strings,", sum(len(s) for s in strings), "chars")


if __name__ == "__main__":
    main(*sys.argv[1:])
