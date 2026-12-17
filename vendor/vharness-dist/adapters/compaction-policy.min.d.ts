type Word = number | bigint;
type Machine = {
    command(op: number, words: Word[]): {
        words: bigint[];
    };
};
export declare class CompactionPolicy {
    private readonly machine;
    private readonly operation;
    constructor(machine: Machine, operation: number);
    private decide;
    inputBudget(window: number, reserved: number): number | undefined;
    overWindow(used: number, window: number, reserved: number): boolean;
    beginCompleted(completion: bigint, retry: boolean): boolean;
    beginPressure(turn: number, step: number): boolean;
    routeOverflow(completion: bigint, completed: boolean, limit: number): bigint[];
    beginOverflow(limit: number, before: number): bigint | undefined;
    settleOverflow(attempt: bigint, after: number, cancelled: boolean, chargeFailure?: boolean): boolean;
    resetOverflow(): void;
    summaryReady(finish: 0 | 1 | 2 | 3, textLength: number): boolean;
    summaryDisposition(finish: 0 | 1 | 2 | 3, textLength: number): "aborted" | "rejected" | "ready";
    checkpointReduces(framed: number, shadowed: number): boolean;
    pressureSource(finish: 0 | 1 | 2 | 3, reported: number, edited: boolean): number;
    historyMeasurement(finish: 0 | 1 | 2 | 3, reported: number): boolean;
    usageAfterCut(observed: bigint, cut: bigint, measured: boolean): boolean;
}
export {};
