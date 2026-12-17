type RecoveryEvent = {
    type: string;
    seq: number;
    surfaceOp?: unknown;
    data: unknown;
};
export declare function verifyInterruptedTail<T extends RecoveryEvent>(events: readonly T[], closers: T[]): T[];
export declare function verifyRepairResults<T extends RecoveryEvent>(events: readonly RecoveryEvent[], closers: T[]): T[];
export {};
