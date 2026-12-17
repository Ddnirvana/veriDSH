import type { FiberEffects } from "./cordis.ts";
import type { DshRuntime } from "./runtime.ts";
type Fn = (...args: any[]) => any;
type Hook = {
    callback: Fn;
    verifiedId?: bigint;
    verifiedCallback?: bigint;
};
export declare function plansEvent(name: unknown): boolean;
export declare class DispatchPlan {
    private runtime;
    private readonly id;
    private running;
    private returned;
    private closed;
    private readonly callbacks;
    constructor(runtime: DshRuntime, mode: number, event: string, hooks: Hook[]);
    private next;
    private leave;
    private closeIfJoined;
    waterfall(receiver: unknown, args: unknown[], inner: Fn): unknown;
    serial(receiver: unknown, args: unknown[], bailed: (value: unknown) => boolean): Promise<any>;
    parallel(receiver: unknown, args: unknown[]): Promise<void>;
}
export declare function planFor(effects: FiberEffects<any>, mode: number, name: string, hooks: Hook[]): DispatchPlan;
export {};
