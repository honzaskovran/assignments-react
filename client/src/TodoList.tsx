import { ReloadIcon } from "@radix-ui/react-icons";
import styles from "./TodoList.module.css";

import { useItems } from "./api/items";
import { Button } from "./components/Button";
import { List } from "./components/List";
import { ListItem } from "./components/ListItem";

// Item actions are wired up in F4 (edit), F5 (done) and F6 (delete).
const noop = () => {};

export const TodoList = () => {
    const { data: items, isPending, isError, refetch } = useItems();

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

    if (items.length === 0) {
        return <p className={styles.status}>No items yet.</p>;
    }

    return (
        <List>
            {items.map((item) => (
                <ListItem
                    key={item.id}
                    label={item.label}
                    isDone={item.isDone}
                    onItemLabelEdit={noop}
                    onItemDoneToggle={noop}
                    onItemDelete={noop}
                />
            ))}
        </List>
    );
};
