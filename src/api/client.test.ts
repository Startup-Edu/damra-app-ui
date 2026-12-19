import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import {
  ApiError,
  apiClient,
  fieldErrors,
  setUnauthorizedHandler,
} from "./client"

type Reply = { status: number; body?: unknown; contentType?: string }

function reply({
  status,
  body,
  contentType = "application/json",
}: Reply): Response {
  const text =
    body === undefined
      ? ""
      : typeof body === "string"
        ? body
        : JSON.stringify(body)
  return new Response(status === 204 ? null : text, {
    status,
    headers: { "content-type": contentType },
  })
}

/** Routes fetch calls by URL suffix; each entry is consumed in order. */
function mockFetch(routes: Record<string, Reply[]>) {
  const calls: string[] = []
  const fn = vi.fn(async (input: RequestInfo | URL) => {
    const url = String(input)
    calls.push(url)
    const key = Object.keys(routes).find(
      (k) => url.endsWith(k) || url.includes(`${k}?`)
    )
    const next = key ? routes[key].shift() : undefined
    if (!next) throw new Error(`unexpected fetch ${url}`)
    return reply(next)
  })
  vi.stubGlobal("fetch", fn)
  return { fn, calls }
}

describe("apiClient", () => {
  const onUnauthorized = vi.fn()
  beforeEach(() => setUnauthorizedHandler(onUnauthorized))
  afterEach(() => {
    vi.unstubAllGlobals()
    onUnauthorized.mockReset()
  })

  it("returns parsed JSON on success", async () => {
    mockFetch({
      "/api/things": [{ status: 200, body: { success: true, data: [1] } }],
    })
    await expect(apiClient.get("/things")).resolves.toEqual({
      success: true,
      data: [1],
    })
  })

  it("on 401 refreshes the session once and retries the request", async () => {
    const { calls } = mockFetch({
      "/api/things": [
        { status: 401, body: { message: "expired" } },
        { status: 200, body: { ok: true } },
      ],
      "/api/auth/refresh": [{ status: 200, body: {} }],
    })
    await expect(apiClient.get("/things")).resolves.toEqual({ ok: true })
    expect(calls.filter((c) => c.endsWith("/auth/refresh"))).toHaveLength(1)
    expect(onUnauthorized).not.toHaveBeenCalled()
  })

  it("signs out when the refresh fails", async () => {
    mockFetch({
      "/api/things": [{ status: 401, body: { message: "expired" } }],
      "/api/auth/refresh": [{ status: 401, body: { message: "no session" } }],
    })
    await expect(apiClient.get("/things")).rejects.toMatchObject({
      status: 401,
    })
    expect(onUnauthorized).toHaveBeenCalledTimes(1)
  })

  it("shares one refresh between parallel 401s", async () => {
    const { calls } = mockFetch({
      "/api/a": [{ status: 401 }, { status: 200, body: { a: 1 } }],
      "/api/b": [{ status: 401 }, { status: 200, body: { b: 1 } }],
      "/api/auth/refresh": [{ status: 200, body: {} }],
    })
    await expect(
      Promise.all([apiClient.get("/a"), apiClient.get("/b")])
    ).resolves.toEqual([{ a: 1 }, { b: 1 }])
    expect(calls.filter((c) => c.endsWith("/auth/refresh"))).toHaveLength(1)
  })

  it("never tries to refresh for the login call itself", async () => {
    const { calls } = mockFetch({
      "/api/auth/login": [
        { status: 401, body: { message: "Invalid email or password." } },
      ],
    })
    await expect(
      apiClient.post("/auth/login", { email: "a", password: "b" })
    ).rejects.toThrow("Invalid email or password.")
    expect(calls).toHaveLength(1)
    expect(onUnauthorized).not.toHaveBeenCalled()
  })

  it("uses the first field error from the API as the error message", async () => {
    mockFetch({
      "/api/things": [
        {
          status: 409,
          body: {
            message: "Conflict",
            error: [{ path: "slug", message: "Slug already used" }],
          },
        },
      ],
    })
    const err = await apiClient.post("/things", {}).catch((e: unknown) => e)
    expect(err).toBeInstanceOf(ApiError)
    expect((err as ApiError).message).toBe("slug: Slug already used")
    expect((err as ApiError).status).toBe(409)
  })

  it("names the nested body field (the 400 validation shape the API returns)", async () => {
    mockFetch({
      "/api/admin/users": [
        {
          status: 400,
          body: {
            message: "Validation error",
            error: {
              body: [
                {
                  path: "role_id",
                  message: "Invalid input: expected string, received undefined",
                },
              ],
            },
          },
        },
      ],
    })
    await expect(apiClient.post("/admin/users", {})).rejects.toThrow(
      "role_id: Invalid input: expected string, received undefined"
    )
  })

  it("leaves out a path that names no field", async () => {
    mockFetch({
      "/categories/1": [
        {
          status: 409,
          body: { error: [{ path: "id", message: "Still has questions." }] },
        },
      ],
    })
    await expect(apiClient.delete("/categories/1")).rejects.toThrow(
      /^Still has questions\.$/
    )
  })

  it("turns proxy HTML error pages into a readable message", async () => {
    mockFetch({
      "/api/things": [
        {
          status: 502,
          body: "<html>Bad gateway</html>",
          contentType: "text/html",
        },
      ],
    })
    await expect(apiClient.get("/things")).rejects.toThrow(
      "The server is unavailable. Please try again shortly."
    )
  })

  it("maps network failures to a friendly ApiError with status 0", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => Promise.reject(new TypeError("Failed to fetch")))
    )
    await expect(apiClient.get("/things")).rejects.toMatchObject({ status: 0 })
  })

  it("handles 204 No Content", async () => {
    mockFetch({ "/api/things/1": [{ status: 204 }] })
    await expect(apiClient.delete("/things/1")).resolves.toBeNull()
  })
})

describe("filenameFromDisposition", () => {
  it("prefers the RFC 5987 UTF-8 form and falls back to the plain one", async () => {
    const { filenameFromDisposition } = await import("./client")
    expect(
      filenameFromDisposition(
        "attachment; filename*=UTF-8''%E1%9E%80-results.csv"
      )
    ).toBe("ក-results.csv")
    expect(filenameFromDisposition('attachment; filename="exam.csv"')).toBe(
      "exam.csv"
    )
    expect(filenameFromDisposition(null)).toBeUndefined()
  })
})

describe("fieldErrors", () => {
  it("gives the first message of each field, in camelCase", () => {
    const error = new ApiError("Validation error", 400, {
      error: {
        body: [
          { path: "name_en", message: "Required" },
          { path: ["name_en"], message: "Too short" },
          { path: ["contactNumber"], message: "Too long" },
          { message: "Nothing to update" },
        ],
      },
    })
    expect(fieldErrors(error)).toEqual({
      nameEn: "Required",
      contactNumber: "Too long",
    })
  })

  it("is empty when the error isn't about a field", () => {
    expect(fieldErrors(new ApiError("Offline", 0, null))).toEqual({})
    expect(fieldErrors(new Error("Boom"))).toEqual({})
  })
})
