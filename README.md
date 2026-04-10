# 𝕏 Human Verification Protocol

> A gift for [@elonmusk](https://x.com/elonmusk).
> **Anonymous + Human.** No identity revealed. No data stored.

A prototype for X (Twitter) that kicks bots off the platform **without forcing anyone to deanonymize themselves**.

---

## The idea

Anonymity on X is a feature, not a bug. It should stay.
But bots are the number one enemy of any public square.

**Community-triggered, ephemeral human verification:**

1. People remain fully anonymous by default.
2. If enough users report your account as a possible bot, the **Human Verification Protocol** triggers the next time you open X.
3. You have **60 seconds** to start a live video call with a human operator.
4. The operator asks you to perform **a random physical action** (stick your phone out the window for 3 seconds, show 3 fingers with your left hand, show a blue object, pick up a book and open a random page, etc.).
5. You do it on camera. The operator confirms. Done.
6. **No name. No ID. No email. No face stored. No audio stored.** The video stream is ephemeral.
7. If you don't start the call in time, or you fail the challenges, your account gets suspended.

The challenge is intentionally random, silly, and physical — **impossible to script or pre-record for a bot**, and trivial for a real person with a webcam to complete in a few seconds.

---

## Why it works

- **Bots can't do it.** The action is chosen live by a human operator from a large catalog. No pre-trained model can comply in under 60 seconds.
- **Humans stay anonymous.** The operator never learns who you are. They only confirm a body moved in front of a camera and obeyed an instruction.
- **No surveillance.** Nothing is recorded. The stream is thrown away the moment verification ends.
- **Community-driven.** Regular users never see this flow. It only triggers when peers report an account as suspicious.
- **60 seconds.** Short enough to be a minor inconvenience for a real user, hard enough that bot farms can't automate a response in time.

---

## What's in this repo

A fully working single-page HTML/CSS/JS prototype. No build step. No backend. Open `index.html` and it runs.

| File | What it does |
|---|---|
| `index.html` | Mockup of X feed → alert modal → video call screen → result screen |
| `styles.css` | Light theme faithful to x.com (sidebars, tabs, trending panel, etc.) |
| `app.js` | Flow control, countdowns, WebRTC camera access, random challenge catalog |

---

## How to run the demo

1. Open `index.html` in any modern browser (Chrome/Edge/Firefox/Safari).
2. In the right sidebar, click **⚠ Try it: simulate bot report**.
3. The alert modal pops up with a 60-second countdown.
4. Click **🎥 Start video call now**.
5. Allow camera access when the browser asks.
6. Your live camera feed appears on the left, the animated operator on the right.
7. A random challenge appears. Do it. Click the green **✓ I completed the challenge** button.
8. After 2 successful challenges, you're verified — anonymity intact.
9. Fail or run out of time → account suspended.

> The demo still works without a camera — just click the green button to advance.

---

## Anti-evasion

- Hiding the tab during verification triggers an operator warning.
- Timer starts the moment the alert fires, not when the user clicks.
- No "dismiss" button on the alert modal.
- Verification is ephemeral: `stopCamera()` tears down the stream on exit.

---

## License

Do whatever you want with it. It's a gift.

If you're at X and want to ship it, go for it.

Built with 🤖❌ by [@gamogestionweb](https://github.com/gamogestionweb).
