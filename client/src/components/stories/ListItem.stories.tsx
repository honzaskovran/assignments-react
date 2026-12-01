import { Meta, StoryObj } from "@storybook/react-vite";

import { ListItem } from "../ListItem";

const meta = {
    title: "List Item",
    component: ListItem,
    argTypes: {
        onItemDelete: { action: "removed" },
        onItemLabelEdit: { action: "edited" },
    },
} as Meta<typeof ListItem>;
export default meta;
type Story = StoryObj<typeof ListItem>;
export const ToDo: Story = {
    args: {
        label: "Lorem ipsum dolor",
    },
};
export const Done: Story = {
    args: {
        ...ToDo.args,
        isDone: true,
    },
};

/**
 * Action buttons are hidden until the item is hovered (or contains keyboard focus), as in the To Do story.
 * Here the hover state is forced on, showing the revealed buttons.
 */
export const Hovered: Story = {
    args: {
        ...ToDo.args,
    },
    parameters: {
        pseudo: { hover: true },
    },
};
