import React, { useMemo, useState } from 'react';
import { CheckCircle2, Play, XCircle } from 'lucide-react';
import { CANNOT_DIVIDE_BY_ZERO, evaluateExpression } from '../calculator/evaluator';
import {
  CalculatorAction,
  INITIAL_CALCULATOR_STATE,
  reduceCalculatorState,
} from '../calculator/state';

interface LiveTestCase {
  id: string;
  suite: 'ExpressionEvaluator' | 'CalculatorViewModel';
  name: string;
  inputLabel: string;
  expected: string;
  run: () => string;
}

const TEST_CASES: LiveTestCase[] = [
  {
    id: 'prec-1',
    suite: 'ExpressionEvaluator',
    name: 'Operator precedence (multiplication before addition)',
    inputLabel: '2 + 3 × 4',
    expected: '14',
    run: () => {
      const r = evaluateExpression('2 + 3 × 4');
      return r.ok ? r.value : r.error;
    },
  },
  {
    id: 'prec-2',
    suite: 'ExpressionEvaluator',
    name: 'Mixed precedence (division before subtraction)',
    inputLabel: '10 - 6 ÷ 2',
    expected: '7',
    run: () => {
      const r = evaluateExpression('10 - 6 ÷ 2');
      return r.ok ? r.value : r.error;
    },
  },
  {
    id: 'dec-1',
    suite: 'ExpressionEvaluator',
    name: 'BigDecimal precision (no floating-point drift)',
    inputLabel: '0.1 + 0.2',
    expected: '0.3',
    run: () => {
      const r = evaluateExpression('0.1 + 0.2');
      return r.ok ? r.value : r.error;
    },
  },
  {
    id: 'dec-2',
    suite: 'ExpressionEvaluator',
    name: 'Decimal multiplication & trailing zero stripping',
    inputLabel: '0.1 × 0.2',
    expected: '0.02',
    run: () => {
      const r = evaluateExpression('0.1 × 0.2');
      return r.ok ? r.value : r.error;
    },
  },
  {
    id: 'pct-1',
    suite: 'ExpressionEvaluator',
    name: 'Percentage evaluation',
    inputLabel: '200 × 10%',
    expected: '20',
    run: () => {
      const r = evaluateExpression('200 × 10%');
      return r.ok ? r.value : r.error;
    },
  },
  {
    id: 'neg-1',
    suite: 'ExpressionEvaluator',
    name: 'Unary negative operands',
    inputLabel: '-3 × -3',
    expected: '9',
    run: () => {
      const r = evaluateExpression('-3 × -3');
      return r.ok ? r.value : r.error;
    },
  },
  {
    id: 'div0-1',
    suite: 'ExpressionEvaluator',
    name: 'Division by zero returns descriptive error',
    inputLabel: '8 ÷ 0',
    expected: CANNOT_DIVIDE_BY_ZERO,
    run: () => {
      const r = evaluateExpression('8 ÷ 0');
      return r.ok ? r.value : r.error;
    },
  },
  {
    id: 'vm-1',
    suite: 'CalculatorViewModel',
    name: 'Rejects leading zeros and double decimal points',
    inputLabel: '0, 0, 5, ., ., 2, .',
    expected: '5.2',
    run: () => {
      const actions: CalculatorAction[] = [
        { type: 'digit', digit: '0' },
        { type: 'digit', digit: '0' },
        { type: 'digit', digit: '5' },
        { type: 'decimal' },
        { type: 'decimal' },
        { type: 'digit', digit: '2' },
        { type: 'decimal' },
      ];
      return actions.reduce(reduceCalculatorState, INITIAL_CALCULATOR_STATE).expression;
    },
  },
  {
    id: 'vm-2',
    suite: 'CalculatorViewModel',
    name: 'Plus/minus toggle and backspace cleanup',
    inputLabel: '4, 2, +/-, ⌫',
    expected: '-4',
    run: () => {
      const actions: CalculatorAction[] = [
        { type: 'digit', digit: '4' },
        { type: 'digit', digit: '2' },
        { type: 'toggleSign' },
        { type: 'backspace' },
      ];
      return actions.reduce(reduceCalculatorState, INITIAL_CALCULATOR_STATE).expression;
    },
  },
];

export const UnitTestRunnerPanel: React.FC = () => {
  const [runCount, setRunCount] = useState(1);

  const results = useMemo(() => {
    void runCount;
    return TEST_CASES.map((tc) => {
      const actual = tc.run();
      return {
        ...tc,
        actual,
        passed: actual === tc.expected,
      };
    });
  }, [runCount]);

  const passedCount = results.filter((r) => r.passed).length;

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Logic & Edge-Case Verification
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {passedCount} of {results.length} assertions passing · Mirrors JUnit 4 suite in app/src/test
          </p>
        </div>

        <button
          type="button"
          onClick={() => setRunCount((c) => c + 1)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Play className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Run All Tests</span>
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 text-slate-500 dark:text-slate-400">
              <th className="py-2.5 px-4 font-medium">Status</th>
              <th className="py-2.5 px-4 font-medium">Suite</th>
              <th className="py-2.5 px-4 font-medium">Test Case</th>
              <th className="py-2.5 px-4 font-medium">Input</th>
              <th className="py-2.5 px-4 font-medium">Expected</th>
              <th className="py-2.5 px-4 font-medium">Actual</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
            {results.map((r) => (
              <tr key={r.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/30">
                <td className="py-3 px-4 whitespace-nowrap">
                  {r.passed ? (
                    <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-medium">
                      <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>Pass</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-rose-700 dark:text-rose-400 font-medium">
                      <XCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>Fail</span>
                    </span>
                  )}
                </td>
                <td className="py-3 px-4 text-slate-600 dark:text-slate-400 whitespace-nowrap">
                  {r.suite}
                </td>
                <td className="py-3 px-4 text-slate-900 dark:text-slate-100 font-medium">
                  {r.name}
                </td>
                <td className="py-3 px-4 font-mono tabular-nums text-slate-700 dark:text-slate-300 whitespace-nowrap">
                  {r.inputLabel}
                </td>
                <td className="py-3 px-4 font-mono tabular-nums text-slate-700 dark:text-slate-300 whitespace-nowrap">
                  {r.expected}
                </td>
                <td className="py-3 px-4 font-mono tabular-nums text-slate-900 dark:text-slate-100 whitespace-nowrap">
                  {r.actual}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
