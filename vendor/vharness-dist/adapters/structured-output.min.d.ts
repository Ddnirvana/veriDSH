type BlockingWork = readonly [
    owned: number,
    nextStep: number,
    nextTurn: number
];
export declare class DshStructuredOutput {
    private runtime;
    private readonly slots;
    private readonly transports;
    private nextTransport;
    private pending;
    stage(exec: {
        parent?: symbol;
    }, value: unknown, blockers: BlockingWork): boolean;
    settleTool(exec: object, succeeded: boolean): void;
    settleTransport(token: symbol, succeeded: boolean): void;
    private releaseUnretained;
    mayDispatch(): boolean;
    acceptsInput(): boolean;
    captured(): {
        value: unknown;
    } | undefined;
}
export {};
