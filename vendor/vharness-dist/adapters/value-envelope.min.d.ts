export declare const dshValueEnvelope: {
    number(value: number): boolean;
    array(length: number, keys: number): boolean;
    arrayValue(value: unknown[]): any;
    record(value: object, keys: readonly PropertyKey[]): boolean;
};
export declare const DshOutputRoute: {
    readonly Use: 0;
    readonly Missing: 1;
    readonly PreserveError: 2;
    readonly SnapshotError: 3;
    readonly ProjectorError: 4;
};
export declare function dshOutputRoute(projector: boolean, value: "present" | "missing" | "typed-error" | "exception"): number;
export declare function dshApplyFinalContent(registered: boolean, content: unknown): boolean;
export declare const dshContentRetention: {
    half(budget: number, tail: boolean): number;
    debit(budget: number, price: number): number | undefined;
    advance(first: number, end: number, tail: boolean): number;
    splitsSurrogate(left: number, right: number): boolean;
};
export declare function dshMaterialization<T>(finalStage: boolean, candidate: () => T, fallback: (error: unknown) => T): T;
