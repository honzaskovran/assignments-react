import { useRef, useState } from "react";

import { useDeleteItem, type Item } from "./api/items";

const UNDO_DELETE_TIMEOUT_MS = 5000;

/**
 * Deletes items with an undo window: a deleted item is only hidden at first, and the delete request is sent
 * once the window ends. Undo just cancels it, so the item keeps its id and creation date. Deleting another item
 * while one is pending sends the pending delete right away; only the latest deletion can be undone.
 */
export const useUndoableDelete = () => {
    const deleteItem = useDeleteItem();
    const [pendingItem, setPendingItem] = useState<Item | null>(null);
    const timeout = useRef<number | undefined>(undefined);

    const commit = (item: Item) => {
        window.clearTimeout(timeout.current);
        setPendingItem(null);
        deleteItem.mutate(item);
    };

    const requestDelete = (item: Item) => {
        if (pendingItem) {
            commit(pendingItem);
        }
        setPendingItem(item);
        timeout.current = window.setTimeout(() => commit(item), UNDO_DELETE_TIMEOUT_MS);
    };

    const undo = () => {
        window.clearTimeout(timeout.current);
        setPendingItem(null);
    };

    return { pendingItem, requestDelete, undo };
};
