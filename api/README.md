# API

NestJS API of the store: products, card payments, customers and deliveries.

See the [main README](../README.md) for the architecture, the endpoints, the data model and how to run it locally.

| Command | Description |
|---|---|
| `npm run start:dev` | Start the API on http://localhost:3000/api/v1 |
| `npm run test:cov` | Run the unit tests with coverage |
| `npm run migration:run` | Apply the database migrations |
| `npm run seed:products` | Insert the demo products |
| `npm run build:lambda` | Bundle the API for AWS Lambda into `.lambda/` |
| `npm run docs:serve` | Generate the code documentation with Compodoc and serve it on http://localhost:8080 |
