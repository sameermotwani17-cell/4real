# Pitch Q&A: short, honest answers

**Do banks have to integrate before this works?**
No. Three ways in: (1) no integration: the customer's form is filled and a QR/verify page shows ✅; (2) the free portal for counters with no IT team; (3) the API for high-volume players. One API behind all three.

**Why a chip and not Apple Wallet?**
Your trust shouldn't be locked to Apple, one phone or one country. The chip moves from your old phone to your new one, works with Japan's FeliCa readers, and keeps keys in a secure element. As simple as Apple Pay, without the lock-in.

**Where is my data?**
Signed credentials and the private key live on the chip. The AI model and City Rule Packs live on the phone. They meet only for the seconds of a tap. There is no central database to hack.

**Does the AI learn my passport?**
No. The model is the same for everyone (Japan knowledge). It reads only the fields needed for one task, then forgets.

**What if the AI gets the katakana wrong?**
Code checks the output (full-width katakana, field length) and the user confirms it. The bank still verifies the signed Arabic original, and the katakana is labelled "AI, user confirmed".

**Can someone fake a credential?**
Every field is signed by its issuer. Change one character and verification fails (shown in the demo). Answers are bound to a one-time request, so they can't be replayed.

**How do you start without governments?**
E-passports already carry a government signature in their chip. Onboarding reads it over NFC, so day one needs zero government partnerships. Universities and employers are the first issuer partners.

**What if the user doesn't have everything?**
The gap check tells them what's missing, how to get it (e.g. city hall first, with the exact Japanese sentence) and what alternatives count. Anything typed by the user is marked "self-declared", never "verified".

**What's real in the prototype and what's simulated?**
Real: Ed25519 signatures, selective disclosure, tamper and replay rejection, Hijri → Japanese era conversion, the local AI running offline, the API and portal. Simulated: the chip (a button), the phone (a screen on a laptop), the issuers (demo keys), and threshold proofs are issuer-signed yes/no claims rather than zero-knowledge proofs.

**How does it scale beyond Japan?**
One base model plus a small adapter per country, and community-audited City Rule Packs per city. New country = download a small pack, not a new app.

**Business model?**
Institutions pay per verification (cheaper and safer than manual KYC and storing passports). The app is free for users; chips can be distributed through universities and employers.
