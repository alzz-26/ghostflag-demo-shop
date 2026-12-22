# ghostflag-demo-shop

A small Express e-commerce service used as a testbed for automated removal of
stale feature flags. It is a demo: products, customers, payments and stock all
live in memory.

> **`flags.json` is a simulated flag-service registry export for testing.** It
> is not connected to a real flag service, and its rollout, age and ownership
> data are invented.

## Getting started

Requires Node.js 22.12 or newer.

```sh
npm install
npm test
npm run test:coverage   # writes coverage/lcov.info
npm start               # http://localhost:3000, or set PORT
```

| Method | Path                            | Purpose                        |
| ------ | ------------------------------- | ------------------------------ |
| GET    | `/health`                       | Liveness check                 |
| GET    | `/products`                     | Catalogue                      |
| GET    | `/products/:id/recommendations` | Related products               |
| GET    | `/search?q=`                    | Search by name or tag          |
| GET    | `/customers/:id/theme`          | Storefront theme               |
| POST   | `/shipping/quotes`              | Shipping price                 |
| POST   | `/orders`                       | Price, pay for and place order |

Example order body:

```json
{
  "items": [{ "productId": "mug-classic", "quantity": 2 }],
  "customerId": "cust-ada",
  "country": "US",
  "couponCode": "WELCOME10",
  "paymentToken": "tok_demo"
}
```

## Flag evaluation

`src/flags/client.js` reads `flags.json` at startup. `APP_ENV` selects `dev`,
`staging` or `prod` (the default). Segments listed in `overrides` always get the
flag. `targetingRules` is empty for every flag and is not evaluated.
`INVOICE_COMPAT_MODE=v1` keeps invoices on the v1 contract.

## Removal scenarios

Flags are listed by number only. Full IDs are left out on purpose so that this
file does not show up as a reference when a tool searches non-JS files.

A flag is eligible when it is a `release` flag, has the same rollout in every
environment, has not changed for at least 30 days, and has no targeting rules or
overrides.

| Flag | Location             | Expected outcome                                            |
| ---- | -------------------- | ----------------------------------------------------------- |
| 01   | `checkout.js`        | Remove, keep the flag-on branch                             |
| 02   | `pricing.js`         | Remove, keep the flag-on branch                             |
| 03   | `shipping.js`        | Remove, keep the flag-on branch                             |
| 04   | `recommendations.js` | Remove, keep the flag-on branch                             |
| 05   | `inventory.js`       | As above, and report the reference in `config/alerts.yml`   |
| 06   | `coupons.js`         | Reverse collapse: delete the flag-on branch, keep the `else` |
| 07   | `notifications.js`   | Eligible, but **blocked**: a surviving test fails           |
| 08   | `payments.js`        | Rejected, rule 1: not a release flag                        |
| 09   | `shipping.js`        | Rejected, rule 2: environments differ                       |
| 10   | `search.js`          | Rejected, rule 3: changed too recently                      |
| 11   | `pricing.js`         | Rejected, rule 4: has overrides                             |
| 12   | `theme.js`           | Rejected, rule 5: looked up through a computed key          |

Flag 07 is the interesting one. `tests/invoice-compat.test.js` relies on the
legacy branch without naming the flag, so a reference scan does not connect the
two. The test then fails after removal, and the right response is to block the
change, not to edit the assertions.

## License

[MIT](LICENSE)
