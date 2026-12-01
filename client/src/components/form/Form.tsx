import { CheckIcon, Cross1Icon } from "@radix-ui/react-icons";
import React, { useState } from "react";
import styles from "./Form.module.css";

import { Button } from "../Button";
import { Input } from "./Input";

type FormProps = {
    initialValue: string;
    onSubmit: (value: string) => void;
    onCancel: () => void;
};

export const Form = (props: FormProps) => {
    const { initialValue, onSubmit, onCancel } = props;

    const [inputValue, setInputValue] = useState(initialValue);
    const trimmedValue = inputValue.trim();

    return (
        <form
            className={styles.form}
            onSubmit={(e) => {
                e.preventDefault();
                // Never submit an empty label.
                if (trimmedValue) {
                    onSubmit(trimmedValue);
                }
            }}
            onReset={(e) => {
                e.preventDefault();
                onCancel();
            }}
            onKeyDown={(e) => {
                if (e.key === "Escape") {
                    e.preventDefault();
                    onCancel();
                }
            }}
        >
            {/* Wrapping label gives the input an accessible name without changing Input's props. */}
            <label>
                <span className={styles.visuallyHidden}>Item label</span>
                <Input value={inputValue} onValueChange={(value) => setInputValue(value)} />
            </label>
            <Button type="submit" aria-label="Save" disabled={!trimmedValue}>
                <CheckIcon />
            </Button>
            <Button type="reset" aria-label="Cancel">
                <Cross1Icon />
            </Button>
        </form>
    );
};
