export declare function selectDshProfileOverride(rows: Uint8Array): number;
export declare function decideDshProfileEdit(present: boolean, removable: boolean, inherited: boolean, same: boolean): number;
export declare const profilePlan: {
    patch(target: number, insert: boolean, nameMatches: boolean): number;
    retain(present: boolean, unchanged: boolean, mounted: boolean, restart: boolean): boolean;
    publish(sameRoot: boolean, sameOptions: boolean, sameBindings: boolean): boolean;
    transfer(sourceOwns: boolean, targetVacant: boolean): boolean;
    fold(older: number, newer: number): number;
};
export declare function copyProfilePatches<T extends object>(patches: readonly T[]): T[];
export declare function fromLayer<T extends object>(patches: readonly T[], layer: number): T[];
export declare class PatchOwners<T> {
    private readonly entries;
    private readonly fields;
    private readonly values;
    private readonly machine;
    private intern;
    record(entry: string, field: string | null, owner: T): void;
    read(entry: string | null, field: string | null): T | undefined;
}
export declare class OverlayFields {
    private targets;
    private writes;
    private layer;
    next(patch: object): void;
    write(target: object, field: string, value: unknown): void;
    finish(): void;
}
