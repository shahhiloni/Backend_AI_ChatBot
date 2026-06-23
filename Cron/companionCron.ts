import cron from "node-cron";

export const startCompanionCron = () => {

  // Testing: Every Minute
  cron.schedule("* * * * *", async () => {
    console.log("💖 Companion Cron Running...");
  });

};