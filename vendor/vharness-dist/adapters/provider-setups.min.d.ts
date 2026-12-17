export declare class ProviderSetups {
    private readonly registered;
    private spare;
    register(name: string): () => void;
    pin(name: string): () => void;
}
