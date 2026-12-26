import { App } from "@slack/bolt";
import { config } from "dotenv";

// do stuff
// todo: add welcome message ✅
// todo: add a coin flip
// todo: add specific message reply
// todo: add funny message replies

config();

function requireEnv(name: string): string {
    const value = process.env[name];
    if(!value) {
        throw new Error(`Mising required environment variable: ${name}`);
    }
    return value;
}

const botToken = requireEnv("SLACK_BOT_TOKEN");
const signingSecret = requireEnv("SLACK_SIGNING_SECRET");
const targetChannelId = requireEnv("CHANNEL_ID");

const app = new App({
    token: botToken,
    signingSecret,
    socketMode: true,
    appToken: requireEnv("SLACK_APP_TOKEN"),
})

app.event("member_joined_channel", async ({ event, client, logger }) => {
    if(event.channel != targetChannelId) {
        return;
    }

    try {
        await client.chat.postMessage({
            channel: event.channel,
            text: `Welcome <@${event.user}>! Enjoy your stay.`,
        });
    } catch (error) {
        logger.error("FAILED TO POST WELCOME MESSAGE O:", error);
    }
});

(async () => {
    const port = Number(process.env.PORT) || 3000;
    await app.start(port);
    app.logger.info(`Slack bot is running on port ${port}`);
})().catch((error: unknown) => {
    console.error("failed to start slack bot: ", error);
    process.exit(1);
});
