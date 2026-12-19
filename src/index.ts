import { App } from "@slack/bolt";
import { config } from "dotenv";

config();

const app = new App({
  token: process.env.SLACK_BOT_TOKEN!,
  signingSecret: process.env.SLACK_SIGNING_SECRET!,
});

const points = new Map<string, number>();

function addPoints(userId: string, amount: number): number {
  const newTotal = (points.get(userId) ?? 0) + amount;
  points.set(userId, newTotal);
  return newTotal;
}

app.event("member_joined_channel", async ({ event, say }) => {
  if (!process.env.CHANNEL_ID || event.channel === process.env.CHANNEL_ID) {
    await say(`Hello <@${event.user}>! Welcome to the gaming channel. Try /leaderboard, /challenge, or /points.`);
  }
});

app.command("/leaderboard", async ({ ack, respond }) => {
  await ack();

  const rankedUsers = [...points.entries()].sort((a, b) => b[1] - a[1]);
  if (rankedUsers.length === 0) {
    await respond("The leaderboard is empty. Use `/points @user 10` to add points.");
    return;
  }

  const leaderboard = rankedUsers
    .slice(0, 10)
    .map(([userId, score], index) => `${index + 1}. <@${userId}> - ${score} points`)
    .join("\n");

  await respond({
    response_type: "in_channel",
    text: `*Leaderboard*\n${leaderboard}`,
  });
});

app.command("/challenge", async ({ ack, respond, command }) => {
  await ack();

  const mention = command.text.match(/<@([A-Z0-9]+)(?:\|[^>]+)?>/);
  const opponent = mention?.[1];

  if (!opponent) {
    await respond("Usage: `/challenge @user [game]` — select a Slack user and game.");
    return;
  }

  const game = command.text
    .replace(/<@[A-Z0-9]+(?:\|[^>]+)?>/, "")
    .trim()
    .replace(/^\[|\]$/g, "")
    .trim();

  if (!game) {
    await respond("Usage: `/challenge @user [game]` — include the game name.");
    return;
  }

  await respond({
    response_type: "in_channel",
    text: `<@${command.user_id}> challenges <@${opponent}> to _${game}_! Who will win?`,
  });
});

app.command("/points", async ({ ack, respond, command }) => {
  await ack();

  const parts = command.text.trim().split(/\s+/);
  const mention = parts[0]?.match(/<@([A-Z0-9]+)(?:\|[^>]+)?>/);
  const amount = Number(parts[1]);

  if (!mention?.[1] || !Number.isFinite(amount) || !Number.isInteger(amount)) {
    await respond("Usage: `/points @user 10` (use a positive or negative whole number).");
    return;
  }

  const total = addPoints(mention[1], amount);
  await respond({
    response_type: "in_channel",
    text: `<@${mention[1]}>'s total is now ${total} points.`,
  });
});

(async () => {
  await app.start(Number(process.env.PORT) || 3000);
  app.logger.info("Your Slack bot is running!");
})();