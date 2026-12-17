import { Context, type Fiber } from "@deepseek-ai/cordis";
export type ReloadFailurePolicy = "LeaveStoppedRecordFailed" | "RestoreLastAccepted";
export interface PackageReloadGap {
    phase: "replacing" | "recovering" | "recovery-failed";
    entries: string[];
}
export declare class PackageReplacement {
    private ctx;
    readonly policy: ReloadFailurePolicy;
    private rows;
    private phase;
    private restoreCache;
    private readonly slot;
    constructor(ctx: Context, fibers: ReadonlySet<Fiber>, evict: () => () => void, policy: ReloadFailurePolicy);
    get gap(): PackageReloadGap;
    private get machine();
    private observe;
    withdrawn(): void;
    accept(): void;
    reject(): Promise<void>;
    retry(): Promise<void>;
    private restore;
}
