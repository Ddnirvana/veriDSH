import { fsyncSync } from "node:fs";
export declare function encodeJournalFrame(payload: unknown): string;
export declare function decodeJournalFrame(line: string): unknown;
type Machine = {
    command(op: number, words?: bigint[]): {
        words: bigint[];
    };
};
type Amount = [
    bigint,
    bigint,
    bigint,
    bigint,
    bigint
];
export declare function syncDirectory(dir: string): void;
export declare function publish(dir: string, name: string, value: string, syncData?: typeof fsyncSync): void;
export declare class JournalFile {
    private writer;
    private count;
    private receipts;
    private epoch;
    private open;
    private failed;
    private pendingLimits;
    private activeSegment;
    private readonly dir;
    private readonly headerName;
    private readonly recordPrefix;
    private readonly machine;
    private readonly appendEpoch;
    private readonly reuseWriterSegment;
    constructor(path: string, machine: Machine, session?: Amount, run?: Amount, options?: {
        groupInitialLimits?: boolean;
        appendEpoch?: boolean;
        reuseWriterSegment?: boolean;
        colocateNewJournal?: boolean;
    });
    private name;
    private replayEntry;
    private apply;
    private record;
    begin(): void;
    reserve(amount: Amount): bigint;
    beginReserve(amount: Amount): bigint;
    settle(index: bigint, actual?: Amount, close?: boolean): void;
    end(): void;
    quarantine(): void;
    private inspect;
    remaining(d: number): bigint;
}
export declare class DurableEffects {
    private active;
    private readonly journal;
    constructor(journal: JournalFile);
    private reserve;
    remaining(d: number): bigint;
    model(maxTokens: bigint, maxCost: bigint): bigint;
    tool(): bigint;
    settle(receipt: bigint, actual: Amount): void;
}
export {};
