type Commands = {
    command(operation: number, words: bigint[]): {
        words: bigint[];
    };
};
export declare class RegistrationDraft<T> {
    private readonly machine;
    private readonly operation;
    private readonly rows;
    private readonly keys;
    private settled;
    constructor(machine: Commands, operation: number, base: bigint, inventory?: boolean);
    stage(kind: bigint, name: PropertyKey, value: T): void;
    seal(live: bigint): {
        revision: bigint;
        records: T[];
    };
    discard(): void;
}
export declare function sealToolInventory<T>(machine: Commands, operation: number, rows: readonly T[], name: (row: T) => string, duplicate?: (row: T) => Error): T[];
export {};
