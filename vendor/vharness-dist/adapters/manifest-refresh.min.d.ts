export declare class DshManifestRefresh {
    private runtime;
    private current;
    get revision(): bigint;
    refresh(): void;
    uses(revision: bigint): boolean;
    close(): void;
    selectReader(inside: boolean): boolean;
    canPublish(revision: bigint): boolean;
}
export declare function dshManifestResolutionCaches(esm: boolean): number;
export declare function dshQualifyModuleRequest(builtin: boolean): boolean;
export declare function dshManifestNotice(configured: boolean, manifest: boolean, host: boolean, loaded: boolean): number;
export declare function dshRetireDroppedModule(dropped: boolean, kept: boolean, host: boolean): boolean;
export declare function acceptsDshProfileMapping(installation: boolean, present: boolean, scope: boolean, directory: boolean, declarer: boolean, version: boolean): boolean;
export declare function acceptsDshProfileLocalName(existingLocal: boolean, mapped: boolean): boolean;
export declare function selectDshProfilePrefix(matches: boolean, prior: number, candidate: number): boolean;
export declare function relocateDshProfileImport(previous: boolean, ownImporter: boolean, exists: boolean): boolean;
export declare function dshPackageSucceeded(exitCode: number, timedOut?: boolean, cancelled?: boolean): boolean;
export declare function dshBundleAdmission(declared: boolean, incompatible?: boolean, exempted?: boolean): number;
export declare function dshKeepBundle(managed: boolean, installedBundle: boolean): boolean;
export declare function dshAddBundle(bundle: boolean, disabled: boolean, selected: boolean): boolean;
export declare function dshCheckInstalledPackage(failed: boolean, unchanged: boolean): number;
export declare function dshPackageReplacement(existing: boolean, hmr: boolean): number;
export declare function dshRefreshPackageResolution(displacedRunning: boolean, resolver: boolean): boolean;
export declare function dshRemovePackage(required: boolean, enabled: boolean): number;
export declare function dshRejectProfileCandidate(required: boolean, pending: boolean, active: boolean, known: boolean, duplicate: boolean): boolean;
