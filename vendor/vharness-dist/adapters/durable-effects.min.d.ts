import { DshRuntime } from "./runtime.ts";
import type { Activity } from "./run-lane.ts";
type Amount = [
    bigint,
    bigint,
    bigint,
    bigint,
    bigint
];
type Effects = {
    model(tokens: bigint, cost: bigint): bigint;
    tool(): bigint;
    settle(receipt: bigint, actual: Amount): void;
    remaining(dimension: number): bigint;
};
type Site = {
    open: (runtime: DshRuntime, caps: Amount | undefined) => Effects;
    prepare?: () => Promise<void>;
    pending?: Promise<void>;
    ready?: boolean;
    effects?: Effects;
};
export declare function bindDurableSession(activity: Activity, open: Site["open"], prepare?: Site["prepare"]): void;
export declare function prepareDurableEffects(session?: object): Promise<void> | undefined;
export declare function durableEffects(session?: object): Effects | undefined;
export declare function durableModel(owner: object, session: {
    id: string;
}): (usage: {
    inputTokens: number;
    outputTokens: number;
    totalTokens?: number;
} | undefined) => void;
export {};
