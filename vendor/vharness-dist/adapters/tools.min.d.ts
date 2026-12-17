import type { FiberEffects } from "./cordis.ts";
type Execution = {
    token: symbol;
    parent?: symbol | {
        readonly token: symbol;
    };
    agent?: {
        session?: {
            id?: string;
        };
    };
    signal: AbortSignal;
    callId: unknown;
    arguments: unknown;
    name: string;
};
type ValidationOwnership = "HarnessEnforced" | "RawHandlerOwned";
declare const toolAccess: {
    readonly registration: 0;
    readonly direct: 1;
    readonly nested: 2;
};
export declare function openDshStepTools(agent: object): {
    publish<T extends object>(toolSet: T): T;
    authorize(scope: unknown): boolean;
    close(): void;
};
export declare function requireDshStepTools<T extends object>(toolSet: T, agent: object): T;
export declare function dshJsonContainer(value: object, array: boolean): boolean;
export declare function dshToolRoute(name: string, access: keyof typeof toolAccess): bigint;
export declare function selectDshExecutor<T extends {
    executor: unknown;
}>(records: readonly (T | undefined)[]): T | undefined;
export declare class DshExecutorLease {
    private readonly runtime;
    publish(): void;
    retire(): void;
    admit(): (() => void) | undefined;
}
type ToolRestriction = {
    allow?: ReadonlySet<string>;
    deny?: ReadonlySet<string>;
};
export declare function projectDshToolRestrictions(names: readonly string[], restrictions: readonly ToolRestriction[]): Uint8Array<ArrayBuffer>;
export declare function projectDshToolAccess(mode: 4 | 5, facts: Uint8Array): Uint8Array<ArrayBuffer>;
export declare function sealDshToolInventory<T>(rows: readonly T[], name: (row: T) => string, duplicate?: (row: T) => Error): T[];
export declare function bindDshProgram(owner: object, definition: object): () => void;
export declare function controlFor(effects: FiberEffects<any>): ToolControl;
export declare class StaleChildResult extends Error {
    constructor();
}
export declare class ToolControl {
    private effects;
    private readonly gateList;
    private sessions;
    private calls;
    private resultIds;
    private nextResultId;
    private argumentsByCall;
    private issuedTokens;
    private runtime;
    private limits;
    configure(session: object, options: {
        maxToolCalls?: number | bigint;
        maxConcurrentCalls?: number | bigint;
    }): void;
    constructor(effects: FiberEffects<any>);
    private session;
    begin(exec: Execution, workerParent?: symbol, declaration?: object | null): void;
    private enter;
    cancelWorker(exec: {
        token: symbol;
    }): void;
    ask(exec: Execution): void;
    policy(exec: Execution, allowed: boolean): void;
    guard(exec: Execution, reason: unknown): void;
    approveArguments(exec: Execution, tool: object, definition: unknown, input: unknown, ownership: ValidationOwnership, checkHost: (input: unknown) => void): void;
    checkBody(exec: Execution, tool: object, definition: unknown, input: unknown, ownership: ValidationOwnership): void;
    prepareStorage(exec: Execution): Promise<void> | undefined;
    dispatch(exec: Execution): void;
    canonical(exec: {
        token: symbol;
    }, result: object, mark: boolean): boolean;
    resultEnvelope(block: boolean, isError: boolean, ownValue: boolean, ownContent: boolean, hasContent: boolean): bigint;
    cancellationRoute(stage: 0 | 1 | 2, aborted: boolean, started?: boolean, error?: boolean): bigint;
    checkOutput(schema: unknown, detached: unknown, hostViolations: () => string[]): string[];
    finish(exec: Execution, result: {
        content: readonly {
            type: string;
        }[];
    }): void;
}
export {};
