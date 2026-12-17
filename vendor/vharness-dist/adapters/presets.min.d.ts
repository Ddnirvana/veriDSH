import { DshRuntime } from "./runtime.ts";
import type { Owner } from "./runtime.ts";
type PresetIdentity = string | symbol;
export interface Overlay {
    layer: number;
    key: unknown;
    operation?: "Retain" | "Clear" | "Patch";
    value?: unknown;
}
export declare class PresetTransactions {
    private machine;
    private bindings;
    constructor(machine: DshRuntime);
    private identity;
    begin(expected?: {
        id: PresetIdentity;
        revision: bigint;
    }): bigint;
    cancel(candidate: bigint): void;
    stage(candidate: bigint, patches: Iterable<Overlay>, owners: Iterable<Owner>): void;
    publish(candidate: bigint, id: PresetIdentity, scope?: bigint): bigint;
    value(revision: bigint, key: unknown): unknown;
    bind(scope: object, revision: bigint): void;
    binding(scope: object): {
        revision: bigint;
        preset: string;
    } | undefined;
}
export {};
