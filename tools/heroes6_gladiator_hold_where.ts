// In which pictures he is in the guard (the order: stand, stand2, stand3, run, struck; the first and the last four of every tap, hold, roll and big move).
const whole = (n: number): number[] => Array.from({ length: n + 1 }, (_, i) => i), ends = (n: number): number[] => [0, 1, 2, 3, n - 3, n - 2, n - 1, n].filter((v, i, a) => v >= 0 && a.indexOf(v) === i), first = (): number[] => [0, 1, 2, 3], last = (n: number): number[] => [n - 3, n - 2, n - 1, n];
export const WHERE: Record<string, Record<string, (n: number) => number[]>> = {
  shield: { rest: whole, stand: whole, cheer: ends, beat: ends, run: whole, run_bare: whole, tap1: ends, tap2: ends, tap3: ends, tap1_home: whole, tap2_home: whole, hold: first, hold_end: last, roll: ends, big_in: first, big_go: last, big_wait: whole, big_end: ends, struck_f: whole, struck_b: whole },
  two: { rest: whole, stand: whole, stand2: ends, run: whole, tap1: ends, tap2: ends, tap3: ends, tap1_home: whole, hold: ends, roll: ends, big_in: first, home: last, struck_f: whole, struck_b: whole },
};
