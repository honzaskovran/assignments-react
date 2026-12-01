import { Meta, StoryObj } from "@storybook/react-vite";
import { action } from "storybook/actions";

import { Container } from "../Container";
import { Footer } from "../Footer";
import { Header } from "../Header";
import { Layout } from "../Layout";
import { List } from "../List";
import { ListItem, LiteeItemProp } from "../ListItem";

const meta = {
    title: "Layout",
    component: Layout,
    parameters: {
        layout: "fullscreen",
    },
    decorators: [
        (Story) => (
            <Container>
                <Story />
            </Container>
        ),
    ],
} as Meta<typeof Layout>;
export default meta;

type Story = StoryObj<typeof Layout>;

const itemHandlers: Pick<LiteeItemProp, "onItemLabelEdit" | "onItemDoneToggle" | "onItemDelete"> = {
    onItemLabelEdit: action("Edit requested"),
    onItemDoneToggle: action("Done state change requested"),
    onItemDelete: action("Removal requested"),
};

export const WithItems: Story = {
    args: {
        children: (
            <>
                <Header onItemAdd={action("Item added")}>To Do app</Header>
                <List>
                    <ListItem {...itemHandlers} label="Lorem ipsum dolor" isDone={false} />
                    <ListItem {...itemHandlers} label="Nullam Adipiscing Ridiculus Fusce" isDone={false} />
                    <ListItem {...itemHandlers} label="Mattis Tristique Parturient" isDone={true} />
                </List>
                <Footer todoItems={2} doneItems={1} />
            </>
        ),
    },
};

/** The Footer stays attached to the bottom of the Layout even when there is no content (B2). */
export const Empty: Story = {
    args: {
        children: (
            <>
                <Header onItemAdd={action("Item added")}>To Do app</Header>
                <List>{[]}</List>
                <Footer />
            </>
        ),
    },
};
