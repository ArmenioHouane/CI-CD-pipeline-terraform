const express = require("express")
const helmet = require("helmet")
const cors = require("cors")
const morgan = require("morgan")
const promClient = require("prom-client")
require("dotenv").config()

const app = express()
const PORT = process.env.PORT || 3000

// Metrics setup
const collectDefaultMetrics = promClient.collectDefaultMetrics
collectDefaultMetrics()

const httpRequestDuration = new promClient.Histogram({
  name: "http_request_duration_seconds",
  help: "Duration of HTTP requests in seconds",
  labelNames: ["method", "route", "status_code"],
})

// Middleware
app.use(helmet())
app.use(cors())
app.use(morgan("combined"))
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// Metrics middleware
app.use((req, res, next) => {
  const start = Date.now()

  res.on("finish", () => {
    const duration = (Date.now() - start) / 1000
    httpRequestDuration.labels(req.method, req.route?.path || req.path, res.statusCode).observe(duration)
  })

  next()
})

// Health check endpoints
app.get("/health", (req, res) => {
  res.status(200).json({
    status: "healthy",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || "development",
    version: process.env.npm_package_version || "1.0.0",
  })
})

app.get("/ready", (req, res) => {
  // Add any readiness checks here (database connection, external services, etc.)
  res.status(200).json({
    status: "ready",
    timestamp: new Date().toISOString(),
  })
})

app.get("/metrics", async (req, res) => {
  res.set("Content-Type", promClient.register.contentType)
  res.end(await promClient.register.metrics())
})

// Main routes
app.get("/", (req, res) => {
  res.json({
    message: "Welcome to CI/CD Pipeline App!",
    environment: process.env.NODE_ENV || "development",
    timestamp: new Date().toISOString(),
    version: process.env.npm_package_version || "1.0.0",
  })
})

app.get("/api/status", (req, res) => {
  res.json({
    api: "online",
    database: "connected", // Simulated
    cache: "connected", // Simulated
    timestamp: new Date().toISOString(),
  })
})

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack)
  res.status(500).json({
    error: "Something went wrong!",
    timestamp: new Date().toISOString(),
  })
})

// 404 handler
app.use("*", (req, res) => {
  res.status(404).json({
    error: "Route not found",
    path: req.originalUrl,
    timestamp: new Date().toISOString(),
  })
})

// Graceful shutdown
process.on("SIGTERM", () => {
  console.log("SIGTERM received, shutting down gracefully")
  server.close(() => {
    console.log("Process terminated")
  })
})

const server = app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
  console.log(`Environment: ${process.env.NODE_ENV || "development"}`)
  console.log(`Health check: http://localhost:${PORT}/health`)
})

module.exports = app
