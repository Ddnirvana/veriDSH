export declare function publishChildSchedule<T>(activation: object, checkpoint: () => Promise<void>, deliver: () => T): Promise<T>;
