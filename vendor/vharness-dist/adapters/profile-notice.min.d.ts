export declare function publishDshAfterLock<T>(withLock: (operation: () => Promise<T>) => Promise<T>, operation: () => Promise<T>, publish: () => void): Promise<T>;
