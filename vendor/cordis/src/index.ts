/** Core context type and root context implementation. */
export * from './context.ts'
/** Event bus, dispatch modes, and event augmentation types. */
export * from './events.ts'
/** Plugin fiber lifecycle, effects, and config validation helpers. */
export * from './fiber.ts'
/** Logger facade, logger service, message, exporter, and formatting types. */
export * from './logger.ts'
/** Plugin registry, dependency injection, and plugin entrypoint types. */
export * from './registry.ts'
/** Base service class and service lifecycle symbols. */
export * from './service.ts'
/** Shared internal helpers used by context, services, and plugin fibers. */
export * from './utils.ts'
/** Readonly references returned by volatile config schemas. */
export type { Volatile, VolatileSnapshot } from '@deepseek-ai/cosmokit'

export { DshExecutorLease, dshJsonContainer, dshToolRoute, openDshStepTools, projectDshToolAccess, projectDshToolRestrictions, requireDshStepTools, sealDshToolInventory, selectDshExecutor, StaleChildResult } from "./verified/tools.ts"
export { dshValueEnvelope, dshOutputRoute, DshOutputRoute, dshApplyFinalContent, dshMaterialization, dshContentRetention } from "./verified/value-envelope.ts"
export { dshConfiguredToolOrder, dshOrderToolDeclarations, dshSectionRows, dshFileToolMask, dshGuide, dshVerifySectionOrder, dshStreamKeep, dshReplayMetadataAligned, dshSurfaceEventPayload } from "./verified/prompt-layout.ts"
export { dshSurfaceAdvance, dshReplacementReceipt, dshSameSurfaceMetadata, dshEventFreezeField, dshFreezeSurfaceValue } from "./verified/surface-replay.ts"
export { dshSurfaceMarker, dshJournalNumber, dshJournalHeader, dshPhysicalHeader, dshDecodedHeader, dshJournalFault } from "./verified/journal-admission.ts"
export { dshApprovalQuestion, dshApprovalDispatch, dshApprovalAnswer, dshDelegatedPermissions, dshDelegatedWrites, dshPolicyTarget, dshPresetPublication } from "./verified/approval-boundary.ts"
export { DshStructuredOutput } from "./verified/structured-output.ts"
export { publishDshAfterLock } from "./verified/profile-notice.ts"
export { DshHmrLane, DshIncludeApply, DshWatchLifecycle, queueDshProfileMutation, requireDshProfileMutation } from "./verified/hmr-lane.ts"
export { DshAgentRegistrations, DshConfiguredStartups, type AgentLease, type DetachIntent } from "./verified/agent-registration.ts"
export { applyVerifiedEdit } from "./verified/verified-edit.ts"
export { verifiedDiffHunks } from "./verified/diff-hunks.ts"
export { DshPathRefusal, resolveReadTarget, resolveMutationTarget, resolveDshWorkspace, configureDshFileRoots, configureDshFileMutations } from "./verified/filesystem.ts"
export { DshStream } from "./verified/stream.ts"
export { beginDshOverflowRecovery, beginDshStepPressure, dshCheckpointReduces, dshInputBudget, dshSummaryReady, dshSummaryTransaction, resetDshOverflowRecovery } from "./verified/compaction.ts"
export { beginDshDriver, cancelDshDriver, claimDshIdleWake, clearDshIdleWake, currentDshDriver, deferDshSubscriberWake, DshLifetime, dshDriverCancellation, dshIdleBarrier, finishDshMaintenance, invokeDshSubscriber, latchDshIdleWake } from "./verified/driver-lane.ts"
export { DshCompletionDrain, DshDirectorySyncs, DshInitialWriterOrder, DshStoreLine, DshStoreLanes, bindDshNativeWriter, registerDshNativeWriter, pinDshNativeWriter, releaseDshNativeWriter, resolveDshNativeWriter, flushDshNativeSession, confirmDshChildCheckpoint, withDshOperationLog } from "./verified/store-lanes.ts"
export { attachDshPtcOwner, DshPolicyReceipts, DshPtcAdmissions, DshPtcExecution, isDshPtcCallerCancellation, planDshPtcDeadline, resolveDshPtcDeadline, RetainedWorkerLane } from "./verified/worker-lane.ts"
export { dshPtcFitsBytes, dshPtcStartsFrame, dshPtcCleanup, dshPtcBindingCapacity, dshPtcRetains, dshPtcTerminalShape, dshPtcOutputRemainder, dshPtcChannelOutcome, dshPtcLogCapacity, dshPtcCleanupOutcome } from "./verified/worker-lane.ts"
export { ProviderSetups } from "./verified/provider-setups.ts"
export { publishChildSchedule } from "./verified/child-scheduling.ts"
export type { Activity } from "./verified/run-lane.ts"
export { verifyInterruptedTail, verifyRepairResults } from "./verified/recovery.ts"
export { dshRepairSettles, dshRepairTail, dshForkCount, dshForkMetadata, dshSeedPlan } from "./verified/surface.ts"
export { checkDshRequestRoute, planDshRequestProjection, planDshRequestHeader } from "./verified/surface.ts"
export { planDshSystemNodes, trackDshContext, planDshContext } from "./verified/surface.ts"
export { planDshRuntimeMessages, projectDshPromptContexts, selectDshCompleteSection } from "./verified/surface.ts"
export { dshCanCloseFailedTurn, dshContinueTurn, dshNextRecordedTurn, dshReplaceTurnOutcome } from "./verified/surface.ts"
export { canJoinDshPool, canStartDshTool, DshBatchDrain } from "./verified/surface.ts"
export { DshPtcDrive, dshPtcDriveAction } from "./verified/surface.ts"
export { DshInboxClaims, dshInboxDiscardCount, hasDshDeferredWake } from "./verified/surface.ts"
export { DshSessionPublication, settleDshSessionCheckpoint } from "./verified/surface.ts"
export { publishDshObservers } from "./verified/surface.ts"
export { dshAccountsForWork, dshClearsWorkFailure, dshFinalChildStop } from "./verified/surface.ts"
export { dshProjectionLive, dshProjectionMin, publishDshProjectionView } from "./verified/surface.ts"
export { DshMaterializations, DshResidencyPool, dshOwnCatalogEvent, dshCatalogRecord, materializeChild, finishChild, requireLiveChild, cancelChildEpochs, configureAgentBudget as configureDshAgentBudget } from "./verified/child-runs.ts"
export { bindDurableSession, durableModel, prepareDurableEffects } from "./verified/durable-effects.ts"
export { ProfileScope } from "./verified/profile-scope.ts"
export { DshProjectionOwners, DshSurface, dshReplaySpan, dshProjectionSeed, dshProjectionHydrate, dshProjectionNotice, dshProjectionCache, dshProjectionRead, dshInboxBoundary, dshInboxLiveRange, dshInboxReplayEnd, dshInboxDuplicate, routeDshInbox, advanceDshProjection, captureDshProjection, stepDshChildOutput, selectDshChildDelivery, requireDshParallelCap, isDshParallelClassification } from "./verified/surface.ts"
export { validateDshConfiguredIdentities, requireDshResultRewrite, requireDshSystemRewrite } from "./verified/surface.ts"
export { dshChildSettlement, dshChildCheckpointMatches, dshChildJoin, finishDshChildJoin } from "./verified/surface.ts"
export { dshChildAdmission, dshChildFollowup, dshChildImagePlan, dshChildRouteMatches, dshChildSetupCurrent, dshDescriptorAdmission, dshMergeChildRoute } from "./verified/surface.ts"
export { DshChildEdges, DshChildRelay, dshClosingNotice, dshDetachChildOutput, dshParentNotice } from "./verified/surface.ts"
export { dshChildIdentity, dshChildDiagnostic, dshProviderOutcome, dshCatalogChild } from "./verified/surface.ts"
export { DshToolHistory } from "./verified/surface.ts"
export { dshReleaseScopeEntry } from "./verified/surface.ts"
export { dshInactiveEntry, dshRequiredStartup } from "./verified/surface.ts"
export { dshFiberPublication, dshLoaderFiber, dshLoaderSettled, startDshObservers } from "./verified/surface.ts"
export { dshPermissionReady, dshRetryLoaderEntry, dshSaveFiberConfig } from "./verified/surface.ts"
export { dshEscalationArguments, planDshEscalation, settleDshEscalation, planDshInitialPermission, planDshPermissionChange, selectDshPermissionPreset } from "./verified/permission-admission.ts"
// Expose compiled helpers so portable installations never load TS from node_modules.
export * from './verified/manifest-refresh.ts'
export { dshDuplicateProvision } from "./verified/profile-scope.ts"
export { dshGitBuildKey, dshPlainApprovalNode, dshPendingBuildKey, dshRecordBuildKey, dshApproveBuildKeys } from "./verified/build-approval.ts"
export { DshStartupBarrier } from "./verified/surface.ts"
export { DshCatalogReader } from "./verified/surface.ts"
export { dshValidDelegationCap, dshEffectiveDelegationDepth, dshChildDelegationDepth } from "./verified/delegation-depth.ts"
export { fromLayer, copyProfilePatches, OverlayFields, PatchOwners, profilePlan, selectDshProfileOverride, decideDshProfileEdit } from "./verified/overlays.ts"
import { symbols } from './utils.ts'
export { bindDshProgram } from './verified/tools.ts'
export { verifiedFileEdit } from './verified/diff-hunks.ts'
export function configureDshToolBudget(ctx:import("./context.ts").Context, session:object, limits:{maxToolCalls?:number|bigint; maxConcurrentCalls?:number|bigint}) {
  ctx[symbols.root].fiber._disposables.toolControl().configure(session,limits)
}

// The CLI verifies the same bytes that Cordis instantiates in the browser.
export { kernelBytes, kernelReceipt } from './verified/wasm.ts'
