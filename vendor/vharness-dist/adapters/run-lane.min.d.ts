type Runtime = {
    command(op: number, words: bigint[]): {
        words: bigint[];
    };
};
export declare class RunLane {
    private generation;
    private readonly runtime;
    constructor(runtime: Runtime);
    reserve(): Activity;
}
export declare class Activity {
    private revision;
    private readonly runtime;
    private readonly generation;
    private readonly initialRevision;
    constructor(runtime: Runtime, generation: bigint, initialRevision: bigint);
    private step;
    start(): void;
    commitTurn(turn: number): void;
    authorizeTurnInput(turn: number): void;
    authorizeQueuedWake(queued: boolean, aborted: boolean): void;
    authorizeNavigation(sameManager: boolean, sameLeaf: boolean, aborted: boolean): void;
    cancel(cause: bigint): bigint;
    append(): void;
    retry(): void;
    resume(): void;
    refuseRetry(): void;
    finish(): void;
    settle(): void;
    validate(): void;
    observeLive(): void;
    authorizeBinding(): void;
    latchIdleWake(cause: 0 | 1 | 2 | 3): void;
    clearIdleWake(): void;
    claimIdleWake(queued: boolean, disposed: boolean): void;
    seal(): void;
    openSubscriber(): void;
    closeSubscriber(): void;
    drainSubscribers(): void;
    deferWake(): void;
    get hasWrites(): boolean;
    recordSynced(): void;
    acknowledgePublished(): void;
    flush(write: () => Promise<unknown>): Promise<void>;
    confirmFlush(write: () => Promise<unknown>): Promise<void>;
    flushSync(write: () => void): void;
}
export declare class RunSubscribers {
    private readonly pending;
    private drained?;
    private readonly activity;
    private readonly browserCompatible;
    constructor(activity: Activity, browserCompatible?: boolean);
    private inCallback;
    get busy(): boolean;
    deferFromCallback(): boolean;
    invoke<T>(callback: () => T): T;
    drain(): Promise<void>;
}
export declare class JoinLane {
    private activity?;
    private closing?;
    private verifiedDrain?;
    private readonly pending;
    private readonly create;
    constructor(create: () => Runtime);
    private lane;
    hold(): () => void;
    track<T>(job: () => Promise<T>): Promise<T>;
    drainAtNativeBoundary(): () => void;
    close(effect: () => Promise<void>, start?: (completion: Promise<void>) => void): Promise<void>;
}
export {};
