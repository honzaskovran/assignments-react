import { useCreateItem } from "./api/items";
import { Container } from "./components/Container";
import { Layout } from "./components/Layout";
import { Header } from "./components/Header";
import { Footer } from "./components/Footer";
import "./global.css";
import { TodoList } from "./TodoList";

export const App = () => {
    const createItem = useCreateItem();

    return (
        <Container>
            <Layout>
                <Header onItemAdd={(label) => createItem.mutate(label)}>To Do app</Header>
                <TodoList />
                <Footer />
            </Layout>
        </Container>
    );
};
