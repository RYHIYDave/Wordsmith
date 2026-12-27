#!/usr/bin/env python3
"""EVERY TEXT IN THE GAME SAYS WHAT HAPPENS: the texts of the scripts a player can read, those that fail marked.
python3 say.py <root> [--all]. A line a text: where | what it trips on | text."""
import re, sys, glob, os
ROOT = sys.argv[1]; G = ROOT + '/godot/scripts/'; ALL = '--all' in sys.argv
# (1 NAME THE THING; 2 SAY WHAT HAPPENS; 3 ONE WORD FOR ONE THING)
NOUN = r"(?! (?:%s|%d|[a-z'-]+ )?(?:modifiers?|runes?|words?|levels?|enem\w+|heroe?s?|gear|attacks?|slots?|hits?|rings?|doors?|bosse?s?|melds?|talents?|games?|runs?|days?|floors?|moves?|weapons?|kinds?|copy|device|phone|sound|place|chest|session|save|key|purchase|store|account))"
RULES = [
    ('names nothing', re.compile(r"\b(?:it|its|itself|it's|it'll|they|them|their|theirs|themselves|they're|he|him|his|she|her|hers)\b|\b(?:these|those|this|that)\b(?=[.,;:!?]|$| (?:is|was|does|will|can|has|and|or|to|in|on|for|goes|makes|becomes)\b)|\b(?:these|those)\b" + NOUN + r"|\bones?\b(?=[.,;:!?]|$| (?:is|was|on|in|at|to|of (?:it|them|these|those))\b)|\b(?:here|there)\b(?! (?:is|are|was|were)\b)", re.I)),
    ('says not what happens', re.compile(r"\b(?:gone|used up|uses up|lost|gets?|got|has an effect|something|somehow|stronger|better|a bit|anything|things?|stuff)\b", re.I)),
    ('another word', re.compile(r"\b(?:propert(?:y|ies)|bonus(?:es)?|affix(?:es)?|pieces?|flasks?|tiles?|clicks?)\b", re.I)),
    ('no number', re.compile(r"\b(?:half|a third|twice|double|a quarter|as much again)\b", re.I)),
]
S = re.compile(r'"((?:[^"\\]|\\.)*)"')
SKIP = re.compile(r"(?:^|/)(?:check|film|diag)_|/check\d|_sounds\.gd")
def fails(s): return [n for n, r in RULES if r.search(s)]
def texts():
    for p in sorted(glob.glob(G + '**/*.gd', recursive=True)):
        r = os.path.relpath(p, G)
        if SKIP.search('/' + r): continue
        for n, l in enumerate(open(p, encoding='utf-8'), 1):
            if l.strip().startswith('#') or re.search(r'\b(?:print|printerr|push_error|push_warning|_line|_ok|assert)\(', l): continue
            if r == 'main.gd' and n > CHECKS: break
            for m in S.finditer(l):
                s = m.group(1)
                if l[:m.start()].count('"') % 2 or '# ' in S.sub('', l[:m.start()]): continue
                if not re.search(r"[A-Za-z]{2,} [A-Za-z%\"\\]|[A-Za-z]{2,}[.,!?:] ", s) or re.search(r'uniform |varying |void |res://|vec[234]|\bfloat\b|COLOR|=> |\\t|--', s): continue
                yield f'{r}:{n}', s
CHECKS = next((n for n, l in enumerate(open(G + 'main.gd', encoding='utf-8'), 1) if 'func offer_word' in l), 10**9) + 5
if __name__ == '__main__':
    k = f = 0
    for w, s in texts():
        k += 1; b = fails(s); f += bool(b)
        if b or ALL: print(f"{w} | {', '.join(b) or 'right'} | {s}")
    print(f'COUNT {k} texts, {f} fail')
