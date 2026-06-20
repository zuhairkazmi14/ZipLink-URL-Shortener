import { Request, Response, NextFunction } from "express";
import client from "prom-client";

// Collect runtime metrics automatically
client.collectDefaultMetrics({ register: client.register });

export const httpRequestsTotal = new client.Counter({
  name: "http_requests_total",
  help: "Total number of HTTP requests",
  labelNames: ["method", "route", "status_code"]
});

export const httpRequestDurationSeconds = new client.Histogram({
  name: "http_request_duration_seconds",
  help: "HTTP request duration in seconds",
  labelNames: ["method", "route", "status_code"],
  buckets: [0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5]
});

export const cacheHitsTotal = new client.Counter({
  name: "cache_hits_total",
  help: "Total number of cache hits on Redis query checks"
});

export const cacheMissesTotal = new client.Counter({
  name: "cache_misses_total",
  help: "Total number of cache misses on Redis query checks"
});

export function getMetricsMiddleware() {
  return (req: Request, res: Response, next: NextFunction): void => {
    const start = process.hrtime();

    res.on("finish", () => {
      const diff = process.hrtime(start);
      const duration = diff[0] + diff[1] / 1e9;
      
      // Resolve path matching
      const route = req.route ? req.route.path : req.path;

      httpRequestsTotal.inc({
        method: req.method,
        route,
        status_code: res.statusCode.toString()
      });

      httpRequestDurationSeconds.observe(
        {
          method: req.method,
          route,
          status_code: res.statusCode.toString()
        },
        duration
      );
    });

    next();
  };
}
