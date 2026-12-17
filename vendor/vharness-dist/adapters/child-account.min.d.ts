type Word = number | bigint;
type Machine = {
    command(op: number, words?: Word[]): {
        words: bigint[];
    };
    intern(value: unknown): Word;
};
export type Slice = [
    bigint,
    bigint,
    bigint,
    bigint
];
export declare class ChildAccount {
    private terminal;
    private cancelled;
    private children;
    private nativeOpen;
    private readonly machine;
    private readonly token;
    private readonly parent?;
    private constructor();
    static root(machine: Machine, limit?: Slice): ChildAccount;
    remainingAt(dimension: 0 | 1 | 2 | 3): bigint;
    remaining(): Slice;
    carve(limit?: Slice): ChildAccount;
    spend(amount: Slice): void;
    live(): boolean;
    holdNative(): () => void;
    abort(): void;
    settle(summary: unknown): boolean;
    private collect;
}
export {};
