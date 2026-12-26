import { App } from "@slack/bolt";
import { config } from "dotenv";

// do stuff
// todo: add welcome message ✅
// todo: add a coin flip & custom slash command ✅
// todo: add specific message reply ✅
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

app.command("/earthflip", async ({ command, ack, respond, logger }) => {
    await ack();

    const result = Math.random() < 0.5 ? "HEADS" : "TAILS";

    try {
        await respond({
            response_type: "in_channel",
            text: `<@${command.user_id}> flipped a coin and got *${result}*!`,
        });
    } catch(error) {
        logger.error("failed to post coin flip result sorry O;", error);
    }
});

app.message(/\bgoodboy\b/i, async ({ message, say, client, logger }) => {
    if(message.subtype !== undefined)
    {
        return;
    }

    try {
        await say("I am a good boy 🐶🐕");

        await client.reactions.add({
            channel: message.channel,
            timestamp: message.ts,
            name: "bone",
        });
    } catch(error) {
        logger.error("failed to handle goodboy message", error);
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
