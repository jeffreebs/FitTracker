import type { Entity, Store } from "../domain/types";


export function createStore<T extends Entity>(): Store<T> {
  let items: T[] = [];

  const add = (entity: T): T => {
    items = [...items, entity];
    return entity;
  };

  const getAll = (): T[] => {
    return [...items];
  };

  const findById = (id: number): T | undefined => {
    return items.find((item) => item.id === id);
  };

  const removeById = (id: number): boolean => {
    const lengthBefore = items.length;
    items = items.filter((item) => item.id !== id);
    return items.length < lengthBefore;
  };

  const updatePartial = (id: number, changes: Partial<T>): T | undefined => {
    const index = items.findIndex((item) => item.id === id);
    if (index === -1) return undefined;

    const updated: T = { ...items[index], ...changes };
    items = items.map((item, i) => (i === index ? updated : item));
    return updated;
  };

  const findWhere = (predicate: (entity: T) => boolean): T[] => {
    return items.filter(predicate);
  };

  return { add, getAll, findById, removeById, updatePartial, findWhere };
}