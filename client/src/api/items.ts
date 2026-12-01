import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export type Item = {
    id: number;
    label: string;
    isDone: boolean;
    createdAt: number;
    finishedAt?: number;
};

const request = async <T>(path: string, init?: RequestInit): Promise<T> => {
    const response = await fetch(`/api${path}`, init);
    if (!response.ok) {
        throw new Error(`Request to ${path} failed with status ${response.status}`);
    }
    return response.json() as Promise<T>;
};

const withJsonBody = (method: string, body: unknown): RequestInit => ({
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
});

export const getItems = () => request<Item[]>("/items");

export const itemsQueryKey = ["items"] as const;

export const useItems = () => useQuery({ queryKey: itemsQueryKey, queryFn: getItems });

/** Prefix of all item mutation keys, used to look up their state (e.g. the latest error). */
export const itemMutationsKey = ["items"] as const;

/** All item writes share one scope, so they run one after another in the order the user made them. */
const itemMutationsScope = { id: "items" };

// `createdAt` is set by the server.
export const createItem = (label: string) => request<Item>("/items", withJsonBody("POST", { label, isDone: false }));

/**
 * Adds an item optimistically: it appears in the list right away and is removed again if saving fails.
 * The list is refetched afterwards, replacing the temporary item with the saved one.
 */
export const useCreateItem = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationKey: [...itemMutationsKey, "create"],
        scope: itemMutationsScope,
        mutationFn: createItem,
        onMutate: async (label) => {
            // Prevent an in-flight refetch from overwriting the optimistic update.
            await queryClient.cancelQueries({ queryKey: itemsQueryKey });
            // A temporary negative id marks the item as unsaved until the refetch brings the real one.
            const temporaryItem: Item = { id: -Date.now(), label, isDone: false, createdAt: Date.now() };
            queryClient.setQueryData<Item[]>(itemsQueryKey, (items) => [...(items ?? []), temporaryItem]);
            return { temporaryId: temporaryItem.id };
        },
        onError: (_error, _label, context) => {
            queryClient.setQueryData<Item[]>(itemsQueryKey, (items) =>
                items?.filter((item) => item.id !== context?.temporaryId)
            );
        },
        onSettled: () => queryClient.invalidateQueries({ queryKey: itemsQueryKey }),
    });
};
