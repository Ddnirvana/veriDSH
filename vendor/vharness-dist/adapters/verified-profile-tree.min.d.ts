import type { Entry, EntryOptions } from "@deepseek-ai/cordis-plugin-loader";
import type Include from "@deepseek-ai/cordis-plugin-include";
export declare function stageProfileTree(include: Include, data: EntryOptions[], required: readonly string[], retry: Entry[], checkNew: (rows: Entry[]) => Promise<void>): Promise<{
    rows: Entry[];
    inRetired: (row: Entry) => boolean;
    discard: () => Promise<void>;
    publish(revision: (scope: bigint) => void): Promise<void>;
}>;
