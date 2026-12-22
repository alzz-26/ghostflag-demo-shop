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

## License

[MIT](LICENSE)
