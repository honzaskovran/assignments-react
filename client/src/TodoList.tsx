import { ReloadIcon, ResetIcon } from "@radix-ui/react-icons";
import { useMutationState } from "@tanstack/react-query";
import styles from "./TodoList.module.css";

import { isUnsavedItem, itemMutationsKey, useEditItemLabel, useItems, useToggleItemDone, type Item } from "./api/items";
import { Button } from "./components/Button";
import { List } from "./components/List";
import { ListItem } from "./components/ListItem";

/** Error message of the most recent item change, or null if it didn't fail. */
const useLatestItemChangeError = () => {
    const latest = useMutationState({
        filters: { mutationKey: itemMutationsKey },
        select: (mutation) => ({
            action: mutation.options.mutationKey?.[1],
            status: mutation.state.status,
            variables: mutation.state.variables,
        }),
    }).at(-1);

    if (latest?.status !== "error") {
        return null;
    }
    switch (latest.action) {
        case "create":
            return `Couldn't add “${latest.variables as string}”.`;
        case "toggleDone":
            return `Couldn't update “${(latest.variables as { item: Item }).item.label}”.`;
        case "editLabel":
            return `Couldn't rename “${(latest.variables as { item: Item }).item.label}”.`;
        case "delete":
            return `Couldn't delete “${(latest.variables as Item).label}”.`;
        default:
            return "Couldn't save the change.";
    }
};

type TodoListProps = {
    /** Item deleted moments ago that can still be restored; it is hidden from the list meanwhile. */
    deletedItem: Item | null;
    onItemDelete: (item: Item) => void;
    onUndoDelete: () => void;
};

export const TodoList = (props: TodoListProps) => {
    const { deletedItem, onItemDelete, onUndoDelete } = props;

    const { data: items, isPending, isError, refetch } = useItems();
    const itemChangeError = useLatestItemChangeError();
    const toggleItemDone = useToggleItemDone();
    const editItemLabel = useEditItemLabel();

    const handleDoneToggle = (item: Item, isDone: boolean) => {
        // An item that is still being added has no server id yet; it can be toggled once it's saved.
        if (!isUnsavedItem(item)) {
            toggleItemDone.mutate({ item, isDone });
        }
    };

    const handleLabelEdit = (item: Item, label: string) => {
        // Skip unchanged labels, and items still being added (see handleDoneToggle).
        if (label !== item.label && !isUnsavedItem(item)) {
            editItemLabel.mutate({ item, label });
        }
    };

    const handleDelete = (item: Item) => {
        if (!isUnsavedItem(item)) {
            onItemDelete(item);
        }
    };

    if (isPending) {
        return <p className={styles.status}>Loading…</p>;
    }

    if (isError) {
        return (
            <p className={styles.status} role="alert">
                Couldn't load items.
                <Button aria-label="Retry" onClick={() => refetch()}>
                    <ReloadIcon />
                </Button>
            </p>
        );
    }

    const visibleItems = items.filter((item) => item.id !== deletedItem?.id);

    return (
        <div className={styles.content}>
            {deletedItem && (
                <p className={styles.notice} role="status">
                    Deleted “{deletedItem.label}”.
                    <Button aria-label="Undo delete" onClick={onUndoDelete}>
                        <ResetIcon />
                    </Button>
                </p>
            )}
            {itemChangeError && (
                <p className={styles.error} role="alert">
                    {itemChangeError}
                </p>
            )}
            {visibleItems.length === 0 ? (
                <p className={styles.status}>No items yet.</p>
            ) : (
                <List>
                    {visibleItems.map((item) => (
                        <ListItem
                            key={item.id}
                            label={item.label}
                            isDone={item.isDone}
                            onItemLabelEdit={(label) => handleLabelEdit(item, label)}
                            onItemDoneToggle={(isDone) => handleDoneToggle(item, isDone)}
                            onItemDelete={() => handleDelete(item)}
                        />
                    ))}
                </List>
            )}
        </div>
    );
};
