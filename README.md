# gjame-live-clock

A tiny clock that keeps phones and a TV on the same countdown.

**This is a small piece of a much bigger project.** The real product is Gjame, together with Gjavox, and its code is private. This repository holds one function we could share, plus some screenshots so you can see where it comes from.

## Why it exists

In a live quiz everyone has to see the same seconds left. Phone clocks are often wrong, so we follow the server's time instead. That works until somebody locks their phone: on iOS Safari `performance.now()` stops while the phone sleeps, and the countdown comes back late. This code notices the gap and catches up.

## How to use it

Your server needs an endpoint that returns its current time as an ISO string.

```ts
import { createServerClockAnchor, serverNowFromAnchor } from './src/index.ts';

const started = performance.now();
const { now } = await fetch('/api/time').then((r) => r.json());
const anchor = createServerClockAnchor(now, started, performance.now());

if (anchor) {
  const secondsLeft = Math.ceil((endsAt - serverNowFromAnchor(anchor)) / 1000);
}
```

`endsAt` is the end of the countdown in milliseconds, decided by the server. Take a new sample now and then, and whenever the page becomes visible again.

It has no dependencies. The tests need Node 22.18 or later:

```bash
npm test
```

## Where it comes from: Gjame

Gjame runs live quiz nights in bars and restaurants. People play from their phones, questions and mini games go up on the TV, and an AI host runs the evening. Gjavox is the side venues use to plan events and social posts.

The screenshots below come from the private project and use made-up teams.

| Lobby on the TV | A question on the TV |
| --- | --- |
| ![Lobby with QR code and teams](screenshots/lobby-tv.jpg) | ![Quiz question with four answers](screenshots/question-tv.jpg) |

| Memory | Snail race, played by shouting |
| --- | --- |
| ![Memory mini game](screenshots/mg-memory-tv.jpg) | ![Snail race mini game](screenshots/mg-lumaca-tv.jpg) |

| Podium | The question on a phone | A mini game on a phone |
| --- | --- | --- |
| ![Podium reveal](screenshots/podium-tv.jpg) | ![Question on a phone](screenshots/question-phone.jpg) | ![Team mini game on a phone](screenshots/mg-scossa-phone.jpg) |

We build Gjame and Gjavox with a lot of help from Claude, this piece included.

## License

The code is under the [MIT license](LICENSE). The screenshots, the Gjame and Gjavox names, the logo and the mascot are not: please don't reuse them.
