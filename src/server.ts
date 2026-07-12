import express from "express";

import { config } from "./config";
import { logger } from "./utils/logger";
import { initializeSlack, getExpressApp } from "./slack";

import healthRoutes from "./routes/health";
import commandRoutes from "./routes/commands";
import oauthRoutes from "./slack/oauth";
import userRoutes from "./routes/user.routes";

import { errorHandler, notFoundHandler } from "./middleware/errorHandler";


async function main(): Promise<void> {

  try {

    // Initialize Slack Bolt
    const slackApp = initializeSlack();

    // Express app
    const expressApp = getExpressApp();


    // Body parser
    expressApp.use(express.json());


    // Root API
    expressApp.get("/", (_req, res) => {
      res.send("Server is working");
    });


    // Slack Events Verification Endpoint
    expressApp.post("/slack/events", (req, res) => {

      const body = req.body;

      logger.info("Slack Event Received");
      logger.info(JSON.stringify(body));


      // Slack URL Verification
      if (body.type === "url_verification") {

        logger.info("Slack URL Verification Success");

        return res.status(200).send(body.challenge);
      }


      // Acknowledge events
      return res.status(200).send();

    });



    // Health API
    expressApp.use(healthRoutes);


    // Slack Slash Commands
    expressApp.use(commandRoutes);


    // Slack OAuth
    expressApp.use(oauthRoutes);


    // Protected APIs
    expressApp.use("/api", userRoutes);



    // Error handlers
    expressApp.use(notFoundHandler);

    expressApp.use(errorHandler);



    // Start Slack App
    await slackApp.start(config.port);



    logger.info(`Server running on port ${config.port}`);
    logger.info(`Slack events endpoint: /slack/events`);
    logger.info(`Health check: /health`);
    logger.info(`User API: /api/me`);


  } catch (error) {

    logger.error(
      "Failed to start server",
      error
    );

    process.exit(1);

  }

}


main();