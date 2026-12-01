import { useQuery } from "@tanstack/react-query";

export type Item = {
    id: number;
    label: string;
    isDone: boolean;
    createdAt: number;
    finishedAt?: number;
};

const request = async <T>(path: string, init?: RequestInit): Promise<T> => {
    const response = await fetch(`/api${path}`, init);
    if (!response.ok) {
        throw new Error(`Request to ${path} failed with status ${response.status}`);
    }
    return response.json() as Promise<T>;
};

export const getItems = () => request<Item[]>("/items");

export const itemsQueryKey = ["items"] as const;

export const useItems = () => useQuery({ queryKey: itemsQueryKey, queryFn: getItems });
