export const CANNOT_DIVIDE_BY_ZERO = 'Cannot divide by zero';

export type OperatorSymbol = '+' | '-' | '×' | '÷';

export type EvaluationResult =
  | { ok: true; value: string }
  | { ok: false; error: string };

interface ScaledDecimal {
  coeff: bigint;
  scale: number;
}

const SIG_DIGITS = 16;

function normalize(d: ScaledDecimal): ScaledDecimal {
  if (d.coeff === 0n) {
    return { coeff: 0n, scale: 0 };
  }
  let coeff = d.coeff;
  let scale = d.scale;
  while (scale > 0 && coeff % 10n === 0n) {
    coeff /= 10n;
    scale -= 1;
  }
  return { coeff, scale };
}

function parseDecimal(text: string): ScaledDecimal | null {
  const match = /^([+-])?(?:(\d+)(?:\.(\d*))?|\.(\d+))$/.exec(text);
  if (!match) return null;
  const sign = match[1] === '-' ? -1n : 1n;
  const intPart = match[2] ?? '';
  const fracPart = match[3] ?? match[4] ?? '';
  const digits = (intPart + fracPart) || '0';
  return normalize({
    coeff: sign * BigInt(digits),
    scale: fracPart.length,
  });
}

function formatDecimal(d: ScaledDecimal): string {
  const norm = normalize(d);
  if (norm.coeff === 0n) return '0';
  const neg = norm.coeff < 0n;
  const absStr = (neg ? -norm.coeff : norm.coeff).toString();
  if (norm.scale === 0) {
    return (neg ? '-' : '') + absStr;
  }
  const padded = absStr.padStart(norm.scale + 1, '0');
  const splitIdx = padded.length - norm.scale;
  const intPart = padded.slice(0, splitIdx);
  const fracPart = padded.slice(splitIdx);
  return `${neg ? '-' : ''}${intPart}.${fracPart}`;
}

function alignScales(a: ScaledDecimal, b: ScaledDecimal): [bigint, bigint, number] {
  const maxScale = Math.max(a.scale, b.scale);
  const ac = a.coeff * 10n ** BigInt(maxScale - a.scale);
  const bc = b.coeff * 10n ** BigInt(maxScale - b.scale);
  return [ac, bc, maxScale];
}

function addDec(a: ScaledDecimal, b: ScaledDecimal): ScaledDecimal {
  const [ac, bc, scale] = alignScales(a, b);
  return normalize({ coeff: ac + bc, scale });
}

function subDec(a: ScaledDecimal, b: ScaledDecimal): ScaledDecimal {
  const [ac, bc, scale] = alignScales(a, b);
  return normalize({ coeff: ac - bc, scale });
}

function mulDec(a: ScaledDecimal, b: ScaledDecimal): ScaledDecimal {
  return normalize({
    coeff: a.coeff * b.coeff,
    scale: a.scale + b.scale,
  });
}

function divDec(a: ScaledDecimal, b: ScaledDecimal): ScaledDecimal | null {
  if (b.coeff === 0n) {
    return null;
  }
  if (a.coeff === 0n) {
    return { coeff: 0n, scale: 0 };
  }

  const num = a.coeff * 10n ** BigInt(b.scale);
  const den = b.coeff * 10n ** BigInt(a.scale);
  const neg = (num < 0n) !== (den < 0n);
  const absNum = num < 0n ? -num : num;
  const absDen = den < 0n ? -den : den;

  const q0 = absNum / absDen;
  let fracDigits = 0;

  if (q0 > 0n) {
    const intDigits = q0.toString().length;
    fracDigits = Math.max(0, SIG_DIGITS - intDigits);
  } else {
    let shifted = absNum;
    let leadingShift = 0;
    while (shifted < absDen) {
      shifted *= 10n;
      leadingShift += 1;
    }
    fracDigits = leadingShift + (SIG_DIGITS - 1);
  }

  const scaledNum = absNum * 10n ** BigInt(fracDigits);
  let q = scaledNum / absDen;
  const rem = scaledNum % absDen;
  if (rem * 2n >= absDen) {
    q += 1n;
  }

  return normalize({
    coeff: neg ? -q : q,
    scale: fracDigits,
  });
}

type Token =
  | { kind: 'number'; value: ScaledDecimal }
  | { kind: 'op'; op: OperatorSymbol; precedence: number }
  | { kind: 'percent' };

export function toOperatorSymbol(ch: string): OperatorSymbol | null {
  switch (ch) {
    case '+':
      return '+';
    case '-':
    case '−':
      return '-';
    case '×':
    case '*':
      return '×';
    case '÷':
    case '/':
      return '÷';
    default:
      return null;
  }
}

function precedenceOf(op: OperatorSymbol): number {
  return op === '×' || op === '÷' ? 2 : 1;
}

function tokenize(input: string): Token[] | null {
  const tokens: Token[] = [];
  let i = 0;

  while (i < input.length) {
    const ch = input[i];
    if (/\s/.test(ch)) {
      i += 1;
      continue;
    }

    if (ch === '%') {
      const prev = tokens[tokens.length - 1];
      if (!prev || (prev.kind !== 'number' && prev.kind !== 'percent')) {
        return null;
      }
      tokens.push({ kind: 'percent' });
      i += 1;
      continue;
    }

    const last = tokens[tokens.length - 1];
    const isUnarySign =
      (ch === '-' || ch === '−' || ch === '+') &&
      (!last || last.kind === 'op');

    if (/\d/.test(ch) || ch === '.' || isUnarySign) {
      const sign = isUnarySign && (ch === '-' || ch === '−') ? '-' : '';
      if (isUnarySign) {
        i += 1;
        while (i < input.length && /\s/.test(input[i])) {
          i += 1;
        }
      }

      const numStart = i;
      let hasDigit = false;
      let hasDot = false;

      while (i < input.length) {
        const c = input[i];
        if (/\d/.test(c)) {
          hasDigit = true;
          i += 1;
        } else if (c === '.' && !hasDot) {
          hasDot = true;
          i += 1;
        } else {
          break;
        }
      }

      if (!hasDigit) return null;
      const parsed = parseDecimal(sign + input.slice(numStart, i));
      if (!parsed) return null;
      tokens.push({ kind: 'number', value: parsed });
      continue;
    }

    const op = toOperatorSymbol(ch);
    if (!op) return null;
    if (!last || last.kind === 'op') return null;

    tokens.push({ kind: 'op', op, precedence: precedenceOf(op) });
    i += 1;
  }

  const finalToken = tokens[tokens.length - 1];
  if (finalToken && finalToken.kind === 'op') return null;

  return tokens;
}

function applyOperator(
  values: ScaledDecimal[],
  op: OperatorSymbol
): string | null {
  if (values.length < 2) return 'Invalid expression';
  const right = values.pop()!;
  const left = values.pop()!;

  switch (op) {
    case '+':
      values.push(addDec(left, right));
      return null;
    case '-':
      values.push(subDec(left, right));
      return null;
    case '×':
      values.push(mulDec(left, right));
      return null;
    case '÷': {
      const q = divDec(left, right);
      if (q === null) return CANNOT_DIVIDE_BY_ZERO;
      values.push(q);
      return null;
    }
  }
}

export function evaluateExpression(expression: string): EvaluationResult {
  const trimmed = expression.trim();
  if (!trimmed) {
    return { ok: true, value: '0' };
  }

  const tokens = tokenize(trimmed);
  if (!tokens) {
    return { ok: false, error: 'Invalid expression' };
  }

  const values: ScaledDecimal[] = [];
  const ops: Array<{ op: OperatorSymbol; precedence: number }> = [];

  for (const token of tokens) {
    if (token.kind === 'number') {
      values.push(token.value);
    } else if (token.kind === 'percent') {
      if (values.length === 0) return { ok: false, error: 'Invalid expression' };
      const top = values.pop()!;
      const divided = divDec(top, { coeff: 100n, scale: 0 });
      if (divided === null) return { ok: false, error: 'Invalid expression' };
      values.push(divided);
    } else {
      while (
        ops.length > 0 &&
        ops[ops.length - 1].precedence >= token.precedence
      ) {
        const err = applyOperator(values, ops.pop()!.op);
        if (err) return { ok: false, error: err };
      }
      ops.push({ op: token.op, precedence: token.precedence });
    }
  }

  while (ops.length > 0) {
    const err = applyOperator(values, ops.pop()!.op);
    if (err) return { ok: false, error: err };
  }

  if (values.length !== 1) {
    return { ok: false, error: 'Invalid expression' };
  }

  return { ok: true, value: formatDecimal(values[0]) };
}

export function evaluatePreview(expression: string): string | null {
  const trimmed = expression.trim();
  if (!trimmed) return '0';

  let end = trimmed.length;
  while (end > 0) {
    const ch = trimmed[end - 1];
    if (/\s/.test(ch) || toOperatorSymbol(ch) !== null) {
      end -= 1;
    } else {
      break;
    }
  }

  const cleaned = trimmed.slice(0, end);
  if (!cleaned) return '0';

  const result = evaluateExpression(cleaned);
  return result.ok ? result.value : null;
}
