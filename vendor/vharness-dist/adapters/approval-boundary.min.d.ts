export declare function dshApprovalQuestion(state: {
    turnOpen: boolean;
} | undefined): boolean;
export declare function dshApprovalDispatch(aborted: boolean, never: boolean, same: boolean): number;
export declare function dshApprovalAnswer(value: unknown): "allowed-once" | "rejected" | "cancelled" | "unavailable";
export declare function dshDelegatedPermissions<T>(preset: string | undefined, sandbox: T | undefined, approval: boolean): {
    permissionPreset: "danger-full-access" | "auto" | undefined;
    sandboxMode: T | undefined;
    approvalPolicy: "never" | undefined;
};
export declare function dshDelegatedWrites(preset: string | undefined, sandbox: unknown, approval: unknown): number;
export declare function dshPolicyTarget<S>(read: () => {
    session: S;
} | undefined): {
    session?: S;
};
export declare function dshPresetPublication(auto: boolean, live: boolean, changed?: boolean): number;
