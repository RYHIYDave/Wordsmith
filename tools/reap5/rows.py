# THE REAPING CREATURES' SHEETS LAID IN ROWS (the pictures audit, fix/audit-pictures): a creature's pictures laid in one row made a
# sheet up to 6234 dots wide, and a phone whose graphics take at most 4096 a side shows nothing of it. So they are laid in two rows,
# the tallest pictures in the first, each row at most 4096 wide, one dot apart as before; the split picked that makes the smallest
# sheet (each of the four smaller than its one row was). Used by paint.py, and by relay.py on the sheets already made.
MAX = 4096


def lay(sizes):
    """sizes: [(w, h)] in the pictures' order. Returns ([(x, y)] in the same order, (sheet w, sheet h))."""
    one_w = sum(w + 1 for w, h in sizes)
    if one_w <= MAX:
        return [(sum(w + 1 for w, h in sizes[:i]), 0) for i in range(len(sizes))], (one_w, max(h for w, h in sizes))
    order = sorted(range(len(sizes)), key=lambda i: (-sizes[i][1], i))
    best = None
    for s in range(1, len(order)):
        rows = (order[:s], order[s:])
        ws = [sum(sizes[i][0] + 1 for i in r) for r in rows]
        if max(ws) > MAX:
            continue
        hs = [max(sizes[i][1] for i in r) for r in rows]
        area = max(ws) * (hs[0] + 1 + hs[1])
        if best is None or area < best[0]:
            best = (area, rows, max(ws), hs)
    if best is None:
        raise SystemExit('the pictures do not fit in two rows of %d' % MAX)
    _, rows, w, hs = best
    at = [None] * len(sizes)
    y = 0
    for r, h in zip(rows, hs):
        x = 0
        for i in r:
            at[i] = (x, y)
            x += sizes[i][0] + 1
        y += h + 1
    return at, (w, hs[0] + 1 + hs[1])
