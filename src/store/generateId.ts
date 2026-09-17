
let counter = 0;

export function generateId(): number {
  counter += 1;
  return Date.now() + counter;
}