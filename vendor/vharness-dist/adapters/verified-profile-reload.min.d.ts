import { Context } from "@deepseek-ai/cordis";
import type { PatchOptions } from "@deepseek-ai/cordis-plugin-include";
type Reload<T> = (patches: PatchOptions[]) => Promise<T>;
type ModuleTable = ReadonlyMap<string, {
    name: string;
    namespace: unknown;
}>;
export declare function publishProfile(ctx: Context, patches: readonly PatchOptions[], rows?: import("@deepseek-ai/cordis-plugin-loader").Entry[], scope?: bigint, base?: bigint): bigint;
export declare function restoreProfile(ctx: Context, restore: () => Promise<void>): Promise<void>;
export declare function withPackageModules(ctx: Context, modules: ModuleTable, restore: () => Promise<void>): Promise<void>;
export declare function publishedProfile(ctx: Context): {
    revision: bigint;
    patches: PatchOptions[];
} | undefined;
export declare function rejectedProfile(ctx: Context): {
    kind: "failed" | "restart-required";
    patches: PatchOptions[];
    diagnostic: string;
} | undefined;
export declare function retryRejectedProfile(ctx: Context): Promise<unknown>;
export declare function runProfileEdit<T>(ctx: Context, patches: PatchOptions[], apply: Reload<T>, restart?: (result: T) => string | undefined, packageRetry?: Reload<unknown>): Promise<T>;
export {};
