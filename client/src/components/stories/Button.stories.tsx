import { Pencil1Icon, PlusIcon } from "@radix-ui/react-icons";
import { Meta, StoryObj } from "@storybook/react-vite";

import { Button } from "../Button";

const meta = {
    title: "Button",
    component: Button,
    argTypes: {
        variant: {
            control: "inline-radio",
            options: ["primary", "secondary"],
        },
    },
} as Meta<typeof Button>;
export default meta;
type Story = StoryObj<typeof Button>;

export const Primary: Story = {
    args: {
        variant: "primary",
        "aria-label": "Add item",
        children: <PlusIcon />,
    },
};

export const Secondary: Story = {
    args: {
        variant: "secondary",
        "aria-label": "Edit item",
        children: <Pencil1Icon />,
    },
};

export const Disabled: Story = {
    args: {
        ...Secondary.args,
        disabled: true,
    },
};
