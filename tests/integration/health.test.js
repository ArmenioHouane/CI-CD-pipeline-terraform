const request = require("supertest")
const app = require("../../src/server")

describe("Health Check Integration", () => {
  it("should perform complete health check flow", async () => {
    // Test health endpoint
    const healthResponse = await request(app).get("/health").expect(200)

    expect(healthResponse.body.status).toBe("healthy")

    // Test readiness endpoint
    const readyResponse = await request(app).get("/ready").expect(200)

    expect(readyResponse.body.status).toBe("ready")

    // Test main application
    const appResponse = await request(app).get("/").expect(200)

    expect(appResponse.body.message).toContain("Welcome")
  })

  it("should handle load and return consistent responses", async () => {
    const promises = Array(10)
      .fill()
      .map(() => request(app).get("/health").expect(200))

    const responses = await Promise.all(promises)

    responses.forEach((response) => {
      expect(response.body.status).toBe("healthy")
    })
  })
})
