export declare const HandleKind: {
    readonly payload: 0;
    readonly callback: 1;
    readonly cleanup: 2;
    readonly extension: 3;
    readonly key: 4;
    readonly toolToken: 5;
    readonly imageList: 6;
};
export type Word = number | bigint;
export type Owner = readonly [
    bigint,
    bigint
];
export declare const maxWord: bigint;
export declare class DshReplyError extends Error {
    readonly operation: number;
    readonly status: number;
    readonly words: bigint[];
    constructor(operation: number, status: number, words?: bigint[]);
}
export declare class DshRuntime {
    private readonly abi;
    private origin;
    private readonly input;
    private readonly output;
    private busy;
    private nextHandle;
    private readonly handles;
    private readonly values;
    intern(value: unknown, kind?: number): bigint;
    value(handle: bigint, kind?: number): unknown;
    release(handle: bigint, kind: number): void;
    constructor(module: WebAssembly.Module, session?: bigint, caps?: Word[], run?: Word[]);
    private request;
    private exchange;
    command(op: number, args?: readonly Word[], data?: Uint8Array): {
        words: bigint[];
        data: Uint8Array<ArrayBuffer>;
    };
    bindOrigin(): {
        command: (op: number, args?: readonly Word[], data?: Uint8Array) => {
            words: bigint[];
            data: Uint8Array<ArrayBuffer>;
        };
    };
    allocate(kind?: number): bigint;
}
