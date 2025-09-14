#!/usr/bin/env node

/**
 * Smoke tests for post-deployment validation
 * Quick tests to ensure basic functionality works
 */

const HealthChecker = require("./health-check")

class SmokeTest {
  constructor(baseUrl, options = {}) {
    this.baseUrl = baseUrl.replace(/\/$/, "")
    this.healthChecker = new HealthChecker(baseUrl, options)
    this.verbose = options.verbose || false
  }

  log(message) {
    if (this.verbose) {
      console.log(`[${new Date().toISOString()}] ${message}`)
    }
  }

  async testCriticalPaths() {
    console.log("🧪 Testing critical application paths...")

    const tests = [
      {
        name: "Root endpoint returns welcome message",
        test: async () => {
          const response = await this.healthChecker.makeRequest(`${this.baseUrl}/`)
          if (response.statusCode !== 200) {
            throw new Error(`Expected 200, got ${response.statusCode}`)
          }

          const data = JSON.parse(response.body)
          if (!data.message || !data.message.includes("Welcome")) {
            throw new Error("Welcome message not found")
          }

          return "Welcome message present"
        },
      },
      {
        name: "Health endpoint reports healthy status",
        test: async () => {
          const response = await this.healthChecker.makeRequest(`${this.baseUrl}/health`)
          if (response.statusCode !== 200) {
            throw new Error(`Expected 200, got ${response.statusCode}`)
          }

          const data = JSON.parse(response.body)
          if (data.status !== "healthy") {
            throw new Error(`Expected healthy, got ${data.status}`)
          }

          return `Healthy (uptime: ${data.uptime}s)`
        },
      },
      {
        name: "API status endpoint works",
        test: async () => {
          const response = await this.healthChecker.makeRequest(`${this.baseUrl}/api/status`)
          if (response.statusCode !== 200) {
            throw new Error(`Expected 200, got ${response.statusCode}`)
          }

          const data = JSON.parse(response.body)
          if (data.api !== "online") {
            throw new Error(`Expected online, got ${data.api}`)
          }

          return "API online"
        },
      },
      {
        name: "Metrics endpoint returns Prometheus format",
        test: async () => {
          const response = await this.healthChecker.makeRequest(`${this.baseUrl}/metrics`)
          if (response.statusCode !== 200) {
            throw new Error(`Expected 200, got ${response.statusCode}`)
          }

          if (!response.body.includes("# HELP") || !response.body.includes("# TYPE")) {
            throw new Error("Invalid Prometheus metrics format")
          }

          const metricsCount = (response.body.match(/# HELP/g) || []).length
          return `${metricsCount} metrics available`
        },
      },
      {
        name: "404 handling works correctly",
        test: async () => {
          const response = await this.healthChecker.makeRequest(`${this.baseUrl}/nonexistent-endpoint`)
          if (response.statusCode !== 404) {
            throw new Error(`Expected 404, got ${response.statusCode}`)
          }

          const data = JSON.parse(response.body)
          if (!data.error || data.error !== "Route not found") {
            throw new Error("Incorrect 404 response format")
          }

          return "404 handling correct"
        },
      },
      {
        name: "Response time is acceptable",
        test: async () => {
          const startTime = Date.now()
          const response = await this.healthChecker.makeRequest(`${this.baseUrl}/health`)
          const responseTime = Date.now() - startTime

          if (response.statusCode !== 200) {
            throw new Error(`Expected 200, got ${response.statusCode}`)
          }

          if (responseTime > 3000) {
            throw new Error(`Response too slow: ${responseTime}ms`)
          }

          return `Response time: ${responseTime}ms`
        },
      },
    ]

    let passed = 0
    let failed = 0

    for (const { name, test } of tests) {
      try {
        this.log(`Running test: ${name}`)
        const result = await test()
        console.log(`✅ ${name}: ${result}`)
        passed++
      } catch (error) {
        console.log(`❌ ${name}: ${error.message}`)
        failed++
      }
    }

    return { passed, failed }
  }

  async testEnvironmentSpecific(environment) {
    console.log(`🌍 Testing ${environment}-specific configurations...`)

    const tests = []

    if (environment === "production") {
      tests.push({
        name: "Production environment variables are set",
        test: async () => {
          const response = await this.healthChecker.makeRequest(`${this.baseUrl}/`)
          const data = JSON.parse(response.body)

          if (data.environment !== "production") {
            throw new Error(`Expected production environment, got ${data.environment}`)
          }

          return "Production environment confirmed"
        },
      })

      tests.push({
        name: "Security headers are present",
        test: async () => {
          const response = await this.healthChecker.makeRequest(`${this.baseUrl}/`)

          const securityHeaders = ["x-content-type-options", "x-frame-options", "x-xss-protection"]

          const missingHeaders = securityHeaders.filter((header) => !response.headers[header])

          if (missingHeaders.length > 0) {
            throw new Error(`Missing security headers: ${missingHeaders.join(", ")}`)
          }

          return "Security headers present"
        },
      })
    }

    if (environment === "development") {
      tests.push({
        name: "Development environment variables are set",
        test: async () => {
          const response = await this.healthChecker.makeRequest(`${this.baseUrl}/`)
          const data = JSON.parse(response.body)

          if (data.environment !== "development") {
            throw new Error(`Expected development environment, got ${data.environment}`)
          }

          return "Development environment confirmed"
        },
      })
    }

    let passed = 0
    let failed = 0

    for (const { name, test } of tests) {
      try {
        this.log(`Running test: ${name}`)
        const result = await test()
        console.log(`✅ ${name}: ${result}`)
        passed++
      } catch (error) {
        console.log(`❌ ${name}: ${error.message}`)
        failed++
      }
    }

    return { passed, failed }
  }

  async runSmokeTests(environment = "development") {
    console.log(`🔥 Starting smoke tests for: ${this.baseUrl}`)
    console.log(`🌍 Environment: ${environment}`)
    console.log("=".repeat(60))

    // Run critical path tests
    const criticalResults = await this.testCriticalPaths()

    // Run environment-specific tests
    const envResults = await this.testEnvironmentSpecific(environment)

    const totalPassed = criticalResults.passed + envResults.passed
    const totalFailed = criticalResults.failed + envResults.failed

    console.log("=".repeat(60))
    console.log(`📊 Smoke Test Results: ${totalPassed} passed, ${totalFailed} failed`)

    if (totalFailed === 0) {
      console.log("🎉 All smoke tests passed! Application is ready.")
      return true
    } else {
      console.log(`❌ ${totalFailed} smoke test(s) failed! Application may have issues.`)
      return false
    }
  }
}

// CLI usage
if (require.main === module) {
  const args = process.argv.slice(2)

  if (args.length === 0) {
    console.error("Usage: node smoke-test.js <url> [environment] [options]")
    console.error("Environment: development | production (default: development)")
    console.error("Options:")
    console.error("  --timeout <ms>     Request timeout (default: 5000)")
    console.error("  --verbose          Verbose output")
    process.exit(1)
  }

  const url = args[0]
  const environment = args[1] || "development"
  const options = {}

  for (let i = 2; i < args.length; i += 2) {
    const flag = args[i]
    const value = args[i + 1]

    switch (flag) {
      case "--timeout":
        options.timeout = Number.parseInt(value)
        break
      case "--verbose":
        options.verbose = true
        i-- // No value for this flag
        break
    }
  }

  const smokeTest = new SmokeTest(url, options)

  smokeTest
    .runSmokeTests(environment)
    .then((success) => {
      process.exit(success ? 0 : 1)
    })
    .catch((error) => {
      console.error("❌ Smoke tests failed:", error.message)
      process.exit(1)
    })
}

module.exports = SmokeTest
