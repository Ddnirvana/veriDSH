import { type Activity } from "./run-lane.ts";
import { DshRuntime } from "./runtime.ts";
export declare class DshWatchLifecycle {
    private state;
    private advance;
    mayAttach(classified: boolean): boolean;
    ready(classified?: boolean): boolean;
    error(): number;
    observe(matches: boolean): boolean;
    claim(): boolean;
    settle(): void;
    close(inside: boolean): boolean;
    seal(): void;
}
export declare function requireDshProfileMutation(disposed: boolean, signal?: AbortSignal): void;
export declare function queueDshProfileMutation<T>(previous: Promise<unknown>, disposed: () => boolean, operation: () => Promise<T>, signal?: AbortSignal): {
    result: Promise<T>;
    tail: Promise<void | T>;
};
export declare class DshHmrLane {
    private lane?;
    private current?;
    private runtime?;
    protected machine(): DshRuntime;
    owns(inherited: Activity | undefined): boolean;
    open(): {
        lease: Activity;
        release: () => void;
    };
    run<T>(operation: (lease: Activity) => Promise<T>): Promise<T>;
}
export declare class DshIncludeApply extends DshHmrLane {
    source(cache: boolean, explicit: boolean): number;
    offer(): bigint;
    claim(revision: bigint): void;
    settle(revision: bigint, accepted: boolean): void;
    retire(): void;
}
