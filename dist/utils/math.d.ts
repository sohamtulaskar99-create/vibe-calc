export interface MathResult {
    value: number | null;
    error: string | null;
}
export declare function evaluateExpression(expr: string): MathResult;
export declare function formatResult(value: number): string;
export declare const SCIENTIFIC_FUNCTIONS: readonly ["sin", "cos", "tan", "asin", "acos", "atan", "sinh", "cosh", "tanh", "log", "ln", "log10", "sqrt", "cbrt", "abs", "sign", "round", "floor", "ceil", "factorial"];
export type ScientificFunction = typeof SCIENTIFIC_FUNCTIONS[number];
export declare function applyScientificFunction(fn: ScientificFunction, value: number): MathResult;
export declare const CONSTANTS: {
    readonly pi: number;
    readonly e: number;
};
//# sourceMappingURL=math.d.ts.map