interface Runtime {
    command(op: number, words: (bigint | number)[], data: Uint8Array): {
        words: bigint[];
    };
}
export declare function jsonDocument(value: unknown): string;
export declare function registerToolSchema(runtime: Runtime, definition: unknown, ownership?: "HarnessEnforced" | "RawHandlerOwned"): {
    handle: bigint;
    check(document: string): {
        needsHost: boolean;
    };
};
export {};
