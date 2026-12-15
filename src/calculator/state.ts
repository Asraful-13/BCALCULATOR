import {
  evaluateExpression,
  evaluatePreview,
  OperatorSymbol,
  toOperatorSymbol,
} from './evaluator';

export interface CalculatorUiState {
  expression: string;
  result: string;
  isError: boolean;
  justEvaluated: boolean;
}

export const INITIAL_CALCULATOR_STATE: CalculatorUiState = {
  expression: '',
  result: '0',
  isError: false,
  justEvaluated: false,
};

export type CalculatorAction =
  | { type: 'digit'; digit: string }
  | { type: 'decimal' }
  | { type: 'operator'; symbol: OperatorSymbol }
  | { type: 'percent' }
  | { type: 'toggleSign' }
  | { type: 'clear' }
  | { type: 'backspace' }
  | { type: 'equals' };

function extractTrailingNumber(expression: string): string {
  if (!expression || expression.endsWith(' ')) return '';
  const lastSpace = expression.lastIndexOf(' ');
  return lastSpace >= 0 ? expression.slice(lastSpace + 1) : expression;
}

function appendDigitToExpression(expression: string, digit: string): string {
  if (expression.endsWith('%')) return expression;
  const currentNumber = extractTrailingNumber(expression);
  const prefix = expression.slice(0, expression.length - currentNumber.length);

  let updatedNumber: string;
  if (currentNumber === '0') {
    updatedNumber = digit;
  } else if (currentNumber === '-0') {
    updatedNumber = `-${digit}`;
  } else {
    updatedNumber = currentNumber + digit;
  }

  return prefix + updatedNumber;
}

function buildPreviewState(
  expression: string,
  fallbackResult: string
): CalculatorUiState {
  const preview = evaluatePreview(expression);
  return {
    expression,
    result: preview ?? fallbackResult,
    isError: false,
    justEvaluated: false,
  };
}

export function reduceCalculatorState(
  state: CalculatorUiState,
  action: CalculatorAction
): CalculatorUiState {
  switch (action.type) {
    case 'digit': {
      if (!/^[0-9]$/.test(action.digit)) return state;
      const base = state.justEvaluated || state.isError ? '' : state.expression;
      const updated = appendDigitToExpression(base, action.digit);
      return buildPreviewState(updated, state.result);
    }

    case 'decimal': {
      const base = state.justEvaluated || state.isError ? '' : state.expression;
      if (base.endsWith('%')) return state;
      const currentNumber = extractTrailingNumber(base);
      if (currentNumber.includes('.')) return state;
      const updated = currentNumber.length === 0 ? `${base}0.` : `${base}.`;
      return buildPreviewState(updated, state.result);
    }

    case 'operator': {
      if (state.isError) return state;
      let base: string;
      if (state.justEvaluated) {
        base = state.result;
      } else if (state.expression.length === 0) {
        base = '0';
      } else {
        base = state.expression;
      }

      const trimmed = base.trimEnd();
      const lastChar = trimmed[trimmed.length - 1] ?? '';
      let updated: string;
      if (trimmed.length > 0 && toOperatorSymbol(lastChar) !== null) {
        const withoutLastOp = trimmed.slice(0, -1).trimEnd();
        updated = `${withoutLastOp} ${action.symbol} `;
      } else {
        updated = `${trimmed} ${action.symbol} `;
      }
      return buildPreviewState(updated, state.result);
    }

    case 'percent': {
      if (state.isError) return state;
      const base = state.justEvaluated ? state.result : state.expression;
      if (!base) return state;
      const trimmed = base.trimEnd();
      const lastChar = trimmed[trimmed.length - 1] ?? '';
      if (
        !trimmed ||
        toOperatorSymbol(lastChar) !== null ||
        lastChar === '.'
      ) {
        return state;
      }
      return buildPreviewState(`${trimmed}%`, state.result);
    }

    case 'toggleSign': {
      if (state.isError) return state;
      if (state.justEvaluated) {
        const current = state.result;
        if (!current || current === '0') return state;
        const toggled = current.startsWith('-')
          ? current.slice(1)
          : `-${current}`;
        return buildPreviewState(toggled, state.result);
      }

      const expr = state.expression;
      if (!expr || expr.endsWith(' ')) return state;
      const lastSpace = expr.lastIndexOf(' ');
      const prefix = lastSpace >= 0 ? expr.slice(0, lastSpace + 1) : '';
      const token = lastSpace >= 0 ? expr.slice(lastSpace + 1) : expr;
      if (!token || token === '0' || token === '0.') return state;
      const toggledToken = token.startsWith('-') ? token.slice(1) : `-${token}`;
      return buildPreviewState(prefix + toggledToken, state.result);
    }

    case 'clear':
      return INITIAL_CALCULATOR_STATE;

    case 'backspace': {
      if (state.isError || !state.expression) {
        return INITIAL_CALCULATOR_STATE;
      }

      const expr = state.expression;
      let updated: string;
      if (expr.endsWith(' ')) {
        const withoutSpace = expr.slice(0, -1);
        const lastChar = withoutSpace[withoutSpace.length - 1] ?? '';
        if (withoutSpace.length > 0 && toOperatorSymbol(lastChar) !== null) {
          updated = withoutSpace.slice(0, -1).trimEnd();
        } else {
          updated = withoutSpace;
        }
      } else {
        const dropped = expr.slice(0, -1);
        if (dropped === '-' || dropped.endsWith(' -')) {
          updated = dropped.slice(0, -1);
        } else {
          updated = dropped;
        }
      }

      return buildPreviewState(updated, state.result);
    }

    case 'equals': {
      if (state.isError) return state;
      const expr = state.expression.trim();
      if (!expr) {
        return {
          expression: '',
          result: '0',
          isError: false,
          justEvaluated: true,
        };
      }

      const lastChar = expr[expr.length - 1];
      const cleanExpr =
        toOperatorSymbol(lastChar) !== null
          ? expr.slice(0, -1).trimEnd()
          : expr;

      const evalResult = evaluateExpression(cleanExpr);
      if (evalResult.ok) {
        return {
          expression: cleanExpr,
          result: evalResult.value,
          isError: false,
          justEvaluated: true,
        };
      }

      return {
        expression: cleanExpr,
        result: evalResult.error,
        isError: true,
        justEvaluated: true,
      };
    }
  }
}
