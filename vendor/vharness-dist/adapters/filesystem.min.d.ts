import type { DshRuntime } from "./runtime.ts";
type ResolveOptions = {
    cwd?: string;
    signal?: AbortSignal;
};
export declare function resolveDshWorkspace<A>(runtime: DshRuntime, agent: A | undefined, signal: AbortSignal, ensure: (agent: A, signal: AbortSignal) => Promise<string>): Promise<{
    cwd?: string;
    signal: AbortSignal;
}>;
interface Backend<T> {
    resolve(path: string, options?: ResolveOptions): Promise<T>;
    processPath(target: T): string;
}
type FileMutation = "write" | "edit" | "apply_patch";
type FileRequest = Readonly<{
    operation: FileMutation;
    callId: string;
    lexical: string;
    target: string;
}>;
interface MutationPolicy {
    protectedNames?: readonly string[];
    approve?: (request: FileRequest, signal: AbortSignal) => Promise<boolean>;
}
export declare class DshPathRefusal extends Error {
}
export declare function configureDshFileRoots(fs: object, roots: readonly string[]): void;
export declare function configureDshFileMutations(fs: object, policy: MutationPolicy): void;
export declare function resolveReadTarget<T>(runtime: DshRuntime, fs: Backend<T>, name: string, options: ResolveOptions, toolRoots?: readonly string[]): Promise<T>;
export declare function resolveMutationTarget<T>(runtime: DshRuntime, fs: Backend<T>, name: string, options: ResolveOptions, operation: FileMutation, callId: string, interactive?: MutationPolicy["approve"]): Promise<T>;
export {};
