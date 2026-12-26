import { App } from "@slack/bolt";
import { config } from "dotenv";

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

app.command("/wiseearth", async ({ command, ack, respond, logger }) => {
    await ack();

    const question = command.text.trim();

    try {
        if(!question) {
            await respond({
                response_type: "ephemeral",
                text: "Ask me a question!\nExample: `/wiseearth Will I become rich?`",
            });
            return;
        }

        const answers = [
            "It is certain. ✅",
            "Without a doubt. 👍",
            "Yes, definitely!",
            "You may rely on it.",
            "Most likely.",
            "Outlook good! 😎",
            "Signs point to yes.",
            "Absolutely! 🎉",
            "Ask again later. 🤔",
            "Better not tell you now.",
            "Cannot predict now.",
            "Concentrate and ask again.",
            "Reply hazy, try again.",
            "Don't count on it. 💀",
            "My sources say no.",
            "Very doubtful.",
            "Absolutely not. 😭",
            "Outlook not so good.",
            "The future says no.",
            "I'd rather not answer that. 💀",
        ];

        const answer = answers[
            Math.floor(Math.random() * answers.length)
        ];

        const safeQuestion = question
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;");

        await respond({
            response_type: "in_channel",
            text: `<@${command.user_id}> asked:\n*${safeQuestion}*\n\n ${answer}`,
        });
    } catch(error) {
        logger.error("failed to run wiseearth command", error);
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
