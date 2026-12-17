import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Button } from './Button';
import { History } from './History';
import { evaluateExpression, formatResult, applyScientificFunction, ScientificFunction, CONSTANTS } from '../utils/math';
import './Calculator.css';

interface HistoryItem {
  expression: string;
  result: string;
}

const BASIC_BUTTONS = [
  ['C', 'CE', '⌫', '÷'],
  ['7', '8', '9', '×'],
  ['4', '5', '6', '−'],
  ['1', '2', '3', '+'],
  ['±', '0', '.', '='],
];

const SCIENTIFIC_BUTTONS = [
  ['sin', 'cos', 'tan', '(', ')'],
  ['asin', 'acos', 'atan', 'π', 'e'],
  ['log', 'ln', '√', 'x²', 'xⁿ'],
  ['sinh', 'cosh', 'tanh', 'n!', '|x|'],
];

export const Calculator: React.FC = () => {
  const [display, setDisplay] = useState('0');
  const [expression, setExpression] = useState('');
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [memory, setMemory] = useState(0);
  const [showScientific, setShowScientific] = useState(false);
  const [justEvaluated, setJustEvaluated] = useState(false);
  const displayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const savedHistory = localStorage.getItem('calci-history');
    const savedMemory = localStorage.getItem('calci-memory');
    if (savedHistory) setHistory(JSON.parse(savedHistory));
    if (savedMemory) setMemory(parseFloat(savedMemory));
  }, []);

  useEffect(() => {
    localStorage.setItem('calci-history', JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    localStorage.setItem('calci-memory', memory.toString());
  }, [memory]);

  const updateDisplay = useCallback((value: string) => {
    setDisplay(value);
    if (displayRef.current) {
      displayRef.current.scrollLeft = displayRef.current.scrollWidth;
    }
  }, []);

  const appendToExpression = useCallback((value: string) => {
    if (justEvaluated) {
      setExpression(value);
      setJustEvaluated(false);
    } else {
      setExpression(prev => prev + value);
    }
    updateDisplay(expression + value);
  }, [expression, justEvaluated, updateDisplay]);

  const handleNumber = (num: string) => {
    if (justEvaluated) {
      updateDisplay(num);
      setExpression(num);
      setJustEvaluated(false);
    } else if (display === '0' || display === 'Error') {
      updateDisplay(num);
      setExpression(num);
    } else {
      updateDisplay(display + num);
      setExpression(prev => prev + num);
    }
  };

  const handleOperator = (op: string) => {
    const lastChar = expression.slice(-1);
    if ('+-×÷'.includes(lastChar)) {
      const newExpr = expression.slice(0, -1) + op;
      setExpression(newExpr);
      updateDisplay(newExpr);
    } else {
      appendToExpression(op);
    }
  };

  const handleFunction = (fn: ScientificFunction) => {
    const fnMap: Record<string, string> = {
      'sin': 'sin(', 'cos': 'cos(', 'tan': 'tan(',
      'asin': 'asin(', 'acos': 'acos(', 'atan': 'atan(',
      'sinh': 'sinh(', 'cosh': 'cosh(', 'tanh': 'tanh(',
      'log': 'log(', 'ln': 'log(', 'log10': 'log10(',
      'sqrt': 'sqrt(', 'cbrt': 'cbrt(',
      'abs': 'abs(', 'sign': 'sign(',
      'round': 'round(', 'floor': 'floor(', 'ceil': 'ceil(',
      'factorial': 'factorial(',
    };
    const funcStr = fnMap[fn] || fn + '(';
    appendToExpression(funcStr);
  };

  const handleConstant = (constant: keyof typeof CONSTANTS) => {
    const value = CONSTANTS[constant].toString();
    appendToExpression(value);
  };

  const handleEquals = () => {
    const result = evaluateExpression(expression);
    if (result.error) {
      updateDisplay('Error');
      setExpression('');
    } else if (result.value !== null) {
      const formatted = formatResult(result.value);
      const historyItem = { expression, result: formatted };
      setHistory(prev => [...prev.slice(-49), historyItem]);
      updateDisplay(formatted);
      setExpression(formatted);
      setJustEvaluated(true);
    }
  };

  const handleClear = () => {
    updateDisplay('0');
    setExpression('');
    setJustEvaluated(false);
  };

  const handleClearEntry = () => {
    updateDisplay('0');
    setJustEvaluated(false);
  };

  const handleBackspace = () => {
    if (justEvaluated) {
      handleClear();
      return;
    }
    if (expression.length <= 1) {
      handleClear();
    } else {
      const newExpr = expression.slice(0, -1);
      setExpression(newExpr);
      updateDisplay(newExpr || '0');
    }
  };

  const handleSign = () => {
    if (display !== '0' && display !== 'Error') {
      const newDisplay = display.startsWith('-') ? display.slice(1) : '-' + display;
      updateDisplay(newDisplay);
      if (expression === display) {
        setExpression(newDisplay);
      } else {
        const lastNumMatch = expression.match(/(-?\d*\.?\d+)$/);
        if (lastNumMatch) {
          const newExpr = expression.slice(0, -lastNumMatch[0].length) + newDisplay;
          setExpression(newExpr);
        }
      }
    }
  };

  const handleDecimal = () => {
    if (justEvaluated) {
      updateDisplay('0.');
      setExpression('0.');
      setJustEvaluated(false);
      return;
    }
    const lastNumMatch = expression.match(/(\d*\.?\d*)$/);
    if (lastNumMatch && !lastNumMatch[0].includes('.')) {
      updateDisplay(display + '.');
      setExpression(expression + '.');
    } else if (!lastNumMatch || lastNumMatch[0] === '') {
      updateDisplay(display + '0.');
      setExpression(expression + '0.');
    }
  };

  const handleMemoryAdd = () => {
    const val = parseFloat(display);
    if (!isNaN(val)) setMemory(prev => prev + val);
  };

  const handleMemorySubtract = () => {
    const val = parseFloat(display);
    if (!isNaN(val)) setMemory(prev => prev - val);
  };

  const handleMemoryRecall = () => {
    updateDisplay(formatResult(memory));
    setExpression(formatResult(memory));
    setJustEvaluated(false);
  };

  const handleMemoryClear = () => {
    setMemory(0);
  };

  const handleHistorySelect = (result: string) => {
    updateDisplay(result);
    setExpression(result);
    setJustEvaluated(false);
  };

  const handleHistoryClear = () => {
    setHistory([]);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    const key = e.key;

    if (key >= '0' && key <= '9') {
      e.preventDefault();
      handleNumber(key);
    } else if (key === '.') {
      e.preventDefault();
      handleDecimal();
    } else if (key === '+' || key === '-') {
      e.preventDefault();
      handleOperator(key === '+' ? '+' : '−');
    } else if (key === '*') {
      e.preventDefault();
      handleOperator('×');
    } else if (key === '/') {
      e.preventDefault();
      handleOperator('÷');
    } else if (key === 'Enter' || key === '=') {
      e.preventDefault();
      handleEquals();
    } else if (key === 'Backspace') {
      e.preventDefault();
      handleBackspace();
    } else if (key === 'Escape') {
      e.preventDefault();
      handleClear();
    } else if (key === '(') {
      e.preventDefault();
      appendToExpression('(');
    } else if (key === ')') {
      e.preventDefault();
      appendToExpression(')');
    } else if (key === '%') {
      e.preventDefault();
      appendToExpression('%');
    }
  };

  useEffect(() => {
    const nativeHandler = (e: KeyboardEvent) => handleKeyDown(e as unknown as React.KeyboardEvent);
    window.addEventListener('keydown', nativeHandler);
    return () => window.removeEventListener('keydown', nativeHandler);
  }, [handleKeyDown]);

  return (
    <div className="calculator" onKeyDown={handleKeyDown} tabIndex={0}>
      <div className="calculator-header">
        <div className="mode-toggle" onClick={() => setShowScientific(!showScientific)}>
          <span>{showScientific ? 'Basic' : 'Scientific'}</span>
          <div className={`toggle-switch ${showScientific ? 'on' : ''}`}></div>
        </div>
        <div className="memory-indicator" style={{ opacity: memory !== 0 ? 1 : 0.3 }}>
          M
        </div>
      </div>

      <div className="display-container" ref={displayRef}>
        <div className="expression-display">{expression || ' '}</div>
        <div className="main-display">{display}</div>
      </div>

      <History history={history} onClear={handleHistoryClear} onSelect={handleHistorySelect} />

      <div className="button-grid">
        {showScientific ? (
          SCIENTIFIC_BUTTONS.map((row, rowIndex) => (
            <div key={rowIndex} className="button-row">
              {row.map((btn, colIndex) => {
                const isFunction = ['sin', 'cos', 'tan', 'asin', 'acos', 'atan', 'sinh', 'cosh', 'tanh', 'log', 'ln', 'sqrt', 'cbrt', 'abs', 'sign', 'round', 'floor', 'ceil', 'factorial'].includes(btn);
                const isConstant = ['π', 'e'].includes(btn);
                return (
                  <Button
                    key={colIndex}
                    label={btn}
                    className={isFunction ? 'function' : isConstant ? 'function' : ''}
                    onClick={() => {
                      if (isFunction) handleFunction(btn as ScientificFunction);
                      else if (isConstant) handleConstant(btn as keyof typeof CONSTANTS);
                    }}
                  />
                );
              })}
            </div>
          ))
        ) : (
          BASIC_BUTTONS.map((row, rowIndex) => (
            <div key={rowIndex} className="button-row">
              {row.map((btn, colIndex) => {
                let className = '';
                let onClick = () => {};

                if (['÷', '×', '−', '+'].includes(btn)) {
                  className = 'operator';
                  onClick = () => handleOperator(btn);
                } else if (btn === 'C') {
                  className = 'special';
                  onClick = handleClear;
                } else if (btn === 'CE') {
                  className = 'special';
                  onClick = handleClearEntry;
                } else if (btn === '⌫') {
                  className = 'special';
                  onClick = handleBackspace;
                } else if (btn === '=') {
                  className = 'operator';
                  onClick = handleEquals;
                } else if (btn === '±') {
                  className = 'function';
                  onClick = handleSign;
                } else if (btn === '0') {
                  className = 'zero';
                  onClick = () => handleNumber('0');
                } else if (btn === '.') {
                  onClick = handleDecimal;
                } else {
                  onClick = () => handleNumber(btn);
                }

                return (
                  <Button
                    key={colIndex}
                    label={btn}
                    className={className}
                    onClick={onClick}
                    data-key={btn}
                  />
                );
              })}
            </div>
          ))
        )}

        <div className="button-row memory-row">
          <Button label="M+" className="function" onClick={handleMemoryAdd} />
          <Button label="M−" className="function" onClick={handleMemorySubtract} />
          <Button label="MR" className="function" onClick={handleMemoryRecall} />
          <Button label="MC" className="function" onClick={handleMemoryClear} />
        </div>
      </div>
    </div>
  );
};