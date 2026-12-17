import { evaluate } from 'mathjs';

export interface MathResult {
  value: number | null;
  error: string | null;
}

export function evaluateExpression(expr: string): MathResult {
  try {
    const sanitized = sanitizeExpression(expr);
    if (sanitized === '') {
      return { value: null, error: null };
    }
    const result = evaluate(sanitized);
    if (typeof result === 'number' && !isFinite(result)) {
      return { value: null, error: 'Error' };
    }
    return { value: result as number, error: null };
  } catch {
    return { value: null, error: 'Error' };
  }
}

function sanitizeExpression(expr: string): string {
  return expr
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/π/g, 'pi')
    .replace(/e/g, 'e')
    .replace(/\^/g, '^')
    .trim();
}

export function formatResult(value: number): string {
  if (!isFinite(value)) return 'Error';
  if (Number.isInteger(value)) return value.toString();
  return parseFloat(value.toFixed(10)).toString();
}

export const SCIENTIFIC_FUNCTIONS = [
  'sin', 'cos', 'tan',
  'asin', 'acos', 'atan',
  'sinh', 'cosh', 'tanh',
  'log', 'ln', 'log10',
  'sqrt', 'cbrt',
  'abs', 'sign',
  'round', 'floor', 'ceil',
  'factorial',
] as const;

export type ScientificFunction = typeof SCIENTIFIC_FUNCTIONS[number];

export function applyScientificFunction(fn: ScientificFunction, value: number): MathResult {
  try {
    let result: number;
    switch (fn) {
      case 'sin': result = Math.sin(value); break;
      case 'cos': result = Math.cos(value); break;
      case 'tan': result = Math.tan(value); break;
      case 'asin': result = Math.asin(value); break;
      case 'acos': result = Math.acos(value); break;
      case 'atan': result = Math.atan(value); break;
      case 'sinh': result = Math.sinh(value); break;
      case 'cosh': result = Math.cosh(value); break;
      case 'tanh': result = Math.tanh(value); break;
      case 'log': result = Math.log(value); break;
      case 'ln': result = Math.log(value); break;
      case 'log10': result = Math.log10(value); break;
      case 'sqrt': result = Math.sqrt(value); break;
      case 'cbrt': result = Math.cbrt(value); break;
      case 'abs': result = Math.abs(value); break;
      case 'sign': result = Math.sign(value); break;
      case 'round': result = Math.round(value); break;
      case 'floor': result = Math.floor(value); break;
      case 'ceil': result = Math.ceil(value); break;
      case 'factorial': result = factorial(value); break;
      default: return { value: null, error: 'Unknown function' };
    }
    if (!isFinite(result)) {
      return { value: null, error: 'Error' };
    }
    return { value: result, error: null };
  } catch {
    return { value: null, error: 'Error' };
  }
}

function factorial(n: number): number {
  if (n < 0 || !Number.isInteger(n)) return NaN;
  if (n === 0 || n === 1) return 1;
  let result = 1;
  for (let i = 2; i <= n; i++) {
    result *= i;
    if (!isFinite(result)) return NaN;
  }
  return result;
}

export const CONSTANTS = {
  pi: Math.PI,
  e: Math.E,
} as const;