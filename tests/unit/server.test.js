const request = require("supertest")
const app = require("../../src/server")

describe("Server Endpoints", () => {
  describe("GET /", () => {
    it("should return welcome message", async () => {
      const response = await request(app).get("/").expect(200)

      expect(response.body).toHaveProperty("message")
      expect(response.body.message).toContain("Welcome to CI/CD Pipeline App!")
    })
  })

  describe("GET /health", () => {
    it("should return health status", async () => {
      const response = await request(app).get("/health").expect(200)

      expect(response.body).toHaveProperty("status", "healthy")
      expect(response.body).toHaveProperty("timestamp")
      expect(response.body).toHaveProperty("uptime")
    })
  })

  describe("GET /ready", () => {
    it("should return readiness status", async () => {
      const response = await request(app).get("/ready").expect(200)

      expect(response.body).toHaveProperty("status", "ready")
      expect(response.body).toHaveProperty("timestamp")
    })
  })

  describe("GET /api/status", () => {
    it("should return API status", async () => {
      const response = await request(app).get("/api/status").expect(200)

      expect(response.body).toHaveProperty("api", "online")
      expect(response.body).toHaveProperty("database")
      expect(response.body).toHaveProperty("cache")
    })
  })

  describe("GET /metrics", () => {
    it("should return prometheus metrics", async () => {
      const response = await request(app).get("/metrics").expect(200)

      expect(response.text).toContain("# HELP")
      expect(response.headers["content-type"]).toContain("text/plain")
    })
  })

  describe("GET /nonexistent", () => {
    it("should return 404 for non-existent routes", async () => {
      const response = await request(app).get("/nonexistent").expect(404)

      expect(response.body).toHaveProperty("error", "Route not found")
      expect(response.body).toHaveProperty("path", "/nonexistent")
    })
  })
})
