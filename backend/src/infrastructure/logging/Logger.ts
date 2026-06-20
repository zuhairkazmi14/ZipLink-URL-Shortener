import winston from "winston";

const formats = [
  winston.format.timestamp(),
  winston.format.json()
];

export const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || "info",
  format: winston.format.combine(...formats),
  defaultMeta: { service: "url-shortener-backend" },
  transports: [
    new winston.transports.Console({
      format: process.env.NODE_ENV === "production"
        ? winston.format.combine(...formats)
        : winston.format.combine(
            winston.format.colorize(),
            winston.format.simple()
          )
    })
  ]
});

export default logger;
