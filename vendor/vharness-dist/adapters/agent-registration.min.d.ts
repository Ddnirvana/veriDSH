import { DshRuntime } from "./runtime.ts";
export type AgentLease = {
    id: string;
    index: number;
    generation: bigint;
};
export type DetachIntent = "keep" | "drop" | "notify";
export declare class DshAgentRegistrations {
    private machine?;
    private readonly names;
    private readonly free;
    private next;
    constructor(machine?: DshRuntime | undefined);
    enter(id: string, attached: string): AgentLease;
    announce(lease: AgentLease): void;
    claimAnnouncement(lease: AgentLease): boolean;
    detach(lease: AgentLease): DetachIntent;
    finish(lease: AgentLease): DetachIntent;
    private step;
}
export declare class DshConfiguredStartups {
    private readonly registrations;
    private readonly pending;
    private serial;
    private retired;
    run(active: () => boolean, execute: () => Promise<unknown>, failure: (error: unknown) => void): Promise<void>;
    retire(): void;
}
