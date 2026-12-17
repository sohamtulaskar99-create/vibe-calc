import React from 'react';
import './History.css';
interface HistoryProps {
    history: Array<{
        expression: string;
        result: string;
    }>;
    onClear: () => void;
    onSelect: (result: string) => void;
}
export declare const History: React.FC<HistoryProps>;
export {};
//# sourceMappingURL=History.d.ts.map