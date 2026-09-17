import { useRef, useState } from "react";
import type { Entity } from "../domain/types";
import { createStore } from "./createStore";


export function useEntityStore<T extends Entity>() {
  const storeRef = useRef(createStore<T>());
  const [items, setItems] = useState<T[]>([]);

  const add = (entity: T): T => {
    const added = storeRef.current.add(entity);
    setItems(storeRef.current.getAll());
    return added;
  };

  const removeById = (id: number): boolean => {
    const removed = storeRef.current.removeById(id);
    setItems(storeRef.current.getAll());
    return removed;
  };

  const updatePartial = (id: number, changes: Partial<T>): T | undefined => {
    const updated = storeRef.current.updatePartial(id, changes);
    setItems(storeRef.current.getAll());
    return updated;
  };

  const findById = (id: number): T | undefined => {
    return storeRef.current.findById(id);
  };

  const findWhere = (predicate: (entity: T) => boolean): T[] => {
    return storeRef.current.findWhere(predicate);
  };

  return { items, add, removeById, updatePartial, findById, findWhere };
}