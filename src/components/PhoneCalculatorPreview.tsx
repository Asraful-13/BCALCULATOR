import React, { useEffect, useRef } from 'react';
import { Delete, RotateCw } from 'lucide-react';
import { CalculatorAction, CalculatorUiState } from '../calculator/state';
import { OperatorSymbol } from '../calculator/evaluator';

export type PreviewThemeMode = 'light' | 'dark' | 'system';

interface PhoneCalculatorPreviewProps {
  uiState: CalculatorUiState;
  dispatch: React.Dispatch<CalculatorAction>;
  themeMode: PreviewThemeMode;
  resolvedDark: boolean;
  onThemeModeChange: (mode: PreviewThemeMode) => void;
  isRotated: boolean;
  onToggleRotate: () => void;
}

interface KeypadButtonDef {
  id: string;
  label: string;
  ariaLabel: string;
  role: 'digit' | 'utility' | 'operator' | 'equals';
  action: CalculatorAction;
}

const KEYPAD_ROWS: KeypadButtonDef[][] = [
  [
    { id: 'clear', label: 'C', ariaLabel: 'Clear', role: 'utility', action: { type: 'clear' } },
    { id: 'sign', label: '+/-', ariaLabel: 'Toggle sign', role: 'utility', action: { type: 'toggleSign' } },
    { id: 'percent', label: '%', ariaLabel: 'Percent', role: 'utility', action: { type: 'percent' } },
    { id: 'divide', label: '÷', ariaLabel: 'Divide', role: 'operator', action: { type: 'operator', symbol: '÷' } },
  ],
  [
    { id: '7', label: '7', ariaLabel: '7', role: 'digit', action: { type: 'digit', digit: '7' } },
    { id: '8', label: '8', ariaLabel: '8', role: 'digit', action: { type: 'digit', digit: '8' } },
    { id: '9', label: '9', ariaLabel: '9', role: 'digit', action: { type: 'digit', digit: '9' } },
    { id: 'multiply', label: '×', ariaLabel: 'Multiply', role: 'operator', action: { type: 'operator', symbol: '×' } },
  ],
  [
    { id: '4', label: '4', ariaLabel: '4', role: 'digit', action: { type: 'digit', digit: '4' } },
    { id: '5', label: '5', ariaLabel: '5', role: 'digit', action: { type: 'digit', digit: '5' } },
    { id: '6', label: '6', ariaLabel: '6', role: 'digit', action: { type: 'digit', digit: '6' } },
    { id: 'subtract', label: '-', ariaLabel: 'Subtract', role: 'operator', action: { type: 'operator', symbol: '-' } },
  ],
  [
    { id: '1', label: '1', ariaLabel: '1', role: 'digit', action: { type: 'digit', digit: '1' } },
    { id: '2', label: '2', ariaLabel: '2', role: 'digit', action: { type: 'digit', digit: '2' } },
    { id: '3', label: '3', ariaLabel: '3', role: 'digit', action: { type: 'digit', digit: '3' } },
    { id: 'add', label: '+', ariaLabel: 'Add', role: 'operator', action: { type: 'operator', symbol: '+' } },
  ],
  [
    { id: '0', label: '0', ariaLabel: '0', role: 'digit', action: { type: 'digit', digit: '0' } },
    { id: 'decimal', label: '.', ariaLabel: 'Decimal point', role: 'digit', action: { type: 'decimal' } },
    { id: 'backspace', label: '⌫', ariaLabel: 'Backspace', role: 'digit', action: { type: 'backspace' } },
    { id: 'equals', label: '=', ariaLabel: 'Equals', role: 'equals', action: { type: 'equals' } },
  ],
];

function getExpressionSizeClass(len: number): string {
  if (len <= 12) return 'text-2xl';
  if (len <= 18) return 'text-xl';
  if (len <= 24) return 'text-lg';
  return 'text-base';
}

function getResultSizeClass(text: string, isError: boolean, isRotated: boolean): string {
  if (isError) return isRotated ? 'text-lg' : 'text-xl';
  const len = text.length;
  if (isRotated) {
    if (len <= 9) return 'text-4xl';
    if (len <= 14) return 'text-3xl';
    return 'text-2xl';
  }
  if (len <= 7) return 'text-5xl';
  if (len <= 10) return 'text-4xl';
  if (len <= 14) return 'text-3xl';
  return 'text-2xl';
}

export const PhoneCalculatorPreview: React.FC<PhoneCalculatorPreviewProps> = ({
  uiState,
  dispatch,
  themeMode,
  resolvedDark,
  onThemeModeChange,
  isRotated,
  onToggleRotate,
}) => {
  const exprScrollRef = useRef<HTMLDivElement>(null);
  const resultScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (exprScrollRef.current) {
      exprScrollRef.current.scrollLeft = exprScrollRef.current.scrollWidth;
    }
  }, [uiState.expression]);

  useEffect(() => {
    if (resultScrollRef.current) {
      resultScrollRef.current.scrollLeft = resultScrollRef.current.scrollWidth;
    }
  }, [uiState.result]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        return;
      }

      if (e.key >= '0' && e.key <= '9') {
        e.preventDefault();
        dispatch({ type: 'digit', digit: e.key });
      } else if (e.key === '.') {
        e.preventDefault();
        dispatch({ type: 'decimal' });
      } else if (e.key === '+' || e.key === '-') {
        e.preventDefault();
        dispatch({ type: 'operator', symbol: e.key as OperatorSymbol });
      } else if (e.key === '*') {
        e.preventDefault();
        dispatch({ type: 'operator', symbol: '×' });
      } else if (e.key === '/') {
        e.preventDefault();
        dispatch({ type: 'operator', symbol: '÷' });
      } else if (e.key === '%') {
        e.preventDefault();
        dispatch({ type: 'percent' });
      } else if (e.key === 'Enter' || e.key === '=') {
        e.preventDefault();
        dispatch({ type: 'equals' });
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        dispatch({ type: 'backspace' });
      } else if (e.key === 'Escape') {
        e.preventDefault();
        dispatch({ type: 'clear' });
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [dispatch]);

  const m3 = resolvedDark
    ? {
        bg: 'bg-[#131318]',
        displayBg: 'bg-[#1B1B21]',
        exprText: 'text-[#C7C5D0]',
        resultText: uiState.isError ? 'text-[#FFB4AB]' : 'text-[#E4E1E9]',
        digitBtn: 'bg-[#292930] hover:bg-[#33333C] text-[#E4E1E9]',
        utilityBtn: 'bg-[#5C3C55] hover:bg-[#6B4863] text-[#FFD7F4]',
        operatorBtn: 'bg-[#424659] hover:bg-[#4D5268] text-[#DFE1F9]',
        equalsBtn: 'bg-[#BAC3FF] hover:bg-[#CBD2FF] text-[#06218A]',
        statusText: 'text-[#C7C5D0]',
        navPill: 'bg-[#E4E1E9]/30',
      }
    : {
        bg: 'bg-[#FBF8FF]',
        displayBg: 'bg-[#F5F2FA]',
        exprText: 'text-[#46464F]',
        resultText: uiState.isError ? 'text-[#BA1A1A]' : 'text-[#1B1B21]',
        digitBtn: 'bg-[#EAE7F0] hover:bg-[#DFDCE6] text-[#1B1B21]',
        utilityBtn: 'bg-[#FFD7F4] hover:bg-[#F7C7EB] text-[#2D1228]',
        operatorBtn: 'bg-[#DFE1F9] hover:bg-[#D1D4F0] text-[#171B2C]',
        equalsBtn: 'bg-[#3F51B5] hover:bg-[#3646A1] text-[#FFFFFF]',
        statusText: 'text-[#46464F]',
        navPill: 'bg-[#1B1B21]/20',
      };

  const getButtonStyle = (role: KeypadButtonDef['role']) => {
    switch (role) {
      case 'digit':
        return m3.digitBtn;
      case 'utility':
        return m3.utilityBtn;
      case 'operator':
        return m3.operatorBtn;
      case 'equals':
        return m3.equalsBtn;
    }
  };

  return (
    <section aria-label="Interactive Android Material 3 Preview" className="flex flex-col gap-4">
      {/* Preview Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="group"
          aria-label="Material 3 theme mode"
          className="inline-flex items-center rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100/80 dark:bg-slate-900 p-1"
        >
          {(['system', 'light', 'dark'] as PreviewThemeMode[]).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => onThemeModeChange(mode)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md capitalize transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                themeMode === mode
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {mode}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onToggleRotate}
          aria-pressed={isRotated}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RotateCw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{isRotated ? 'Portrait' : 'Simulate Rotation'}</span>
        </button>
      </div>

      {/* Android Device Bezel */}
      <div className="flex justify-center">
        <div
          data-testid="android-device-frame"
          data-theme={resolvedDark ? 'dark' : 'light'}
          data-orientation={isRotated ? 'landscape' : 'portrait'}
          className={`w-full transition-all duration-200 rounded-[2.25rem] p-2.5 border border-slate-300 dark:border-slate-700 bg-slate-900 shadow-xl ${
            isRotated ? 'max-w-[400px]' : 'max-w-[356px]'
          }`}
        >
          {/* Inner Android Screen */}
          <div
            className={`rounded-[1.75rem] overflow-hidden flex flex-col justify-between transition-colors duration-200 font-sans ${m3.bg} ${
              isRotated ? 'h-[268px] p-3 gap-2' : 'h-[510px] sm:h-[590px] p-4 gap-3.5'
            }`}
          >
            {/* Android Status Bar */}
            <div className={`flex items-center justify-between px-2 pt-0.5 text-[11px] font-medium ${m3.statusText}`}>
              <span>9:41</span>
              <div className="w-16 h-3 rounded-full bg-black/85" aria-hidden="true" />
              <span>API 24+</span>
            </div>

            {/* Material 3 Calculator Body */}
            <div
              className={`flex-1 min-h-0 ${
                isRotated
                  ? 'grid grid-cols-[0.42fr_0.58fr] gap-2.5'
                  : 'flex flex-col gap-3.5'
              }`}
            >
              {/* CalculatorDisplay */}
              <div
                className={`rounded-3xl flex flex-col justify-end items-end transition-colors min-w-0 ${m3.displayBg} ${
                  isRotated ? 'px-3.5 py-3 h-full' : 'px-5 py-4 flex-[0.34]'
                }`}
              >
                <div
                  ref={exprScrollRef}
                  data-testid="calc-expression"
                  className={`w-full overflow-x-auto calc-scroll text-right [font-variant-numeric:tabular-nums] whitespace-nowrap ${m3.exprText} ${
                    isRotated ? 'text-base' : getExpressionSizeClass(uiState.expression.length)
                  }`}
                  aria-label={`Expression: ${uiState.expression || 'empty'}`}
                >
                  {uiState.expression || '\u00A0'}
                </div>

                <div
                  ref={resultScrollRef}
                  data-testid="calc-result"
                  role="status"
                  aria-live="polite"
                  className={`w-full overflow-x-auto calc-scroll text-right [font-variant-numeric:tabular-nums] whitespace-nowrap mt-1.5 transition-colors ${
                    m3.resultText
                  } ${getResultSizeClass(uiState.result, uiState.isError, isRotated)} ${
                    uiState.justEvaluated ? 'font-semibold' : 'font-normal'
                  }`}
                >
                  {uiState.result}
                </div>
              </div>

              {/* CalculatorButtonGrid (4 columns x 5 rows) */}
              <div
                className={`grid grid-rows-5 min-h-0 ${
                  isRotated ? 'gap-1.5 h-full' : 'flex-[0.66] gap-2.5'
                }`}
              >
                {KEYPAD_ROWS.map((row, rowIdx) => (
                  <div
                    key={rowIdx}
                    className={`grid grid-cols-4 ${isRotated ? 'gap-1.5' : 'gap-2.5'}`}
                  >
                    {row.map((btn) => (
                      <button
                        key={btn.id}
                        type="button"
                        aria-label={btn.ariaLabel}
                        onClick={() => dispatch(btn.action)}
                        className={`flex items-center justify-center [font-variant-numeric:tabular-nums] select-none cursor-pointer transition-transform duration-150 active:scale-[0.95] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 ${
                          isRotated ? 'rounded-xl' : 'rounded-[20px]'
                        } ${getButtonStyle(btn.role)} ${
                          btn.role === 'operator' || btn.role === 'equals'
                            ? isRotated
                              ? 'text-base font-semibold'
                              : 'text-2xl font-semibold'
                            : btn.role === 'utility'
                            ? isRotated
                              ? 'text-xs font-medium'
                              : 'text-lg font-medium'
                            : isRotated
                            ? 'text-sm font-medium'
                            : 'text-2xl font-medium'
                        }`}
                      >
                        {btn.id === 'backspace' ? (
                          <Delete className={isRotated ? 'w-3.5 h-3.5' : 'w-5 h-5'} aria-hidden="true" />
                        ) : (
                          btn.label
                        )}
                      </button>
                    ))}
                  </div>
                ))}
              </div>
            </div>

            {/* Android Gesture Navigation Pill */}
            <div className="flex justify-center pt-0.5">
              <div className={`w-24 h-1 rounded-full ${m3.navPill}`} aria-hidden="true" />
            </div>
          </div>
        </div>
      </div>

      {/* Quick Test Presets & Keyboard Hint */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
        <span>Keyboard supported · 0-9, + - * / %, Enter, Backspace</span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              dispatch({ type: 'clear' });
              dispatch({ type: 'digit', digit: '2' });
              dispatch({ type: 'operator', symbol: '+' });
              dispatch({ type: 'digit', digit: '3' });
              dispatch({ type: 'operator', symbol: '×' });
              dispatch({ type: 'digit', digit: '4' });
              dispatch({ type: 'equals' });
            }}
            className="text-indigo-600 dark:text-indigo-400 hover:underline font-medium whitespace-nowrap cursor-pointer"
          >
            Try 2+3×4
          </button>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={() => {
              dispatch({ type: 'clear' });
              dispatch({ type: 'digit', digit: '0' });
              dispatch({ type: 'decimal' });
              dispatch({ type: 'digit', digit: '1' });
              dispatch({ type: 'operator', symbol: '+' });
              dispatch({ type: 'digit', digit: '0' });
              dispatch({ type: 'decimal' });
              dispatch({ type: 'digit', digit: '2' });
              dispatch({ type: 'equals' });
            }}
            className="text-indigo-600 dark:text-indigo-400 hover:underline font-medium whitespace-nowrap cursor-pointer"
          >
            Try 0.1+0.2
          </button>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={() => {
              dispatch({ type: 'clear' });
              dispatch({ type: 'digit', digit: '8' });
              dispatch({ type: 'operator', symbol: '÷' });
              dispatch({ type: 'digit', digit: '0' });
              dispatch({ type: 'equals' });
            }}
            className="text-indigo-600 dark:text-indigo-400 hover:underline font-medium whitespace-nowrap cursor-pointer"
          >
            Try 8÷0
          </button>
        </div>
      </div>
    </section>
  );
};
