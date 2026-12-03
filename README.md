# App for Products

An online store where a customer picks a product, enters their delivery details and pays with a credit card through a payment gateway sandbox. The project has a React SPA, a NestJS API and the AWS infrastructure to run both, all in this repository.

## Contents

| Section | What you will find |
|---|---|
| [Live demo](#live-demo) | Links to the store, the API, Swagger and Compodoc |
| [Beyond the requirements](#beyond-the-requirements) | What the project adds on top of the cloud deployment |
| [Repository layout](#repository-layout) | What each folder holds |
| [Purchase flow](#purchase-flow) | The steps of a purchase, from the product to the payment result |
| [API](#api) | The endpoints |
| [Data model](#data-model) | Tables, statuses and amounts |
| [Architecture](#architecture) | [Hexagonal API](#api-hexagonal), [Railway Oriented Programming](#railway-oriented-programming) and the [front](#front) |
| [Tests and coverage](#tests-and-coverage) | Unit test coverage and the [integration tests](#integration-tests) |
| [Security](#security) | Headers, CORS, rate limit, validation and secrets |
| [Infrastructure](#infrastructure) | The AWS stack and the Terraform modules |
| [CI/CD](#cicd) | [Continuous integration](#continuous-integration) and [deployment](#deployment) |
| [Running locally](#running-locally) | How to run the [API](#api-1) and the [front](#front-1) |
| [Known limitations](#known-limitations) | What is still pending |

## Live demo

| | URL |
|---|---|
| Store | https://d3q5paggiv7umf.cloudfront.net |
| API | https://a03pfvtuuk.execute-api.us-east-1.amazonaws.com/prod/api/v1 |
| API docs (Swagger) | https://a03pfvtuuk.execute-api.us-east-1.amazonaws.com/prod/api/docs |
| API code docs (Compodoc) | https://d3q5paggiv7umf.cloudfront.net/docs/ |

Use the gateway sandbox test cards to pay. No real money is charged.

> [!NOTE]
> The Compodoc site is published only to make the review of this technical test easier: it lets you browse the modules, controllers, providers and entities of the API without cloning the repository. Exposing the internal documentation of a service is not a good practice in a real product. This AWS deployment, including the documentation, will be removed some time after the technical test ends.

## Beyond the requirements

The technical test asked only for the app deployed to a cloud provider. On top of that, the project adds a DevOps setup closer to a real product:

- **[CI](#continuous-integration) on every pull request:** tests with a minimum coverage, `npm audit`, Gitleaks and the SonarQube Cloud quality gate. A ruleset blocks the merge to `main` unless every check passes.
- **[Continuous deployment](#deployment) on every merge to `main`:** Terraform, the Lambda bundle, the S3 upload and the CloudFront invalidation, with no manual step.
- **Infrastructure as code:** the whole AWS stack is written in [Terraform](#infrastructure) modules, with a remote, encrypted state.
- **[Integration tests](#integration-tests) after each deploy:** a Postman collection run with newman against the deployed API.
- **Published documentation:** [Swagger](https://a03pfvtuuk.execute-api.us-east-1.amazonaws.com/prod/api/docs) for the API contract and [Compodoc](https://d3q5paggiv7umf.cloudfront.net/docs/) for the code.
- **[Security hardening](#security):** security headers, CORS, rate limiting, secrets in AWS Secrets Manager and input validation.

## Repository layout

```
api/         NestJS API (hexagonal architecture, TypeORM, Postgres)
front/       React + Vite SPA (Redux Toolkit, RTK Query, React Router)
terraform/   Infrastructure as code: one module for the API, one for the front
postman/     Integration tests that run against the deployed API
.github/     CI (tests, coverage, audit, secret scan, SonarQube) and deploy workflows
```

## Purchase flow

1. **Products.** The home page lists the products with their price and the units still available.
2. **Checkout.** The customer fills in their contact and delivery details and the card, and accepts the gateway terms and the personal data policy.
3. **Card tokenization.** The browser encrypts the card and sends it straight to the gateway, which returns a token. The card number never reaches our API.
4. **Summary.** A backdrop shows the product amount, the base fee, the delivery fee and the total.
5. **Payment.** The front sends the token to `POST /transactions`. The API stores a `PENDING` transaction, reserves one unit and charges the card.
6. **Result.** The front follows the transaction until it leaves `PENDING`. When the payment is approved, the API discounts the stock and assigns the delivery. When it is declined, the unit goes back to the available stock.
7. **My purchases.** Every purchase made on the device is listed, with its status, delivery and buyer.

If the browser is closed in the middle of a payment, the front restores it from `localStorage` and keeps following it. It saves the customer form and the transaction id, never card data, and the saved progress expires after 30 minutes.

```mermaid
sequenceDiagram
    actor C as Customer
    participant F as Front
    participant G as Payment gateway
    participant A as API
    participant D as Postgres

    C->>F: Product, customer, delivery and card
    F->>G: Encrypted card
    G-->>F: Card token
    F->>A: POST /transactions (card token)
    A->>D: Transaction PENDING + reserved unit
    A->>G: Charge the total
    G-->>A: Payment status
    A->>D: APPROVED: stock - 1, delivery ASSIGNED
    A-->>F: Transaction
    loop Until it is not PENDING
        F->>A: GET /transactions/:id
    end
    F-->>C: Result and delivery
```

## API

Base path: `/api/v1`. Errors follow [RFC 9457](https://www.rfc-editor.org/rfc/rfc9457) and are returned as `application/problem+json`.

| Method | Path | Description |
|---|---|---|
| GET | `/health` | Check that the API is running |
| GET | `/products` | List the products with their available units |
| GET | `/products/:id` | Get one product |
| GET | `/payments/acceptance` | Contracts the customer must accept before paying |
| GET | `/payments/encryption-key` | Key to encrypt the card before tokenizing it |
| GET | `/transactions/fees` | Fees added to every purchase |
| POST | `/transactions` | Pay a product with a tokenized card |
| GET | `/transactions/:id` | Get the status of a transaction |
| GET | `/transactions/:id/customer` | Get the buyer of a transaction, with masked email and phone |
| GET | `/transactions/:id/delivery` | Get the delivery of a transaction |

The full contract, with request and response schemas, is in [Swagger](https://a03pfvtuuk.execute-api.us-east-1.amazonaws.com/prod/api/docs).

`POST /transactions` is idempotent: the front generates the transaction uuid, so retrying the same request never charges the card twice.

## Data model

```mermaid
erDiagram
    PRODUCTS ||--o{ TRANSACTIONS : "is bought in"
    CUSTOMERS ||--o{ TRANSACTIONS : places
    TRANSACTIONS ||--|| DELIVERIES : has
    PRODUCTS ||--o{ DELIVERIES : ships

    PRODUCTS {
        uuid uuid PK
        varchar name
        text description
        numeric price
        integer stock
        text image
    }
    CUSTOMERS {
        uuid uuid PK
        varchar first_name
        varchar last_name
        varchar email
        varchar phone
    }
    TRANSACTIONS {
        uuid uuid PK
        uuid product_uuid FK
        uuid customer_uuid FK
        varchar status
        varchar gateway_id
        bigint product_amount_in_cents
        bigint base_fee_in_cents
        bigint delivery_fee_in_cents
        bigint total_in_cents
        timestamptz created_at
        timestamptz updated_at
    }
    DELIVERIES {
        uuid uuid PK
        uuid transaction_uuid FK
        uuid product_uuid FK
        varchar address
        varchar department
        varchar city
        varchar status
    }
```

- **Transaction status:** `PENDING`, `APPROVED`, `DECLINED`, `VOIDED`, `ERROR`.
- **Delivery status:** `PENDING`, `ASSIGNED`, `CANCELLED`, `OUT_OF_STOCK`.
- **Money:** amounts are stored in cents as `bigint`, so there are no rounding errors.
- **Constraints:** `price` and `stock` can't be negative, enforced by check constraints.
- **Available units:** a product's stock minus the units reserved by `PENDING` transactions.
- **Schema changes:** handled by TypeORM migrations in `api/src/migrations`. The 20 demo products come from a seed.

## Architecture

### API: hexagonal

Each business module (`products`, `transactions`, `payments`, `customers`, `deliveries`) has the same three layers:

```
modules/<module>/
├── domain/           Entities, domain errors and ports (interfaces). No framework code.
├── application/      Use cases. They depend only on domain ports.
└── infrastructure/   Controllers, DTOs, TypeORM entities and adapters that implement the ports.
```

- **Dependencies point inwards.** Use cases receive their ports through Nest injection tokens, so the database or the payment gateway can be swapped without touching the business rules.
- **Shared code:** `core` holds configuration, the database, Secrets Manager, and the global pipe, filter and interceptor. `shared` holds the base domain errors.
- **Code documentation:** [Compodoc](https://compodoc.app) generates it from the source, with the module graph, the controllers and routes, the providers and the entities. It is [published with the store](https://d3q5paggiv7umf.cloudfront.net/docs/) for the review, or run `npm run docs:serve` in `api/` and open http://localhost:8080.

### Railway Oriented Programming

The domain and application layers never throw. Every port and use case returns a `ResultAsync<T, DomainError>` from [neverthrow](https://github.com/supermacro/neverthrow), and the steps are chained with `andThen`, `map` and `orElse`. When a step fails, the rest is skipped and the error travels to the edge:

- `ResultInterceptor` unwraps the result in the controllers.
- `ProblemDetailsFilter` turns each `DomainError` into the right HTTP status and a Problem Details body.

### Front

- **State:** Redux Toolkit. RTK Query handles the API calls and the cache; slices hold the checkout, customer, history and toasts.
- **Pages:** loaded lazily by route.
- **Payment progress:** kept in `localStorage`, so a reload or a closed tab doesn't lose a payment in progress.
- **Mobile first:** designed for an iPhone SE (375 px) and up. Product images are lazy loaded with fixed dimensions to avoid layout shifts.

## Tests and coverage

| Project | Tests | Statements | Branches | Functions | Lines |
|---|---|---|---|---|---|
| API | 156 | 99.57% | 90.57% | 98.26% | 99.68% |
| Front | 163 | 99.69% | 96.19% | 100% | 100% |

Specs live next to the code they test (`*.spec.ts` / `*.spec.tsx`).

```bash
cd api && npm run test:cov
cd front && npm run test:cov
```

The CI fails a pull request if the coverage of either project drops below 85%.

### Integration tests

The [Postman collection](postman/store-api.postman_collection.json) tests the deployed API end to end: API Gateway, Lambda, the database and the payment gateway sandbox, all connected. It runs automatically after every deploy.

It covers:

- **Health and hardening:** the API is up, it sends the security headers, and CORS allows the store and rejects other origins.
- **Products:** the list and the detail, with their shape and available units, plus a missing product and an invalid id.
- **Payments:** the acceptance contracts and the public key that encrypts the card.
- **Transactions:**
  - The fees.
  - Validation of the payment request: an empty body, an invalid phone and unknown fields.
  - The status, buyer and delivery of a purchase, and their missing variants.
- **Every error:** it follows RFC 9457, and every response arrives within the time limit.

```bash
npx newman run postman/store-api.postman_collection.json -e postman/production.postman_environment.json
```

The collection never writes to the database by accident:

- **Payment requests** are skipped unless a fresh `cardToken` from the gateway sandbox is set.
- **The read requests of a purchase** are skipped unless `transactionId` is set.

## Security

- **HTTPS:** HTTPS only, enforced by CloudFront for the front and API Gateway for the API.
- **Front headers:** a CloudFront response headers policy adds:
  - `Content-Security-Policy`
  - `Strict-Transport-Security` (with preload)
  - `X-Frame-Options: DENY`
  - `X-Content-Type-Options`
  - `Referrer-Policy`
  - `Permissions-Policy`
  - `Cross-Origin-Opener-Policy`
- **API headers:** added by [helmet](https://helmetjs.github.io/).
- **CORS:** only the store origin can call the API, with `GET` and `POST` only.
- **Rate limit:** API Gateway allows 20 requests per second, with bursts of 40.
- **Input validation:** every request body and path parameter is validated (DTOs with class-validator, uuid pipes), and unknown fields are rejected.
- **Card data:** the card never reaches the API.
- **Customer data:** the API masks the customer's email and phone in its responses.
- **Secrets:**
  - The database credentials live in AWS Secrets Manager. The Lambda can read only that secret.
  - The gateway keys are deployment secrets in GitHub.
  - Nothing sensitive is committed. Gitleaks scans the whole history on every pull request.
- **Dependencies:** `npm audit` fails the CI on critical vulnerabilities.

## Infrastructure

```mermaid
flowchart LR
    U[Browser] -->|HTTPS| CF[CloudFront<br/>security headers]
    CF -->|OAC| S3[(S3 bucket<br/>private)]
    U -->|HTTPS| AGW[API Gateway REST<br/>proxy + throttling]
    AGW --> L[Lambda<br/>Node.js 24]
    L --> SM[Secrets Manager]
    L --> PG[(Postgres)]
    L --> GW[Payment gateway<br/>sandbox]
```

Everything is created with Terraform. The state lives in an encrypted, versioned S3 bucket.

- **`terraform/modules/front`:**
  - A private S3 bucket, readable only by CloudFront through Origin Access Control.
  - A CloudFront distribution with HTTP/2 and HTTP/3, compression, SPA routing and the security headers policy.
  - A `/docs/*` behavior for the Compodoc site, with its own security headers (Compodoc needs inline scripts and styles, and embeds its graphs as same-origin SVG objects) and a CloudFront Function that serves `index.html` for folder URLs.
- **`terraform/modules/api`:**
  - A Lambda function (arm64, Node.js 24).
  - An API Gateway REST API in proxy mode (`ANY /` and `ANY /{proxy+}`), with throttling.
  - The database secret, the IAM role and the log group.

The API is bundled for Lambda with esbuild into a single file (`npm run build:lambda`), which keeps the package around 17 MB.

## CI/CD

```mermaid
flowchart LR
    PR[Pull request] --> CI{CI}
    CI -->|every check passes| M[Merge to main]
    CI -->|a check fails| X[Merge blocked]
    M --> D[Deploy:<br/>Terraform, Lambda,<br/>S3 and CloudFront]
    D --> IT[Integration tests<br/>against the deployed API]
```

### Continuous integration

Every pull request runs [`.github/workflows/ci.yml`](.github/workflows/ci.yml). A new push to the same pull request cancels the previous run.

| Job | What it checks |
|---|---|
| Vulnerabilities | `npm audit` on the API and the front. It fails on critical vulnerabilities and keeps the full report as an artifact. |
| Tests | The unit tests of the API and the front, with a minimum coverage of 85%. |
| Gitleaks | Secrets committed anywhere in the history. |
| SonarQube Cloud | Code analysis with the coverage of both projects. It waits for the quality gate. |
| `ci` | Passes only if every job above passed. |

The `main` branch has a ruleset that requires the `ci` check, so nothing is merged with failing tests, low coverage, a critical vulnerability, a leaked secret or a failed quality gate.

### Deployment

Every push to `main` runs [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml):

1. Bundle the API for Lambda and generate its Compodoc documentation.
2. `terraform apply`.
3. Build the front with the API URL taken from the Terraform outputs, and add the Compodoc site under `/docs/`.
4. Upload both to S3. Hashed assets are cached for a year and `index.html` is never cached.
5. Invalidate CloudFront.
6. Run the [integration tests](#integration-tests) against the deployed API with newman. The JUnit report is kept as a workflow artifact.

The workflow needs these repository secrets:

| Secret | Used for |
|---|---|
| `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` | Terraform and the S3 upload |
| `DB_HOST`, `DB_PORT`, `DB_USERNAME`, `DB_PASSWORD`, `DB_NAME` | Database secret |
| `PAYMENT_API_URL`, `PAYMENT_PUBLIC_KEY` | API and front build |
| `PAYMENT_PRIVATE_KEY`, `PAYMENT_INTEGRITY_SECRET` | API only |
| `SONAR_TOKEN` | SonarQube Cloud analysis in the CI |

## Running locally

Requirements:
- Node.js 24
- Docker, for LocalStack, which emulates AWS Secrets Manager
- A Postgres database

### API

```bash
cd api
cp .env.example .env                        # gateway sandbox keys and fees
cp .env.localstack.example .env.localstack  # Postgres connection
docker compose up -d --wait                 # LocalStack with the database secret
npm ci
npm run migration:run
npm run seed:products
npm run start:dev
```

The API runs on http://localhost:3000/api/v1, with Swagger on http://localhost:3000/api/docs.

### Front

```bash
cd front
cp .env.example .env    # API URL and gateway sandbox URL and public key
npm ci
npm run dev
```

The store runs on http://localhost:5173.

## Known limitations

- **Pending payments in Lambda:** the API checks pending payments with an in-process timer. Lambda freezes between requests, so the timer only runs while the function is warm. A payment that stays `PENDING` gets updated the next time the front asks for it. The planned fix is a second Lambda, triggered every minute by EventBridge, that runs the same sync use case.
