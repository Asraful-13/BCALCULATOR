import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CalculatorAction,
  INITIAL_CALCULATOR_STATE,
  reduceCalculatorState,
} from './state';

function runActions(actions: CalculatorAction[]) {
  return actions.reduce(reduceCalculatorState, INITIAL_CALCULATOR_STATE);
}

test('prevents leading zeros and double decimal points', () => {
  const state = runActions([
    { type: 'digit', digit: '0' },
    { type: 'digit', digit: '0' },
    { type: 'digit', digit: '5' },
    { type: 'decimal' },
    { type: 'decimal' },
    { type: 'digit', digit: '2' },
    { type: 'decimal' },
  ]);
  assert.equal(state.expression, '5.2');
  assert.equal(state.result, '5.2');
});

test('evaluates operator precedence and live preview', () => {
  const preview = runActions([
    { type: 'digit', digit: '2' },
    { type: 'operator', symbol: '+' },
    { type: 'digit', digit: '3' },
    { type: 'operator', symbol: '×' },
    { type: 'digit', digit: '4' },
  ]);
  assert.equal(preview.expression, '2 + 3 × 4');
  assert.equal(preview.result, '14');
  assert.equal(preview.justEvaluated, false);

  const final = reduceCalculatorState(preview, { type: 'equals' });
  assert.equal(final.result, '14');
  assert.equal(final.justEvaluated, true);
});

test('toggles sign, handles backspace, and clears', () => {
  let state = runActions([
    { type: 'digit', digit: '4' },
    { type: 'digit', digit: '2' },
    { type: 'toggleSign' },
  ]);
  assert.equal(state.expression, '-42');

  state = reduceCalculatorState(state, { type: 'toggleSign' });
  assert.equal(state.expression, '42');

  state = reduceCalculatorState(state, { type: 'backspace' });
  assert.equal(state.expression, '4');

  state = reduceCalculatorState(state, { type: 'clear' });
  assert.deepEqual(state, INITIAL_CALCULATOR_STATE);
});

test('division by zero sets error state and recovers on next digit', () => {
  let state = runActions([
    { type: 'digit', digit: '8' },
    { type: 'operator', symbol: '÷' },
    { type: 'digit', digit: '0' },
    { type: 'equals' },
  ]);
  assert.equal(state.isError, true);
  assert.equal(state.result, 'Cannot divide by zero');

  state = reduceCalculatorState(state, { type: 'digit', digit: '9' });
  assert.equal(state.isError, false);
  assert.equal(state.expression, '9');
  assert.equal(state.result, '9');
});
