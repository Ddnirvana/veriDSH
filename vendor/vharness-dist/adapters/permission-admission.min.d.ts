export declare function dshEscalationArguments(mode: string | undefined, reason: string | undefined, optionalBlank: boolean): number;
export declare function planDshEscalation(current: string | undefined, target: string | undefined, approver: boolean, agent: boolean): number;
declare const approvalResults: readonly [
    "allowed-once",
    "rejected",
    "cancelled",
    "unavailable"
];
export declare function settleDshEscalation<T extends typeof approvalResults[number]>(outcome: T, signal?: AbortSignal): "allowed-once" | "rejected" | "cancelled" | "unavailable";
type Bundle = {
    readonly sandbox: string | undefined;
    readonly approval: string | undefined;
};
export declare function selectDshPermissionPreset(effective: Bundle, selected: string | null, bundle: Bundle | undefined, auto: boolean, rows: readonly (readonly [
    string,
    Bundle
])[]): string | null;
export declare function planDshInitialPermission(seeded: boolean, named: boolean, sandbox: boolean, approval: boolean, auto: boolean, active: boolean): number;
export declare function planDshPermissionChange(identity: boolean, mode: boolean, policy: boolean): number;
export {};
