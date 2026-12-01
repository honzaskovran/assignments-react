import React from "react";
import styles from "./Button.module.css";

export type ButtonProps = React.ComponentPropsWithoutRef<"button"> & {
    variant?: "primary" | "secondary";
};

export const Button = (props: ButtonProps) => {
    const { variant = "secondary", type = "button", className, ...rest } = props;

    return <button type={type} className={`${styles.button} ${styles[variant]} ${className ?? ""}`} {...rest} />;
};
