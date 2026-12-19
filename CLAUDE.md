# 4real — notes for coding agents

- Read `docs/CONTEXT.md` first: it is the source of truth for the product (Global Citizen Passport, "Stripe for Identity"), its three levels (Institutional, Local, Individual) and the verification API shape.
- The project is at the ideation stage. Don't scaffold or build anything unless the user asks for it.
- Core principles that any build must keep: zero cloud upload of identity data; every claim signed by an issuer (no self-issued claims); AI runs on the phone, never on the chip; selective disclosure (share only the requested facts).
- First market is Japan (Katakana furigana, Prefecture → City → Ward address order, Reiwa dates, FeliCa).
- Hackathon deadline: Sun 20 Dec, 08:00. The demo is one task that works, shown in a 60–90 s video embedded in 16:9 slides.
