export type Factory<T> = (overrides?: Partial<T>) => T

export function createFactory<T>(defaults: T): Factory<T> {
  return (overrides = {}) => ({
    ...defaults,
    ...overrides,
  })
}
