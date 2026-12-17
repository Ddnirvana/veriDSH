import { ChildAccount, type Slice } from "./child-account.ts";
export declare class DshResidencyPool {
    private runtime;
    reserve(capacity: number): (() => void) | undefined;
}
export declare function dshOwnCatalogEvent(sequence: number, inherited: number, catalog: boolean): boolean;
export declare function dshCatalogRecord(input: unknown): boolean;
type Agent = {
    id?: string;
    session?: {
        id?: string;
    };
};
export declare class DshMaterializations {
    private readonly manager;
    private readonly scopes;
    private readonly disposals;
    private scope;
    hold(lineage: readonly object[]): () => void;
    close(): () => void;
    closeScope(agent: object): () => void;
    dispose(activation: {
        closing: Promise<void> | undefined;
    }, release: () => Promise<void>): Promise<void>;
}
export declare function configureAgentBudget(session: object, cap: Slice, perModelCost: bigint): void;
export declare function sessionBudget(session: object): Slice | undefined;
export declare function costReservation(account: ChildAccount): bigint;
export declare function dshAccount(owner: object, agent?: Agent, limit?: Slice): ChildAccount;
type Activation = {
    childId: string;
};
export declare function cancelChildEpochs(parent: object): void;
export declare function materializeChild<T extends Activation>(owner: object, parent: Agent, signal: AbortSignal, id: string, start: (check: (actual?: string) => void) => Promise<T>): Promise<T>;
export declare function finishChild(activation: Activation, summary: unknown): boolean;
export declare function requireLiveChild(activation: Activation): void;
export {};
