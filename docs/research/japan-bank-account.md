# Research: what a foreigner needs to open a Japanese bank account

Collected 19 Dec 2026 for the 4real prototype. Sources disagree in places, so the rule pack says "check with the bank" and labels contested points as "reported".

## Usually required
- **Residence card (在留カード).** Shows the name in the Latin alphabet, date of birth, sex, nationality/region, address in Japan, status of residence, period of stay and its expiry, work permission and the card number. Bank staff use it to check nationality, status and period of stay.
- **Registered Japanese address.** File the moving-in notice (転入届) at city hall first. Mid- to long-term residents can open a Japan Post Bank account after getting a residence card and filing that notice.
- **My Number** (card, notification letter, or a 住民票 showing it) is commonly asked for.
- **Japanese phone number:** often requested.
- **Passport:** often requested as well.

## Points that vary
- **Six-month rule.** Many major banks are reported to be harder for people in Japan under 6 months. Japan Post Bank is reported not to require 6 months, so newcomers often start there. One guide describes a 6-month condition for Japan Post's in-person route, so this is contested.
- **Hanko (seal).** Needed for some account types; for Japan Post's app route the seal is registered after opening; the no-passbook account doesn't need one.

## The katakana problem (the core of the demo)
- Forms ask for the name in full-width katakana (フリガナ) after the Latin name.
- Japan Post's online form tries to look up the katakana; when it fails, the applicant must type it by hand, and people who can't read katakana are told to ask someone for help.
- SMBC's guide also asks for address furigana in katakana.
- → 4real's local AI proposes the katakana from the signed name; code checks it is valid full-width katakana within the field length; the customer confirms it.

## Saudi documents (for the demo person)
- The 2022 Saudi passport data page is reported to show dates in both Hijri and Gregorian calendars and the name in English.
- So in the demo the Arabic name and Hijri-only date come from the Saudi national ID card; the passport supplies the Latin name.

## Sources
- Metropolis: https://metropolisjapan.com/how-to-open-a-bank-account-as-a-foreign-resident-in-japan/
- Japan Wise Life: https://japanwiselife.com/living-in-japan/bank-account/
- Zairyu Navi: https://zairyu-navi.com/en/guide/bank
- Japan Post Bank app guide: https://www.jp-bank.japanpost.jp/app/tetsuzuki/pdf/guide_en_detail.pdf
- Japan Post sample form (YNU): https://global.ynu.ac.jp/wordpress/wp-content/uploads/2022/04/japanpost_sample.pdf
- Time Out Tokyo: https://www.timeout.com/tokyo/things-to-do/how-to-open-a-japanese-bank-account
- SMBC form guide: https://www.smbc.co.jp/kojin/sougou/gaikokukinyurei/pdf/eigo.pdf
- JETRO, resident card: https://www.jetro.go.jp/usa/resident-card-in-japan.html
- Selectra, residence card: https://selectra.jp/en/life-in-japan/residence-card
- Saudi passport (Wikipedia): https://en.wikipedia.org/wiki/Saudi_passport
