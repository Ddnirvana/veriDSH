export declare function beginDshStepPressure(agent: object, turn: number, step: number): boolean;
export declare function beginDshOverflowRecovery(compactor: object, agent: object, limit: number, before: number): ((after: number, cancelled: boolean) => boolean) | undefined;
export declare function resetDshOverflowRecovery(compactor: object, agent: object): void;
export declare function dshInputBudget(window: number, reserved: number): number;
export declare function dshSummaryReady(finish: string, summary: readonly {
    type: string;
    text?: string;
}[]): boolean;
export declare function dshCheckpointReduces(framed: number, shadowed: number): boolean;
export declare const dshSummaryTransaction: {
    cap(own: number | undefined, inherited: number | undefined, headroom: number | undefined): number;
    positions(start: number, end: number, length: number): number;
    pairing(before: boolean, after: boolean): number;
    locked(start: number | undefined, marker: number | undefined): boolean;
    owner(manual: boolean, open: boolean): number;
    stability(whole: boolean, identities: boolean, prices: boolean): number;
    rejection(cancelled: boolean, recovered?: boolean): number;
};
