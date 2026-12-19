# Slack Gaming Bot

A Slack bot for gaming communities. It welcomes new channel members and includes leaderboard, challenge, and points commands.

## Commands

- `/leaderboard` - displays the top 10 users by points.
- `/challenge @user [game]` - creates a channel challenge for the selected Slack user and game.
- `/points @user 10` - adds 10 points to a user; negative whole numbers can subtract points.

Points are stored in memory and reset when the bot restarts.

## Setup

1. Create a Slack app and add a bot token with permission to post messages and receive channel events.
2. Subscribe to `member_joined_channel` and add the bot to the target channel.
3. Configure slash commands in the Slack app, using `/slack/events` as the request URL base:
   - `/leaderboard`
   - `/challenge`
   - `/points`
4. Set these values in `.env`:

```dotenv
SLACK_BOT_TOKEN=xoxb-...
SLACK_SIGNING_SECRET=...
CHANNEL_ID=C...
PORT=3000
```

Start the app and expose it with ngrok:

```powershell
npm run dev
ngrok http 3000
```

Use the ngrok HTTPS URL plus `/slack/events` for the Slack request URL. Slack slash-command Request URLs can use that same endpoint, for example `https://example.ngrok-free.app/slack/events`.
