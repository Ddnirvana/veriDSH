export interface Runtime {
    command(op: number, words: (number | bigint)[], data?: Uint8Array): {
        words: bigint[];
        data: Uint8Array;
    };
}
declare const reasons: readonly [
    "empty",
    "missing",
    "ambiguous",
    "size",
    "overlap"
];
export type EditResult = {
    ok: true;
    text: string;
} | {
    ok: false;
    index: number;
    reason: typeof reasons[number];
};
export declare function applyVerifiedEdit(runtime: Runtime, source: string, edits: readonly {
    search: string;
    replacement: string;
}[], mode?: "sequential" | "snapshot"): EditResult;
export declare function fuzzyComparison(runtime: Runtime, normalized: string): string;
export declare function findEditOccurrences(runtime: Runtime, text: string, search: string): {
    first: number;
    count: number;
};
export declare function renderVerifiedPatch(runtime: Runtime, path: string, oldText: string, newText: string, hunks: readonly {
    oldStart: number;
    newStart: number;
    lines: readonly string[];
}[]): string;
export declare function reconstructVerifiedEdit(runtime: Runtime, original: string, comparison: string, replacements: readonly {
    matchIndex: number;
    matchLength: number;
    newText: string;
}[]): string;
export {};
