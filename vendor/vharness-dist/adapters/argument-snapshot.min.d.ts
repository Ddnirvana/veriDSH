type Projection = {
    command(op: number, args: (number | bigint)[], data: Uint8Array): {
        data: Uint8Array;
    };
};
export declare function checkJsonContainer(value: object, array: boolean, kernel: Projection, operation: number, trustLocalIdentity?: boolean): boolean;
export declare function argumentSnapshot(root: unknown, kernel: Projection, operation: number): string;
export {};
