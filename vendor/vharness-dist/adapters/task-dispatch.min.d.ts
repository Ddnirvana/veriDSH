export type TaskReceipt = {
    readonly task: number;
    readonly generation: bigint;
};
type Runtime = {
    command(operation: number, words: (number | bigint)[], data?: Uint8Array): {
        words: bigint[];
        data: Uint8Array;
    };
};
export declare class TaskDispatch {
    private machine?;
    private readonly create;
    private readonly rejected;
    constructor(create: () => Runtime, rejected: (error: unknown) => boolean);
    protected endpoint(): Runtime;
    private call;
    private step;
    available(task: number): boolean;
    reserve(task: number): TaskReceipt;
    commit(receipt: TaskReceipt): void;
    private permits;
    start(receipt: TaskReceipt): boolean;
    active(receipt: TaskReceipt): boolean;
    validate(receipt: TaskReceipt): void;
    retire(receipt: TaskReceipt): void;
    release(receipt: TaskReceipt): void;
    requeueAtClose(receipt: TaskReceipt): boolean;
    seal(): void;
    checkDrained(): void;
}
export {};
