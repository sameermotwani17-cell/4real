# 4real · Joined wordmark

The 4 crossbar continues into the r. Use public/brand/4real.svg on paper and reverse.svg on ink. Leave clear space equal to a quarter of the mark height. Use the isolated 4 in app/icon.svg below 80 px. Never mirror the name in RTL layouts.

## Interface

- Use Inter Variable locally via @fontsource-variable/inter. Keep script-specific system fallbacks for Japanese, Arabic and Devanagari. Preserve native line height and direction for translated values.
- The semantic colours live in app/globals.css. Vermilion #E8412C is reserved for graphics on #F6F2EA or #14161F. Use #AF2F1F on paper for link text. Use ink for primary buttons and white for their labels.
- Keep signed issuer evidence distinct from AI readings and self-declared fields. Show a symbol and a label for each status. Keep missing items actionable. Name the failed claim on rejection.
- Show one clear next action. Never promise a bank account or lease. The demo simulates the chip and uses a local server. The AI badge identifies saved responses.
- For a new request, show the disclosure list, offer a translation preview and ask before sharing. In the bank demo select Review translation, then Confirm and share. Cancel returns to the disclosure list.
- Keep controls at least 44 px tall. At 900 px, switch to one column and the menu button. At 560 px, stack result cells. Preserve keyboard focus rings and reduced motion.

## Local QA

Use npm ci, npm test, npm run build, then npm start. Check the home, passport toggle, institution portal, developers, setup and demo pages at 1440, 390 and 320 px. Exercise the bank check and rental sequence with saved answers before recording. Keep the demo data fictional.
