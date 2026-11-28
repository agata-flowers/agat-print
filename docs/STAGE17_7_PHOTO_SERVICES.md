# Stage 17.7 — Photo Services UX & AI Workflow Prototype

Stage 17.7 changes only the browser prototype for **ID photo services**. It
does not change the approved marketplace home, NestJS API, database, or
production state machines.

## Routes

- `/marketplace/photo-services` — format selection;
- `/marketplace/photo-services/visa` — demonstrative visa destination profile;
- `/marketplace/photo-services/custom` — validated custom/full-length format;
- `/marketplace/photo-services/upload` — in-memory file/camera capture;
- `/marketplace/photo-services/processing` — local simulation only;
- `/marketplace/photo-services/review` — before/after and approval;
- `/marketplace/photo-services/package` — package, price and cart;
- `/marketplace/photo-services/assignment` — existing deterministic studio
  assignment simulation.

## Privacy and truthfulness

Photos are held only in React memory as a data URL and are never written to
`localStorage`, sent to an API, or sent to an external AI service. Reloading a
later step returns the customer to upload with an explicit recovery message.
The prototype does not alter facial features. AI processing, compliance
checks, tariffs, checkout and studio assignment are explicitly demonstrative.

Every visa/document profile carries an unverified marker, source description,
and review date. Production must replace these profiles only after verification
against an authoritative source.

Customer-visible copy is complete in exactly `uz`, `ru`, and `en`. Domain and
cart discriminators remain language-independent.
