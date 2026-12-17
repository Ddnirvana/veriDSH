type Word = bigint | number;
type Endpoint = {
    command(op: number, words?: Word[]): {
        words: bigint[];
    };
};
export declare class ReplayWindow {
    private epoch;
    private rawCount;
    private open;
    private readonly pending;
    private readonly machine;
    constructor(machine: Endpoint, limits?: Word[]);
    begin(): void;
    append(kind: 0 | 1 | 2 | 3 | 4 | 5, payload: Word, argument?: Word): bigint;
    call(id: string, payload: Word): void;
    result(id: string, payload: Word): boolean;
    close(): void;
    quarantine(keepPaired: boolean): void;
    lastVisible(): bigint | undefined;
}
export {};
