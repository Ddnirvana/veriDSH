import { type Context, type Fiber } from "@deepseek-ai/cordis";
import type { Entry } from "@deepseek-ai/cordis-plugin-loader";
export declare function profileHandoff(ctx: Context, rows: Entry[], owners: Set<Fiber>): {
    stop(): Promise<void>;
    restore(): Promise<void>;
};
