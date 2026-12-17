export declare function dshAccountsForWork(stepped: boolean, claimed: boolean, completed: boolean): boolean;
export declare function dshClearsWorkFailure(failure: number, ending: number): boolean;
export declare function dshFinalChildStop(reason: string | undefined, dropped: boolean, failed: boolean, missing: boolean): "max-tokens" | "error" | "aborted" | "completed" | "refusal";
export declare function dshReleaseScopeEntry(live: boolean, current: boolean, remaining: number): bigint;
export declare function dshRequiredStartup(id: string, bootstrap: boolean): boolean;
export declare function dshInactiveEntry(disabled: boolean, hasFiber: boolean, phase: number): number;
export declare function dshLoaderFiber<T>(wrapper: T, canonical: T, operation: "store" | "lifecycle"): T;
export declare function dshFiberPublication(kept: boolean, live: boolean, revision: boolean, epoch: boolean, dependencies: boolean): boolean;
export declare function dshLoaderSettled(current: boolean, idle: boolean): boolean;
export declare function dshSaveFiberConfig(noSave: boolean): boolean;
export declare function dshRetryLoaderEntry(sameParent: boolean, registered: boolean, unowned: boolean): boolean;
export declare function dshPermissionReady(hasHandle: boolean, phase: number): boolean;
export declare function publishDshObservers<T>(callbacks: readonly T[], invoke: (callback: T) => unknown, report: (kind: "threw" | "rejected", error: unknown) => void): void;
export declare function joinDshObservers<T>(callbacks: readonly T[], invoke: (callback: T) => unknown): Promise<void>;
export declare function startDshObservers<T>(callbacks: readonly T[], invoke: (callback: T) => unknown): Promise<unknown>[];
export declare class DshCatalogReader {
    private readonly machine;
    begin(live: boolean): bigint;
    settle(receipt: bigint, live: boolean, outcome: 0 | 1 | 2): number;
    childDepth(depth: number): number;
}
type StartupCheckpoint = "open" | "read" | "repair" | "checkpoint" | "transfer" | "seed" | "session" | "setup" | "apply" | "publish" | "ready";
export declare class DshStartupBarrier {
    private cursor;
    constructor(path: "resume" | "publish");
    advance(checkpoint: StartupCheckpoint, live: boolean, reject: () => void): void;
}
export declare function dshChildAdmission(selector: 0 | 1 | 2 | 3 | 4, first: boolean, second: boolean, third?: boolean): number;
export declare function dshDescriptorAdmission(value: unknown): number;
export declare function dshChildImagePlan(image: boolean, probe: boolean, report: 0 | 1 | 2, current: boolean): number;
declare const childRouteFields: readonly [
    "provider",
    "model",
    "reasoningEffort",
    "maxTokens"
];
type ChildRoute = Partial<Record<(typeof childRouteFields)[number], unknown>>;
export declare function dshMergeChildRoute<T extends object>(defaults: T, overrides: object | undefined, explicitClears: boolean, effort: 0 | 1 | 2): T;
export declare function dshChildRouteMatches(expected: ChildRoute, actual: ChildRoute, sameProvider: boolean, cancelled: boolean): boolean;
export declare function dshChildFollowup(initial: boolean, current: boolean, closing: boolean, signal: AbortSignal): "join" | "resume" | "deliver" | "stale";
export declare function dshRepairSettles(append: boolean, pending: {
    turn: number;
    step: number;
} | undefined, result: {
    turn: number;
    step: number;
}): boolean;
export declare function dshRepairTail(last: number, pending: number, openStep: boolean): readonly [
    number,
    number
];
export declare function dshForkCount(length: number, boundary: number, observed?: number): number | undefined;
export declare function dshForkMetadata<S>(delegated: boolean, cwd: string | undefined, source: S): {
    cwd?: string;
    parentSession?: S;
};
export declare function dshSeedPlan(length: number, cut: number, seeded: boolean, supplied: boolean, hasCut: boolean, fresh: boolean, marked: boolean, laterMarker: boolean, lastIsMarker: boolean): bigint[];
export declare function checkDshRequestRoute(provider: boolean, model: boolean, effort: boolean): number;
export declare function planDshRequestProjection(previous: number, current: number, first: boolean, explicit: boolean, toolChange: boolean, inHistory: boolean, toolUpdate: boolean): {
    startsRequestSeries: boolean;
    startsSeries: boolean;
    inHistory: boolean;
};
export declare function planDshRequestHeader(previous: number, current: number, logged: boolean, baseline: boolean, changed: boolean, explicit: boolean): {
    reason: "initial" | "resume" | "change" | "series" | undefined;
    startsSeries: boolean;
};
export declare function planDshSystemNodes(nodes: readonly {
    text: string | undefined;
}[], rendered: string, inHistory: boolean, startsSeries: boolean): {
    append: boolean;
    rewrites: Uint8Array<ArrayBuffer>;
};
export declare function trackDshContext(owned: boolean, visible: boolean, retained: boolean, shadowed: boolean): number;
export declare function planDshContext(seen: boolean, empty: boolean, equal: boolean): number;
export declare function selectDshCompleteSection(rows: readonly {
    name: string;
    complete?: boolean;
}[]): number;
export declare function projectDshPromptContexts<T>(rows: T[], suppressed: boolean, required: (row: T) => boolean): T[];
export declare function planDshRuntimeMessages<T extends {
    source: {
        kind: string;
    };
}>(rows: readonly T[], first: boolean, current: T | undefined): T[];
export declare function dshChildSetupCurrent(expected: bigint | undefined, parent: bigint | undefined, child: bigint | undefined): boolean;
export declare function dshNextRecordedTurn(cached: number, observed: number): number;
export declare function dshCanCloseFailedTurn(start: number, observedStart: number, turn: number, observedTurn: number, openStep: boolean): boolean;
export declare function dshReplaceTurnOutcome(previous: boolean, exhausted: boolean): boolean;
export declare function dshContinueTurn(pending: boolean, cancelled: boolean): boolean;
export declare function dshProjectionRead(mode: 0 | 1 | 2, live: boolean, wire?: boolean, selected?: boolean, compatible?: boolean): boolean;
export declare function dshProjectionSeed(base: number, count: number, end: number, compatible: boolean, row?: number): {
    kind: number;
    start: number;
};
export declare function dshProjectionHydrate(current: number | undefined, replayed: number): number;
export declare function dshProjectionNotice(changed: boolean, wire: boolean, observed: boolean): number;
export declare function dshProjectionLive(mode: 0 | 1 | 2, live: boolean, current: number | undefined, cut: number): {
    kind: number;
    end: number;
};
export declare function dshProjectionMin<T extends number>(current: T | undefined, row: T, selected: boolean): T | undefined;
export declare function publishDshProjectionView(changed: boolean, observed: boolean, sameView: boolean): boolean;
export declare function dshProjectionCache(mode: 3 | 4 | 5, stored: number | undefined, expected: number, sameLifecycle: boolean, sameCut?: boolean): boolean;
export declare class DshProjectionOwners {
    private readonly keys;
    private runtime?;
    outcome(report: boolean, phase: number, observed?: boolean): boolean;
    acquire(key: string, version: number, summary: boolean | undefined): {
        readonly kind: "version";
        readonly count?: undefined;
        readonly release?: undefined;
        readonly dispose?: undefined;
    } | {
        readonly kind: "summary";
        readonly count?: undefined;
        readonly release?: undefined;
        readonly dispose?: undefined;
    } | {
        readonly kind: "joined";
        readonly count: number;
        readonly release: () => number;
        readonly dispose: (join: () => void | Promise<void>) => Promise<void>;
    };
}
export declare function dshChildSettlement(closing: boolean, current: boolean, failed: boolean, owned: number, nextTurn: number, nextStep: number): "closed" | "retry" | "wait" | "ready";
export declare function dshChildCheckpointMatches(captured: number, current: number): boolean;
export declare function dshChildJoin(result: boolean, busy: boolean, failed: boolean, owned: number, unpublished: boolean, queued: boolean): number;
export declare function finishDshChildJoin(waits: number, observed: boolean, changed: boolean): number;
export declare function requireDshResultRewrite(width: number, target: string | undefined): void;
export declare function requireDshSystemRewrite(start: number, width: number, head: string | undefined, replacement: string): void;
export declare function requireDshParallelCap(cap: number): number;
export declare function isDshParallelClassification(value: unknown): boolean;
export declare function canStartDshTool(stopped: boolean, next: number, size: number, active: number, limit: number): boolean;
export declare function canJoinDshPool(parallel: boolean, first: boolean, eligible: boolean): boolean;
export declare class DshInboxClaims {
    private runtime?;
    begin(nextTurn: boolean): {
        takeStep: (length: number) => number;
        takeTurn: (length: number) => number;
        finish: (accepted: boolean) => void;
    };
}
export declare class DshSessionPublication {
    private runtime?;
    prepareBatch(first: number, count: number): {
        commit: (length: number) => void;
        release: () => void;
    };
    prepare(sequence: number): {
        commit: (length: number) => void;
        release: () => void;
    };
}
export declare function settleDshSessionCheckpoint(count: number, results: readonly PromiseSettledResult<unknown>[]): boolean;
export declare function dshInboxDiscardCount(keep: boolean, length: number): number;
export declare function dshPtcDriveAction(ready: boolean, pending: boolean, cancelled: boolean, commits: boolean, bodies: boolean): number;
export declare class DshPtcDrive {
    private current?;
    enter(): {
        kind: "join";
        promise: Promise<void>;
    } | {
        leave: () => void;
        promise: Promise<void>;
        resolve: (value: void | PromiseLike<void>) => void;
        reject: (reason?: any) => void;
        kind: "start";
    };
}
export declare class DshBatchDrain {
    private activity?;
    private lane?;
    hold(): () => void;
    finish(): void;
}
export declare function selectDshChildDelivery<T>(live: boolean, execution: T, cleanup: T | undefined): {
    parent: T | undefined;
    observer: T;
};
export declare class DshChildRelay {
    private revision;
    private relayed;
    capture(): bigint;
    invalidate(): void;
    publish(receipt: bigint): void;
    current(): boolean;
}
export declare function dshParentNotice(announced: boolean, caller: boolean, live: boolean, closing?: boolean, idle?: boolean): number;
export declare function dshClosingNotice(relayed: boolean, text: number): number;
export declare class DshChildEdges {
    private phase;
    advance(settle: boolean): boolean;
}
export declare function dshChildIdentity(namespace: string): string;
export declare function dshProviderOutcome(cancelled: boolean, rejected: boolean): number;
export declare function dshChildDiagnostic(completed: boolean, bytes: number): number;
export declare function dshCatalogChild(local: boolean, parentDelivery: boolean): boolean;
export declare class DshToolHistory {
    private runtime;
    private machine;
    header(sequence: number, series: boolean, redeclared: boolean): boolean;
    update(sequence: number, header: number | undefined, additions: number, matched: boolean): void;
    snapshot(active: number, available: number, matched: boolean): boolean;
}
export declare function dshDetachChildOutput<T>(output: readonly T[] | undefined, warn: (error: unknown) => void): readonly T[] | undefined;
export declare function dshReplaySpan(base: number, count: number, next: number): readonly [
    number,
    number
] | undefined;
export declare function dshInboxReplayEnd(length: number, start: number, removed: number): number | undefined;
export declare function dshInboxBoundary(phase: 0 | 1 | 2, accepted: boolean, terminal: boolean, initial: boolean, pending: number): "start" | "blocked" | "stop" | "empty" | "next" | "notify";
export declare function dshInboxLiveRange(length: number, start: number, remove: number): readonly [
    number,
    number
];
export declare function routeDshInbox(target: "next-turn" | "next-step", wake: boolean, aborted: boolean): {
    target: "next-turn" | "next-step";
    wake: boolean;
    afterAbort: boolean;
};
export declare function hasDshDeferredWake<T extends object>(pending: readonly T[], receipts: WeakSet<T>): boolean;
export declare function dshInboxDuplicate(messages: readonly {
    id: string;
}[]): {
    id: string;
} | undefined;
export declare function validateDshConfiguredIdentities(agents: readonly {
    id: string;
    sessionId?: string;
    resumeSessionId?: string;
}[]): void;
export declare function advanceDshProjection(live: boolean, exposed: boolean, selected: boolean): boolean;
export declare function captureDshProjection<T>(live: boolean, stored: T | undefined, advance: () => T): T | undefined;
export declare function stepDshChildOutput(previous: bigint, blocks: number, textUnits: number): readonly [
    bigint,
    bigint,
    bigint
];
export declare class DshSurface<S extends number> {
    readonly nodes: S[];
    private machine?;
    private sequence;
    append(seq: S): void;
    replace(start: number, end: number, seq: S): void;
}
export {};
