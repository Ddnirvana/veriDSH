import type { FileHandle } from "node:fs/promises";
import { type Activity } from "./run-lane.ts";
import { StoreLine } from "../shared/store-line-shared.ts";
export declare class DshStoreLine extends StoreLine {
    constructor();
}
export declare class DshInitialWriterOrder {
    private readonly line;
    private tail;
    prepare(work: () => Promise<void>): Promise<void>;
}
export declare function registerDshNativeWriter(owner: object, id: string, activity: Activity): void;
export declare function pinDshNativeWriter(session: {
    id: string;
}, owner: object): void;
export declare function resolveDshNativeWriter<T extends object>(session: object, candidate: T | null | undefined): T | undefined;
export declare function dshWriterActivity(session: object): Activity | undefined;
export declare function bindDshNativeWriter(session: object, owner: object, flush: () => Promise<void>): void;
export declare function releaseDshNativeWriter(owner: object, drained: boolean): void;
export declare function flushDshNativeSession(session: object): Promise<void>;
export declare function confirmDshChildCheckpoint(session: object): Promise<void>;
export declare class DshCompletionDrain {
    private readonly pending;
    private activity?;
    private closing?;
    run<T>(work: () => Promise<T>): Promise<T>;
    drain(): Promise<void>;
}
type OperationLog = {
    write(data: string | Uint8Array): Promise<unknown>;
    close(): Promise<void>;
};
export declare function withDshOperationLog<T>(open: () => Promise<FileHandle>, run: (log: OperationLog) => Promise<T>): Promise<T>;
export declare class DshStoreLanes {
    private readonly writers;
    private spare;
    reserve(id: string): Activity;
    attach(id: string, claim: Activity): void;
    checkpoint(id: string, work: () => Promise<void>): Promise<void>;
    release(id: string, claim: Activity, drained: boolean): void;
}
export declare class DshDirectorySyncs {
    private readonly lanes;
    private readonly batches;
    sync(parent: string, write: () => Promise<void>): Promise<void>;
    private drain;
}
export {};
