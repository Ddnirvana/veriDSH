export declare function dshConfiguredToolOrder(order: string[] | undefined, rest: string): string[] | undefined;
export declare function dshOrderToolDeclarations<T extends {
    name: string;
}>(tools: T[], order: string[] | undefined, known: ReadonlySet<string>, rest: string, byName: (a: T, b: T) => number): T[];
export declare function dshSectionRows<T>(sections: readonly T[], complete: number): {
    section: T;
    complete: boolean;
}[];
export declare function dshVerifySectionOrder<T extends {
    order: number;
    name: string;
}>(sections: T[]): T[];
export declare function dshStreamKeep<T extends {
    type: string;
}>(blocks: readonly T[], truncated: boolean): Uint8Array<ArrayBuffer>;
export declare function dshReplayMetadataAligned(blocks: number, records: number): boolean;
export declare function dshSurfaceEventPayload(event: {
    type: string;
}, content: unknown): number;
export declare function dshFileToolMask(read: boolean, write: boolean, edit: boolean, patch: boolean): number;
export declare function dshGuide(visible: boolean, preferEdit?: boolean): number;
