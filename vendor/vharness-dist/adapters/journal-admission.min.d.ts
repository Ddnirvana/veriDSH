export declare function dshSurfaceMarker(eligible: boolean, known: boolean, ignorable: boolean, op: unknown, sources: unknown): number;
export declare function dshJournalNumber(value: unknown, domain: 0 | 1 | 2): value is number;
export declare function dshJournalHeader(reason: unknown, marker: unknown, retired?: boolean): number;
export declare function dshPhysicalHeader(frames: number, extracted?: boolean): boolean;
export declare function dshDecodedHeader<T>(frames: number, header: IteratorResult<T>): T;
export declare function dshJournalFault(unsupported: boolean, strict: boolean, closing?: boolean): number;
