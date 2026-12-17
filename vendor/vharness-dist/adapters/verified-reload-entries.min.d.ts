import type { Entry, EntryOptions } from "./config/entry.ts";
export type PublishedModules = ReadonlyMap<string, {
    name: string;
    namespace: unknown;
}>;
export declare class RejectedEntries {
    restoring?: () => PublishedModules | undefined;
    private pending?;
    stage(rows: () => Iterable<Entry>, removed: ReadonlySet<string>): () => void;
    importEntry(entry: Entry, load: () => Promise<unknown>): Promise<unknown>;
    private rows;
    remember(rows: {
        entry: Entry;
        diagnostic: string;
        options?: EntryOptions;
    }[]): void;
    previous(entry: Entry, diagnostic: string): boolean;
    clear(): void;
    inventory(live: Iterable<Entry>): Generator<Entry, void, unknown>;
    inspect(live: Iterable<Entry>): Generator<Entry, void, any>;
    private view;
}
