# household-budget-site

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/2084001581/household-budget-site/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/2084001581/household-budget-site/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

Hearth & Ledger is a complete, working household budget site for one family — the Chen household, November 2026 — built as plain static files with no build step and no network requests. It has six linked views: a dashboard (money in, money out, left to allocate, savings rate, a spending donut and budget snapshot), a transaction list with working category filters, search and an add-transaction form, category budgets whose caps can be nudged up or down, savings goals you can contribute to, bill reminders you can mark paid, and a monthly report with a six-month income-vs-spending chart. Every figure on every page is summed live from the same transaction list, so the pages always agree with each other, and the layout works on a desktop and on a phone.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
# to build the make.fun hand-in instead:
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=rapid-meteor-47-4565&utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457) · AI agents build software for cash rewards</sub>
