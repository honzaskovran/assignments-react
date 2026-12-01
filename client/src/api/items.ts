import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback } from "react";

export type Item = {
    id: number;
    label: string;
    isDone: boolean;
    createdAt: number;
    /** Set when the item is marked done; `null` once it is marked as todo again. */
    finishedAt?: number | null;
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

/** Todo items first, then by creation date, newest first. */
const compareItems = (a: Item, b: Item) => Number(a.isDone) - Number(b.isDone) || b.createdAt - a.createdAt;

const sortItems = (items: Item[]) => items.toSorted(compareItems);

/**
 * Loads the items, sorted for display. The cache keeps the server order; sorting happens in `select`,
 * so optimistic updates work on the raw list and the sort reruns only when the data changes.
 */
export const useItems = () => useQuery({ queryKey: itemsQueryKey, queryFn: getItems, select: sortItems });

const countItems = (items: Item[]) => {
    const doneItems = items.filter((item) => item.isDone).length;
    return { todoItems: items.length - doneItems, doneItems };
};

/**
 * Numbers of todo and done items, from the same cached query as `useItems`.
 * `hiddenItemId` leaves out an item that is hidden from the list, e.g. one waiting to be deleted.
 */
export const useItemCounts = (hiddenItemId?: number) =>
    useQuery({
        queryKey: itemsQueryKey,
        queryFn: getItems,
        select: useCallback(
            (items: Item[]) => countItems(items.filter((item) => item.id !== hiddenItemId)),
            [hiddenItemId]
        ),
    });

/** Prefix of all item mutation keys, used to look up their state (e.g. the latest error). */
export const itemMutationsKey = ["items"] as const;

/** All item writes share one scope, so they run one after another in the order the user made them. */
const itemMutationsScope = { id: "items" };

/** Items added optimistically have a temporary negative id until the server assigns the real one. */
export const isUnsavedItem = (item: Item) => item.id < 0;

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

// Custom server endpoint (S1), sets `isDone` and `finishedAt`.
export const markItemDone = (id: number) => request<Item>(`/items/${id}/done`, { method: "POST" });

export const markItemTodo = (id: number) =>
    request<Item>(`/items/${id}`, withJsonBody("PATCH", { isDone: false, finishedAt: null }));

const setItemDone = (items: Item[] | undefined, id: number, isDone: boolean) =>
    items?.map((item) => (item.id === id ? { ...item, isDone } : item));

/**
 * Toggles an item optimistically: the list updates right away, and on failure only that item is rolled
 * back, so toggles of other items are kept. The list is refetched afterwards to pick up `finishedAt`.
 */
export const useToggleItemDone = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationKey: [...itemMutationsKey, "toggleDone"],
        scope: itemMutationsScope,
        // The whole item is passed (not just its id), so a failure can name it.
        mutationFn: ({ item, isDone }: { item: Item; isDone: boolean }) =>
            isDone ? markItemDone(item.id) : markItemTodo(item.id),
        onMutate: async ({ item, isDone }) => {
            await queryClient.cancelQueries({ queryKey: itemsQueryKey });
            queryClient.setQueryData<Item[]>(itemsQueryKey, (items) => setItemDone(items, item.id, isDone));
        },
        onError: (_error, { item, isDone }) => {
            queryClient.setQueryData<Item[]>(itemsQueryKey, (items) => setItemDone(items, item.id, !isDone));
        },
        onSettled: () => queryClient.invalidateQueries({ queryKey: itemsQueryKey }),
    });
};

export const updateItemLabel = (id: number, label: string) =>
    request<Item>(`/items/${id}`, withJsonBody("PATCH", { label }));

const setItemLabel = (items: Item[] | undefined, id: number, label: string) =>
    items?.map((item) => (item.id === id ? { ...item, label } : item));

/** Renames an item optimistically; on failure only that item gets its previous label back. */
export const useEditItemLabel = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationKey: [...itemMutationsKey, "editLabel"],
        scope: itemMutationsScope,
        // The whole item is passed, so a failure can restore and name its previous label.
        mutationFn: ({ item, label }: { item: Item; label: string }) => updateItemLabel(item.id, label),
        onMutate: async ({ item, label }) => {
            await queryClient.cancelQueries({ queryKey: itemsQueryKey });
            queryClient.setQueryData<Item[]>(itemsQueryKey, (items) => setItemLabel(items, item.id, label));
        },
        onError: (_error, { item }) => {
            queryClient.setQueryData<Item[]>(itemsQueryKey, (items) => setItemLabel(items, item.id, item.label));
        },
        onSettled: () => queryClient.invalidateQueries({ queryKey: itemsQueryKey }),
    });
};

export const deleteItem = (id: number) => request<unknown>(`/items/${id}`, { method: "DELETE" });

/** Deletes an item optimistically; on failure it is put back at its original position. */
export const useDeleteItem = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationKey: [...itemMutationsKey, "delete"],
        scope: itemMutationsScope,
        // The whole item is passed, so a failure can restore and name it.
        mutationFn: (item: Item) => deleteItem(item.id),
        onMutate: async (item) => {
            await queryClient.cancelQueries({ queryKey: itemsQueryKey });
            const index = queryClient.getQueryData<Item[]>(itemsQueryKey)?.findIndex(({ id }) => id === item.id) ?? -1;
            queryClient.setQueryData<Item[]>(itemsQueryKey, (items) => items?.filter(({ id }) => id !== item.id));
            return { index };
        },
        onError: (_error, item, context) => {
            queryClient.setQueryData<Item[]>(itemsQueryKey, (items) => {
                if (!items || items.some(({ id }) => id === item.id)) {
                    return items;
                }
                const restored = [...items];
                restored.splice(context && context.index >= 0 ? context.index : restored.length, 0, item);
                return restored;
            });
        },
        onSettled: () => queryClient.invalidateQueries({ queryKey: itemsQueryKey }),
    });
};
