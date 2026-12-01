import { Container } from "./components/Container";
import { Layout } from "./components/Layout";
import { Header } from "./components/Header";
import { Footer } from "./components/Footer";
import "./global.css";
import { TodoList } from "./TodoList";

export const App = () => (
    <Container>
        <Layout>
            <Header onItemAdd={() => console.warn("unimplemented")}>To Do app</Header>
            <TodoList />
            <Footer />
        </Layout>
    </Container>
);
