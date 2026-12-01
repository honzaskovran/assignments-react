import { Pencil1Icon, TrashIcon } from "@radix-ui/react-icons";
import React, { useId, useState } from "react";
import styles from "./ListItem.module.css";

import { Button } from "./Button";
import { Checkbox } from "./Checkbox";
import { Form } from "./form";

export type LiteeItemProp = {
    label: string;
    isDone: boolean;
    onItemLabelEdit: (label: string) => void;
    onItemDoneToggle: (isDone: boolean) => void;
    onItemDelete: () => void;
};

export const ListItem = (props: LiteeItemProp) => {
    const { label, isDone, onItemLabelEdit, onItemDoneToggle, onItemDelete } = props;

    const checkboxId = useId();
    const [isEditing, setIsEditing] = useState(false);

    return (
        <div className={styles.item}>
            <Checkbox
                id={checkboxId}
                checked={isDone}
                onCheckedChange={(checked) => onItemDoneToggle(checked === true)}
            />
            {isEditing ? (
                <Form
                    initialValue={label}
                    onSubmit={(newLabel) => {
                        onItemLabelEdit(newLabel);
                        setIsEditing(false);
                    }}
                    onCancel={() => setIsEditing(false)}
                />
            ) : (
                <>
                    <label htmlFor={checkboxId}>{label}</label>
                    <div className={styles.actions}>
                        <Button aria-label="Delete item" onClick={() => onItemDelete()}>
                            <TrashIcon />
                        </Button>
                        <Button aria-label="Edit item" onClick={() => setIsEditing(true)}>
                            <Pencil1Icon />
                        </Button>
                    </div>
                </>
            )}
        </div>
    );
};
