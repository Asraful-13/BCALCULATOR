import test from 'node:test';
import assert from 'node:assert/strict';
import { CANNOT_DIVIDE_BY_ZERO, evaluateExpression } from './evaluator';

function assertSuccess(expr: string, expected: string) {
  const res = evaluateExpression(expr);
  assert.equal(res.ok, true, `Expected '${expr}' to succeed, got ${JSON.stringify(res)}`);
  if (res.ok) {
    assert.equal(res.value, expected);
  }
}

test('basic arithmetic operations', () => {
  assertSuccess('12 + 8', '20');
  assertSuccess('15 - 9', '6');
  assertSuccess('7 × 6', '42');
  assertSuccess('84 ÷ 7', '12');
});

test('respects operator precedence', () => {
  assertSuccess('2 + 3 × 4', '14');
  assertSuccess('10 - 6 ÷ 2', '7');
  assertSuccess('2 × 3 + 4 × 5', '26');
  assertSuccess('18 ÷ 3 + 4 × 2 - 1', '13');
});

test('avoids floating-point errors via scaled decimal math', () => {
  assertSuccess('0.1 + 0.2', '0.3');
  assertSuccess('0.3 - 0.1', '0.2');
  assertSuccess('0.1 × 0.2', '0.02');
  assertSuccess('1.005 + 2.005', '3.01');
});

test('handles negative numbers and unary sign', () => {
  assertSuccess('-5 + 3', '-2');
  assertSuccess('4 × -2', '-8');
  assertSuccess('-3 × -3', '9');
  assertSuccess('-2.5 + -1.5', '-4');
});

test('handles percentage operator', () => {
  assertSuccess('50%', '0.5');
  assertSuccess('200 × 10%', '20');
  assertSuccess('100 + 50%', '100.5');
});

test('returns descriptive error on division by zero', () => {
  const direct = evaluateExpression('8 ÷ 0');
  assert.deepEqual(direct, { ok: false, error: CANNOT_DIVIDE_BY_ZERO });

  const nested = evaluateExpression('10 + 5 ÷ 0');
  assert.deepEqual(nested, { ok: false, error: CANNOT_DIVIDE_BY_ZERO });

  const decimalZero = evaluateExpression('9 ÷ 0.000');
  assert.deepEqual(decimalZero, { ok: false, error: CANNOT_DIVIDE_BY_ZERO });
});

test('strips trailing zeros and normalizes negative zero', () => {
  assertSuccess('5.00 + 2.00', '7');
  assertSuccess('-0 × 5', '0');
  assertSuccess('', '0');
});
