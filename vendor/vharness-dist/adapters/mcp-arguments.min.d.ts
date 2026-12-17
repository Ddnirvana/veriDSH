export declare function mcpObjectExecutor<T extends object>(execute: T): T;
export declare function dispatchArguments<T>(execute: object, input: T): T | Record<string, never>;
type Ownership = "HarnessEnforced" | "RawHandlerOwned";
type Definition = {
    execute: object;
    readonly validationOwnership?: Ownership;
};
export declare function typedTool<T extends Definition>(definition: T): T;
export declare function registerOwnership(definition: Definition): void;
export declare function ownershipFor(definition: Definition): Ownership;
export {};
