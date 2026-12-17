import { renderVerifiedPatch } from "./verified-edit.ts";
export declare function verifiedDiffHunks(before: string, after: string, plan: Parameters<typeof renderVerifiedPatch>[4]): {
    lines: string[];
}[];
export declare function verifiedFileEdit(before: string, search: string, replacement: string, all: boolean): import("./verified-edit.ts").EditResult;
