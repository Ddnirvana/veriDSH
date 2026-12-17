type Runtime = {
    command(op: number, words: (number | bigint)[]): {
        words: bigint[];
    };
};
export declare class StoreLine {
    private readonly create;
    private machine?;
    private active?;
    constructor(create: () => Runtime);
    private command;
    enqueue<T>(tail: Promise<void>, job: () => Promise<T>, closing?: boolean): Promise<T>;
    run<T>(job: () => T): T;
    runAsync<T>(job: () => Promise<T>): Promise<T>;
    persist(sequence: number): void;
    publish(sequence: number): void;
    fault(): void;
    observe(sequence: number): void;
    confirmBase(sequence: number): void;
    requireRecovery(): void;
    seal(): void;
    checkOpen(): void;
    close(tail: Promise<void>, effect: () => Promise<void>): Promise<void>;
}
export {};
