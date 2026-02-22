#! /usr/bin/env node

"use strict";

// Load external plugins
const dotenvFlow = require("dotenv-flow");
const http = require("http");
const https = require("https");
const express = require("express");
const path = require("path");
const morgan = require("morgan");
const cookieParser = require("cookie-parser");
const bodyParser = require("body-parser");
const { createTerminus } = require("@godaddy/terminus");

// Work on setting up Environment; Default to "local" if no environment is provided
const env = process.argv[2] || "local";
// Load the appropriate environment variables
dotenvFlow.config({ 
    node_env: env,
    path: path.join(__dirname, ".")
});

// Load local plugins
const winston = require("./src/logger").winston;
var objLogger = winston(process.env.LOG_LEVEL_WINSTON);

// ExpressJS App Setup
var app = express();
app.use(morgan(process.env.LOG_LEVEL_MORGAN, { "stream": objLogger.stream })); // Concise output colored by response status for development use.
app.use(cookieParser());    // Parse Cookie header and populate req.cookies with an object keyed by the cookie names
// Parse incoming request bodies in a middleware before your handlers, available under the req.body property.
app.use(bodyParser.urlencoded({ extended: false }));    // parse application/x-www-form-urlencoded
app.use(bodyParser.json());     // parse application/json

// View Engine Setup
app.set("views", path.join(__dirname, "views"));
app.set("view engine", "ejs");

// Serve static files from the dist directory
app.use(express.static(path.join(__dirname, "../client/dist")));

// Handles any requests that don't match the ones above
app.get("*", (req, res) => {
    res.sendFile(path.join(__dirname, "../client/dist", "index.html"));
});

// Error handlers middleware
app.use((err, req, res, next) => {
    const env = app.get("env");
    const isProduction = env === "prod" || env === "production";

    // Log the error stack trace
    objLogger.error(err.stack);

    // Determine the error details to send based on environment
    // development error handler will print stacktrace
    const errorDetails = isProduction ? {} : {
        message: err.message,
        stack: err.stack
    };

    // Render the error view
    res.status(err.status || 500).render("error", {
        title: "Error",
        message: err.message,
        error: errorDetails
    });
});

// Port Setup fallback to 3000
app.set("port", process.env.PORT || 3000);

/*
// HttpOptions to accept https connections!
const httpsOptions = {
    key: fs.readFileSync(path.join(path.dirname(fs.realpathSync(__filename)), "./security/private.key")),
    cert: fs.readFileSync(path.join(path.dirname(fs.realpathSync(__filename)), "./security/primary.crt")),
    requestCert: false,
    rejectUnauthorized: false
}
const server = https.createServer(app);
*/

const server = http.createServer(app);

// Health Check
const onSignal = () => {
    objLogger.log("server is starting cleanup");

    return Promise.all([
        // your clean logic, like closing database connections
    ]);
}
  
const onHealthCheck = async ({ state }) => {
    if (!state.isShuttingDown) {
        return Promise.resolve(
            "All Systems Go!"
        )
    }
    else {
        return Promise.reject(
            "Server is shutting down!"
        )
    }
}

createTerminus(server, {
    signal: "SIGINT",
    healthChecks: { "/healthcheck": onHealthCheck },
    onSignal
});

// ExpressJS Server Setup
server.listen(app.get("port"), function () {
    objLogger.info("Express server listening on port " + server.address().port);
});

// Return ExpressJS Server
module.exports = server