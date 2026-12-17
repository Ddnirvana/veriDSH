type SandboxMode = "read-only" | "workspace-write" | "danger-full-access";
export declare class DshPtcExecution {
    private readonly signal;
    constructor(signal: AbortSignal);
    private route;
    prepare<T>(resolve: (signal: AbortSignal) => Promise<T>): Promise<T>;
    requireLive(): void;
    retainedOwner<T>(owner: T | undefined, standing?: SandboxMode, selected?: SandboxMode): T | undefined;
}
export declare function isDshPtcCallerCancellation(callerAborted: boolean, runtimeAbort: boolean): boolean;
export declare function dshPtcFitsBytes(used: number, added: number, limit: number): boolean;
export declare function dshPtcStartsFrame(prior: number, count: number, first?: number): boolean;
export declare function dshPtcCleanup(retained: boolean, discard: boolean, overflow: boolean): boolean;
export declare function dshPtcBindingCapacity(pending: number, maxPending: number): boolean;
export declare function dshPtcOutputRemainder(used: number, reserved: number, cap: number): number;
export declare function dshPtcChannelOutcome(kind: string): bigint;
export declare function dshPtcLogCapacity(pending: number, parallel: number): boolean;
export declare function dshPtcCleanupOutcome(joined: boolean, failed: boolean): bigint;
export declare function dshPtcRetains(retaining: boolean, hasOwner: boolean): boolean;
export declare function dshPtcTerminalShape(record: boolean, error: boolean, errorRecord: boolean, diagnostic: boolean, kind: unknown, value: boolean): number;
export declare function planDshPtcDeadline(value: number | null, cap: number, resolve: boolean): number | null | undefined;
export declare function resolveDshPtcDeadline(value: number | null | undefined, fallback: number, cap: number, name: string): number | null;
export declare function attachDshPtcOwner(agent: object, provider: object, register: (dispose: () => Promise<void>) => void, release: () => Promise<void>): void;
export declare class DshPolicyReceipts {
    private machine?;
    private readonly free;
    private next;
    register(mode: SandboxMode): {
        invalidate: (mode: SandboxMode) => boolean;
        pending: () => boolean;
        begin: () => boolean;
        confirm: (accepted: boolean) => void;
        forget: () => boolean;
    };
}
export declare class DshPtcAdmissions {
    private readonly lifetime;
    private readonly spare;
    hold(): {
        cancel: () => void;
        canStart: () => boolean;
        release: () => void;
    };
    drain(): () => void;
}
export declare class RetainedWorkerLane {
    private readonly machine;
    private readonly lane;
    private activity;
    private running;
    private draining;
    private step;
    prepareStart(): void;
    permitSpawn(current: boolean): boolean;
    acceptReady(current: boolean): boolean;
    acceptReply(current: boolean): boolean;
    observeExit(): void;
    planEvaluation(aborted: boolean): bigint;
    recordChannelFailure(io: boolean): boolean;
    planReuse(running: boolean, matching: boolean): boolean;
    canDetach(current: boolean): boolean;
    beginEvaluation(): bigint;
    finishEvaluation(terminal: bigint): void;
    claimTerminal(terminal: bigint): boolean;
    bindingPermit(): () => void;
    beginDrain(): void;
    drain(stop: () => Promise<boolean>): Promise<boolean>;
    private releaseIfDone;
}
export {};
