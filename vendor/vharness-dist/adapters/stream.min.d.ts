type Kind = "text" | "reasoning" | "tool-call";
export declare class DshStream {
    private runtime;
    private readonly publication;
    private notification?;
    private blocks;
    private indices;
    private terminal?;
    private conflict;
    private total;
    constructor(agent?: object);
    startPublication(): void;
    get publicationOpen(): boolean;
    claimPublicationEnd(): (() => void) | undefined;
    start(index: number, kind: string): void;
    private open;
    delta(index: number, kind: Kind, text: string): void;
    tool(index: number, id: string, name?: string): void;
    close(index: number, kind: string, body: string, id?: string, name?: string): void;
    text(index: number): string;
    usage(total: number): void;
    interruptedIndices(): number[];
    finish(reason: string): number;
}
export {};
