export declare function dshGitBuildKey(output: string): string | undefined;
export declare function dshPlainApprovalNode(alias: boolean, anchored: boolean): boolean;
export declare function dshPendingBuildKey(key: string, undecided: boolean): boolean;
export declare function dshRecordBuildKey(key: string, credentials: boolean, known: boolean): boolean;
export declare function dshApproveBuildKeys(names: readonly string[], pending: readonly string[]): boolean;
