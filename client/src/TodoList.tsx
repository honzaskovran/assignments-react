import { ReloadIcon } from "@radix-ui/react-icons";
import { useMutationState } from "@tanstack/react-query";
import styles from "./TodoList.module.css";

import { isUnsavedItem, itemMutationsKey, useItems, useToggleItemDone, type Item } from "./api/items";
import { Button } from "./components/Button";
import { List } from "./components/List";
import { ListItem } from "./components/ListItem";

// Item actions are wired up in F4 (edit) and F6 (delete).
const noop = () => {};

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
        default:
            return "Couldn't save the change.";
    }
};

export const TodoList = () => {
    const { data: items, isPending, isError, refetch } = useItems();
    const itemChangeError = useLatestItemChangeError();
    const toggleItemDone = useToggleItemDone();

    const handleDoneToggle = (item: Item, isDone: boolean) => {
        // An item that is still being added has no server id yet; it can be toggled once it's saved.
        if (!isUnsavedItem(item)) {
            toggleItemDone.mutate({ item, isDone });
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

    return (
        <div className={styles.content}>
            {itemChangeError && (
                <p className={styles.error} role="alert">
                    {itemChangeError}
                </p>
            )}
            {items.length === 0 ? (
                <p className={styles.status}>No items yet.</p>
            ) : (
                <List>
                    {items.map((item) => (
                        <ListItem
                            key={item.id}
                            label={item.label}
                            isDone={item.isDone}
                            onItemLabelEdit={noop}
                            onItemDoneToggle={(isDone) => handleDoneToggle(item, isDone)}
                            onItemDelete={noop}
                        />
                    ))}
                </List>
            )}
        </div>
    );
};
