#!/usr/bin/env node

/**
 * Simple load testing script for the application
 * Tests concurrent requests and measures performance
 */

const http = require("http")
const https = require("https")
const { URL } = require("url")

class LoadTester {
  constructor(baseUrl, options = {}) {
    this.baseUrl = baseUrl.replace(/\/$/, "")
    this.concurrency = options.concurrency || 10
    this.duration = options.duration || 30 // seconds
    this.timeout = options.timeout || 5000
    this.verbose = options.verbose || false

    this.stats = {
      requests: 0,
      responses: 0,
      errors: 0,
      timeouts: 0,
      responseTimes: [],
      statusCodes: {},
    }
  }

  log(message) {
    if (this.verbose) {
      console.log(`[${new Date().toISOString()}] ${message}`)
    }
  }

  async makeRequest(url) {
    return new Promise((resolve) => {
      const startTime = Date.now()
      const parsedUrl = new URL(url)
      const client = parsedUrl.protocol === "https:" ? https : http

      const requestOptions = {
        hostname: parsedUrl.hostname,
        port: parsedUrl.port,
        path: parsedUrl.pathname,
        method: "GET",
        timeout: this.timeout,
        headers: {
          "User-Agent": "LoadTester/1.0",
        },
      }

      const req = client.request(requestOptions, (res) => {
        const responseTime = Date.now() - startTime

        this.stats.responses++
        this.stats.responseTimes.push(responseTime)

        const statusCode = res.statusCode
        this.stats.statusCodes[statusCode] = (this.stats.statusCodes[statusCode] || 0) + 1

        this.log(`Response: ${statusCode} in ${responseTime}ms`)

        // Consume response data
        res.on("data", () => {})
        res.on("end", () => resolve())
      })

      req.on("error", (error) => {
        this.stats.errors++
        this.log(`Error: ${error.message}`)
        resolve()
      })

      req.on("timeout", () => {
        this.stats.timeouts++
        this.log("Request timeout")
        req.destroy()
        resolve()
      })

      req.end()
      this.stats.requests++
    })
  }

  async runWorker() {
    const endTime = Date.now() + this.duration * 1000

    while (Date.now() < endTime) {
      await this.makeRequest(`${this.baseUrl}/health`)

      // Small delay to prevent overwhelming the server
      await new Promise((resolve) => setTimeout(resolve, 100))
    }
  }

  calculateStats() {
    const { responseTimes } = this.stats

    if (responseTimes.length === 0) {
      return {
        avgResponseTime: 0,
        minResponseTime: 0,
        maxResponseTime: 0,
        p95ResponseTime: 0,
        p99ResponseTime: 0,
      }
    }

    const sorted = responseTimes.sort((a, b) => a - b)
    const sum = responseTimes.reduce((a, b) => a + b, 0)

    return {
      avgResponseTime: Math.round(sum / responseTimes.length),
      minResponseTime: sorted[0],
      maxResponseTime: sorted[sorted.length - 1],
      p95ResponseTime: sorted[Math.floor(sorted.length * 0.95)],
      p99ResponseTime: sorted[Math.floor(sorted.length * 0.99)],
    }
  }

  async runLoadTest() {
    console.log(`🚀 Starting load test for: ${this.baseUrl}`)
    console.log(`⚙️  Configuration: ${this.concurrency} concurrent users, ${this.duration}s duration`)
    console.log("=".repeat(60))

    const startTime = Date.now()

    // Start concurrent workers
    const workers = Array(this.concurrency)
      .fill()
      .map(() => this.runWorker())

    // Progress reporting
    const progressInterval = setInterval(() => {
      const elapsed = Math.round((Date.now() - startTime) / 1000)
      const remaining = Math.max(0, this.duration - elapsed)

      console.log(
        `⏱️  Progress: ${elapsed}s elapsed, ${remaining}s remaining | Requests: ${this.stats.requests}, Responses: ${this.stats.responses}, Errors: ${this.stats.errors}`,
      )
    }, 5000)

    // Wait for all workers to complete
    await Promise.all(workers)
    clearInterval(progressInterval)

    const totalTime = (Date.now() - startTime) / 1000
    const calculatedStats = this.calculateStats()

    console.log("=".repeat(60))
    console.log("📊 Load Test Results:")
    console.log(`   Duration: ${totalTime.toFixed(2)}s`)
    console.log(`   Total Requests: ${this.stats.requests}`)
    console.log(`   Successful Responses: ${this.stats.responses}`)
    console.log(`   Errors: ${this.stats.errors}`)
    console.log(`   Timeouts: ${this.stats.timeouts}`)
    console.log(`   Requests/sec: ${(this.stats.requests / totalTime).toFixed(2)}`)
    console.log(`   Success Rate: ${((this.stats.responses / this.stats.requests) * 100).toFixed(2)}%`)

    console.log("\n📈 Response Times:")
    console.log(`   Average: ${calculatedStats.avgResponseTime}ms`)
    console.log(`   Min: ${calculatedStats.minResponseTime}ms`)
    console.log(`   Max: ${calculatedStats.maxResponseTime}ms`)
    console.log(`   95th percentile: ${calculatedStats.p95ResponseTime}ms`)
    console.log(`   99th percentile: ${calculatedStats.p99ResponseTime}ms`)

    console.log("\n📋 Status Codes:")
    Object.entries(this.stats.statusCodes).forEach(([code, count]) => {
      console.log(`   ${code}: ${count} (${((count / this.stats.responses) * 100).toFixed(1)}%)`)
    })

    // Determine if test passed
    const successRate = (this.stats.responses / this.stats.requests) * 100
    const avgResponseTime = calculatedStats.avgResponseTime

    const passed = successRate >= 95 && avgResponseTime <= 2000

    if (passed) {
      console.log("\n🎉 Load test PASSED!")
      return true
    } else {
      console.log("\n❌ Load test FAILED!")
      if (successRate < 95) {
        console.log(`   - Success rate too low: ${successRate.toFixed(2)}% (required: 95%)`)
      }
      if (avgResponseTime > 2000) {
        console.log(`   - Average response time too high: ${avgResponseTime}ms (required: <2000ms)`)
      }
      return false
    }
  }
}

// CLI usage
if (require.main === module) {
  const args = process.argv.slice(2)

  if (args.length === 0) {
    console.error("Usage: node load-test.js <url> [options]")
    console.error("Options:")
    console.error("  --concurrency <num>  Number of concurrent users (default: 10)")
    console.error("  --duration <sec>     Test duration in seconds (default: 30)")
    console.error("  --timeout <ms>       Request timeout (default: 5000)")
    console.error("  --verbose            Verbose output")
    process.exit(1)
  }

  const url = args[0]
  const options = {}

  for (let i = 1; i < args.length; i += 2) {
    const flag = args[i]
    const value = args[i + 1]

    switch (flag) {
      case "--concurrency":
        options.concurrency = Number.parseInt(value)
        break
      case "--duration":
        options.duration = Number.parseInt(value)
        break
      case "--timeout":
        options.timeout = Number.parseInt(value)
        break
      case "--verbose":
        options.verbose = true
        i-- // No value for this flag
        break
    }
  }

  const tester = new LoadTester(url, options)

  tester
    .runLoadTest()
    .then((success) => {
      process.exit(success ? 0 : 1)
    })
    .catch((error) => {
      console.error("❌ Load test failed:", error.message)
      process.exit(1)
    })
}

module.exports = LoadTester
