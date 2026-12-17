interface Runtime {
    command(op: number, words: number[], data: Uint8Array): {
        words: bigint[];
    };
}
export type PathDecision = "deny" | "requires-explicit-approval" | "allow";
export declare function selectWorkspace(runtime: Runtime, configured: boolean, session: boolean): "backend" | "configured" | "session";
export declare function checkPathPolicy(runtime: Runtime, lexical: string, resolved: string, roots: readonly string[], locks: readonly string[], write: boolean): PathDecision;
export {};
