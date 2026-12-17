export declare function dshSurfaceAdvance(cursor: number, expected?: number, same?: boolean): {
    use: boolean;
    clear: boolean;
};
export declare function dshReplacementReceipt(history: boolean, replaced: boolean): boolean;
export declare function dshEventFreezeField(type: string): number;
export declare function dshFreezeSurfaceValue<T>(value: T, owned: boolean, frozen: boolean, freeze: (item: T) => void, copy?: (item: T) => T): T;
export declare function dshSameSurfaceMetadata(a: unknown, b: unknown): boolean;
