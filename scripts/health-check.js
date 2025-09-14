#!/usr/bin/env node

/**
 * Advanced health check script for CI/CD pipeline
 * Tests application endpoints and validates responses
 */

const http = require("http")
const https = require("https")
const { URL } = require("url")

class HealthChecker {
  constructor(baseUrl, options = {}) {
    this.baseUrl = baseUrl.replace(/\/$/, "") // Remove trailing slash
    this.timeout = options.timeout || 5000
    this.retries = options.retries || 3
    this.retryDelay = options.retryDelay || 1000
    this.verbose = options.verbose || false
  }

  log(message) {
    if (this.verbose) {
      console.log(`[${new Date().toISOString()}] ${message}`)
    }
  }

  async makeRequest(url, options = {}) {
    return new Promise((resolve, reject) => {
      const parsedUrl = new URL(url)
      const client = parsedUrl.protocol === "https:" ? https : http

      const requestOptions = {
        hostname: parsedUrl.hostname,
        port: parsedUrl.port,
        path: parsedUrl.pathname + parsedUrl.search,
        method: options.method || "GET",
        timeout: this.timeout,
        headers: {
          "User-Agent": "HealthChecker/1.0",
          ...options.headers,
        },
      }

      const req = client.request(requestOptions, (res) => {
        let data = ""

        res.on("data", (chunk) => {
          data += chunk
        })

        res.on("end", () => {
          resolve({
            statusCode: res.statusCode,
            headers: res.headers,
            body: data,
          })
        })
      })

      req.on("error", reject)
      req.on("timeout", () => {
        req.destroy()
        reject(new Error("Request timeout"))
      })

      if (options.body) {
        req.write(options.body)
      }

      req.end()
    })
  }

  async checkWithRetry(url, validator, description) {
    for (let attempt = 1; attempt <= this.retries; attempt++) {
      try {
        this.log(`Checking ${description} (attempt ${attempt}/${this.retries}): ${url}`)

        const response = await this.makeRequest(url)
        const result = await validator(response)

        if (result.success) {
          console.log(`✅ ${description}: ${result.message || "OK"}`)
          return true
        } else {
          throw new Error(result.message || "Validation failed")
        }
      } catch (error) {
        this.log(`❌ Attempt ${attempt} failed: ${error.message}`)

        if (attempt === this.retries) {
          console.error(`❌ ${description}: Failed after ${this.retries} attempts - ${error.message}`)
          return false
        }

        if (attempt < this.retries) {
          this.log(`Retrying in ${this.retryDelay}ms...`)
          await new Promise((resolve) => setTimeout(resolve, this.retryDelay))
        }
      }
    }
    return false
  }

  async checkHealth() {
    return this.checkWithRetry(
      `${this.baseUrl}/health`,
      (response) => {
        if (response.statusCode !== 200) {
          return { success: false, message: `HTTP ${response.statusCode}` }
        }

        try {
          const data = JSON.parse(response.body)
          if (data.status === "healthy") {
            return {
              success: true,
              message: `Healthy (uptime: ${data.uptime}s, env: ${data.environment})`,
            }
          } else {
            return { success: false, message: `Status: ${data.status}` }
          }
        } catch (error) {
          return { success: false, message: "Invalid JSON response" }
        }
      },
      "Health Check",
    )
  }

  async checkReadiness() {
    return this.checkWithRetry(
      `${this.baseUrl}/ready`,
      (response) => {
        if (response.statusCode !== 200) {
          return { success: false, message: `HTTP ${response.statusCode}` }
        }

        try {
          const data = JSON.parse(response.body)
          if (data.status === "ready") {
            return { success: true, message: "Ready" }
          } else {
            return { success: false, message: `Status: ${data.status}` }
          }
        } catch (error) {
          return { success: false, message: "Invalid JSON response" }
        }
      },
      "Readiness Check",
    )
  }

  async checkMainEndpoint() {
    return this.checkWithRetry(
      `${this.baseUrl}/`,
      (response) => {
        if (response.statusCode !== 200) {
          return { success: false, message: `HTTP ${response.statusCode}` }
        }

        try {
          const data = JSON.parse(response.body)
          if (data.message && data.message.includes("Welcome")) {
            return { success: true, message: `Version: ${data.version}` }
          } else {
            return { success: false, message: "Unexpected response format" }
          }
        } catch (error) {
          return { success: false, message: "Invalid JSON response" }
        }
      },
      "Main Endpoint",
    )
  }

  async checkApiStatus() {
    return this.checkWithRetry(
      `${this.baseUrl}/api/status`,
      (response) => {
        if (response.statusCode !== 200) {
          return { success: false, message: `HTTP ${response.statusCode}` }
        }

        try {
          const data = JSON.parse(response.body)
          if (data.api === "online") {
            return {
              success: true,
              message: `API online (DB: ${data.database}, Cache: ${data.cache})`,
            }
          } else {
            return { success: false, message: `API status: ${data.api}` }
          }
        } catch (error) {
          return { success: false, message: "Invalid JSON response" }
        }
      },
      "API Status",
    )
  }

  async checkMetrics() {
    return this.checkWithRetry(
      `${this.baseUrl}/metrics`,
      (response) => {
        if (response.statusCode !== 200) {
          return { success: false, message: `HTTP ${response.statusCode}` }
        }

        if (response.body.includes("# HELP") && response.body.includes("# TYPE")) {
          const metricsCount = (response.body.match(/# HELP/g) || []).length
          return { success: true, message: `${metricsCount} metrics available` }
        } else {
          return { success: false, message: "Invalid metrics format" }
        }
      },
      "Metrics Endpoint",
    )
  }

  async checkPerformance() {
    const startTime = Date.now()

    const success = await this.checkWithRetry(
      `${this.baseUrl}/health`,
      (response) => {
        const responseTime = Date.now() - startTime

        if (response.statusCode !== 200) {
          return { success: false, message: `HTTP ${response.statusCode}` }
        }

        if (responseTime > 5000) {
          return { success: false, message: `Slow response: ${responseTime}ms` }
        }

        return { success: true, message: `Response time: ${responseTime}ms` }
      },
      "Performance Check",
    )

    return success
  }

  async runAllChecks() {
    console.log(`🔍 Starting health checks for: ${this.baseUrl}`)
    console.log("=".repeat(60))

    const checks = [
      () => this.checkHealth(),
      () => this.checkReadiness(),
      () => this.checkMainEndpoint(),
      () => this.checkApiStatus(),
      () => this.checkMetrics(),
      () => this.checkPerformance(),
    ]

    let passed = 0
    let failed = 0

    for (const check of checks) {
      const result = await check()
      if (result) {
        passed++
      } else {
        failed++
      }
    }

    console.log("=".repeat(60))
    console.log(`📊 Results: ${passed} passed, ${failed} failed`)

    if (failed === 0) {
      console.log("🎉 All health checks passed!")
      return true
    } else {
      console.log(`❌ ${failed} health check(s) failed!`)
      return false
    }
  }
}

// CLI usage
if (require.main === module) {
  const args = process.argv.slice(2)

  if (args.length === 0) {
    console.error("Usage: node health-check.js <url> [options]")
    console.error("Options:")
    console.error("  --timeout <ms>     Request timeout (default: 5000)")
    console.error("  --retries <count>  Number of retries (default: 3)")
    console.error("  --delay <ms>       Delay between retries (default: 1000)")
    console.error("  --verbose          Verbose output")
    process.exit(1)
  }

  const url = args[0]
  const options = {}

  for (let i = 1; i < args.length; i += 2) {
    const flag = args[i]
    const value = args[i + 1]

    switch (flag) {
      case "--timeout":
        options.timeout = Number.parseInt(value)
        break
      case "--retries":
        options.retries = Number.parseInt(value)
        break
      case "--delay":
        options.retryDelay = Number.parseInt(value)
        break
      case "--verbose":
        options.verbose = true
        i-- // No value for this flag
        break
    }
  }

  const checker = new HealthChecker(url, options)

  checker
    .runAllChecks()
    .then((success) => {
      process.exit(success ? 0 : 1)
    })
    .catch((error) => {
      console.error("❌ Health check failed:", error.message)
      process.exit(1)
    })
}

module.exports = HealthChecker
