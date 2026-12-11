export function createTestId(prefix = "test") {
  return `${prefix}-${crypto.randomUUID()}`
}

export function createTestDate(date = "2026-01-01T00:00:00.000Z") {
  return new Date(date)
}

export function createTestFile(
  name = "test.webp",
  type = "image/webp",
  size = 1024
) {
  return new File([new Uint8Array(size)], name, { type })
}
