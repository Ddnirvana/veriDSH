import type { Context } from "../context.ts";
import type { Fiber } from "../fiber.ts";
import type { Impl, Property } from "../reflect.ts";
import { DshRuntime } from "./runtime.ts";
type Owner = Fiber["_disposables"];
interface FactoryContext {
    current(): Context | undefined;
    run<T>(ctx: Context, work: () => T): T;
}
export declare function stagedFactory<T>(ctx: Context, work: () => T): T;
export declare function stagedRoot(ctx: Context, prop: string): Context | undefined;
export declare function ownAccessor<T extends Property>(ctx: Context, definition: T): T;
export declare function pendingScope(ctx: Context): ProfileScope | undefined;
export declare function occupiedServiceError(name: string, owner: Context): Error;
export declare function dshDuplicateProvision(error: unknown, failed: Context | undefined, name: string, required: readonly string[]): boolean;
export declare function profileVisible(caller: Context, owner: Context): boolean;
export declare function registerRealm(ctx: Context, name: string, label: symbol): void;
export declare function visibleRealm(caller: Context, owner: Context, name: string, requested: symbol, provided: symbol): boolean;
export declare class ProfileScope {
    static factories?: FactoryContext;
    readonly id: bigint;
    readonly machine: DshRuntime;
    readonly services: Record<symbol, Impl>;
    readonly properties: Record<string, Property>;
    published: boolean;
    private readonly originalServices;
    private readonly originalProperties;
    private registration;
    readonly replacing: Set<Owner>;
    constructor(parent: Context, fibers: Set<Fiber>);
    attach(parent: Context): Context;
    discard(): void;
    capture(fibers: Iterable<Fiber>): void;
    seal(parent: Context): void;
    publish(parent: Context, publishRevision: (scope: bigint) => void): void;
}
export {};
