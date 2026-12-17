export declare function dshValidDelegationCap(cap: unknown): boolean;
export declare function dshEffectiveDelegationDepth(persisted: unknown, runtime: unknown): number | undefined;
export declare function dshChildDelegationDepth(parent: number, cap: unknown): {
    depth: number;
    allowed: boolean;
} | undefined;
