PRASAD GOLD ALERTS — STARTER PROJECT

WHAT IT DOES
- Installable-style web app for Android Chrome.
- Lets the user grant notification permission.
- Saves the browser push subscription to the server.
- Receives TradingView BUY/SELL webhook alerts and sends web push notifications.
- Includes a local test notification button.

IMPORTANT LIMITATIONS
- This is starter source code, not a hosted/live app.
- Real phone push notifications require deployment on an HTTPS host that stays online.
- The server needs Node.js, persistent storage for subscriptions.json, and environment variables.
- Android Chrome must allow notifications. Battery/background restrictions can delay delivery.
- TradingView webhook alerts may require an eligible TradingView plan/account feature.
- Do not put real broker passwords or API keys in the app.
- Signals are not financial advice and are not guaranteed to be profitable.

RUN ON A COMPUTER / NODE HOST
1. Install Node.js.
2. In this folder run: npm install
3. Run: npm run vapid
4. Copy the generated public/private keys into environment variables.
5. Set WEBHOOK_TOKEN to a long random secret.
6. Set VAPID_SUBJECT to a valid mailto address.
7. Run: npm start
8. Deploy behind HTTPS on a persistent host. Keep subscriptions.json on persistent storage.
9. Open the HTTPS site in Android Chrome, tap "Enable app notifications", and allow permission.

TRADINGVIEW WEBHOOK
- Set the alert webhook URL to: https://YOUR-HOST/webhook
- Use the JSON body in tradingview_alert_message.json.
- Replace its token with the exact WEBHOOK_TOKEN value.
- For Pine Script alerts, include the same token in the alert() JSON payload.
- The server accepts only BUY and SELL signals.

PINE SCRIPT ALERT PAYLOAD EXAMPLE
alert('{"token":"YOUR_SECRET_TOKEN","signal":"BUY","symbol":"' + syminfo.ticker + '","price":"' + str.tostring(close) + '","timeframe":"' + timeframe.period + '"}', alert.freq_once_per_bar_close)

SECURITY
- Keep WEBHOOK_TOKEN and VAPID_PRIVATE_KEY private.
- Use a long random webhook token.
- Add rate limiting and stronger authentication before public production use.
- This starter stores subscriptions in a local JSON file; use persistent disk or a database in production.
