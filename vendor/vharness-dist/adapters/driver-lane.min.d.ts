import { JoinLane, type Activity } from "./run-lane.ts";
type CancelCause = {
    kind: "user";
} | {
    kind: "parent";
} | {
    kind: "disposed";
} | {
    kind: "hook";
    reason: string;
};
export declare class DshLifetime extends JoinLane {
    constructor();
}
export declare function beginDshDriver(session: object, owner?: object): Activity;
export declare function cancelDshDriver(owner: object, cause: CancelCause): void;
export declare function dshDriverCancellation(owner: object): CancelCause | undefined;
export declare function invokeDshSubscriber<T>(owner: object, callback: () => T): T;
export declare function deferDshSubscriberWake(owner: object): boolean;
export declare function latchDshIdleWake(owner: object, cause: 0 | 1 | 2 | 3): Activity | undefined;
export declare function clearDshIdleWake(owner: object): void;
export declare function currentDshDriver(owner: object): Activity | undefined;
export declare function claimDshIdleWake(activity: Activity, queued: boolean, disposed: boolean): boolean;
export declare function finishDshMaintenance(activity: Activity): void;
export declare function dshIdleBarrier(activity: Activity, write: () => Promise<void>, idle: () => void): () => Promise<void>;
export {};
