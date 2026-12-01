import { useCreateItem, useItemCounts } from "./api/items";
import { Container } from "./components/Container";
import { Layout } from "./components/Layout";
import { Header } from "./components/Header";
import { Footer } from "./components/Footer";
import "./global.css";
import { TodoList } from "./TodoList";
import { useUndoableDelete } from "./useUndoableDelete";

export const App = () => {
    const createItem = useCreateItem();
    const { pendingItem, requestDelete, undo } = useUndoableDelete();
    const { data: counts } = useItemCounts(pendingItem?.id);

    return (
        <Container>
            <Layout>
                <Header onItemAdd={(label) => createItem.mutate(label)}>To Do app</Header>
                <TodoList deletedItem={pendingItem} onItemDelete={requestDelete} onUndoDelete={undo} />
                <Footer todoItems={counts?.todoItems} doneItems={counts?.doneItems} />
            </Layout>
        </Container>
    );
};
