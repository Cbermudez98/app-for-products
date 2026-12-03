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
| [Architecture](#architecture) | [C4 diagrams](#c4-diagrams), [hexagonal API](#api-hexagonal), [Railway Oriented Programming](#railway-oriented-programming) and the [front](#front) |
| [Background jobs and shipping](#background-jobs-and-shipping) | Payment validation and the simulated carrier, in the same Lambda |
| [Tests and coverage](#tests-and-coverage) | Unit test coverage and the [integration tests](#integration-tests) |
| [Security](#security) | Headers, CORS, rate limit, validation and secrets |
| [Infrastructure](#infrastructure) | The DevOps diagram, the AWS stack and the Terraform modules |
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
- **[Event-driven shipping](#background-jobs-and-shipping):** an EventBridge schedule validates every payment and starts the shipment of the approved ones, and a simulated carrier moves them through SQS, both handled by the same Lambda as the API.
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
docs/        Architecture diagrams (editable .drawio.svg files)
```

## Purchase flow

1. **Products.** The home page lists the products with their price and the units still available.
2. **Checkout.** The customer fills in their contact and delivery details and the card, and accepts the gateway terms and the personal data policy.
3. **Card tokenization.** The browser encrypts the card and sends it straight to the gateway, which returns a token. The card number never reaches our API.
4. **Summary.** A backdrop shows the product amount, the base fee, the delivery fee and the total.
5. **Payment.** The front sends the token to `POST /transactions`. The API stores a `PENDING` transaction, reserves one unit and charges the card.
6. **Result.** Every minute a scheduled job asks the gateway for the result. When the payment is approved, the API discounts the stock, assigns the delivery and starts the shipment. When it is declined, or the gateway gives no result in 5 minutes, the unit goes back to the available stock. The front follows the transaction until it leaves `PENDING`.
7. **Shipping.** A simulated carrier picks up the package, takes it on the road and delivers it, one step every minute. The purchase shows the tracking history, the carrier, the driver and the estimated date.
8. **My purchases.** Every purchase made on the device is listed, with its status, delivery tracking and buyer.

If the browser is closed in the middle of a payment, the front restores it from `localStorage` and keeps following it. It saves the customer form and the transaction id, never card data, and the saved progress expires after 30 minutes.

```mermaid
sequenceDiagram
    actor C as Customer
    participant F as Front
    participant G as Payment gateway
    participant A as API
    participant S as Secrets Manager
    participant D as Postgres
    participant Q as SQS

    C->>F: Product, customer, delivery and card
    F->>G: Encrypted card
    G-->>F: Card token
    F->>A: POST /transactions (card token)
    A->>D: Customer, delivery and PENDING transaction (holds one unit)
    opt Keys older than 5 minutes
        A->>S: Gateway keys
    end
    A->>G: Charge the total, signed with the integrity secret
    A-->>F: Transaction PENDING
    loop Every minute, for up to 5 minutes
        A->>G: Scheduler asks for the payment status
    end
    A->>D: APPROVED: stock - 1, delivery ASSIGNED
    A->>Q: First shipping step
    loop Until it is not PENDING
        F->>A: GET /transactions/:id
    end
    F-->>C: Result and delivery tracking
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
| GET | `/transactions/:id/delivery` | Get the delivery of a transaction, with its carrier and tracking history |

The full contract, with request and response schemas, is in [Swagger](https://a03pfvtuuk.execute-api.us-east-1.amazonaws.com/prod/api/docs).

`POST /transactions` is idempotent: the front generates the transaction uuid, so retrying the same request never charges the card twice.

## Data model

```mermaid
erDiagram
    PRODUCTS ||--o{ TRANSACTIONS : "is bought in"
    CUSTOMERS ||--o{ TRANSACTIONS : places
    TRANSACTIONS ||--|| DELIVERIES : has
    PRODUCTS ||--o{ DELIVERIES : ships
    DELIVERIES ||--|{ DELIVERY_EVENTS : records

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
        varchar carrier_company
        varchar tracking_number
        varchar driver_name
        varchar vehicle_plate
        timestamptz estimated_delivery_at
        timestamptz updated_at
    }
    DELIVERY_EVENTS {
        uuid uuid PK
        uuid delivery_uuid FK
        varchar status
        timestamptz occurred_at
    }
```

- **Transaction status:** `PENDING`, `APPROVED`, `DECLINED`, `VOIDED`, `ERROR`.
- **Delivery status:** `PENDING`, `ASSIGNED`, `PICKED_UP`, `IN_TRANSIT`, `DELIVERED`, `FAILED`, `CANCELLED`, `OUT_OF_STOCK`. Every change is stored in `delivery_events`, which is the tracking history.
- **Money:** amounts are stored in cents as `bigint`, so there are no rounding errors.
- **Constraints:** `price` and `stock` can't be negative, enforced by check constraints.
- **Available units:** a product's stock minus the units reserved by `PENDING` transactions.
- **Schema changes:** handled by TypeORM migrations in `api/src/migrations`. The 20 demo products come from a seed.

## Architecture

### C4 diagrams

The diagrams follow the [C4 model](https://c4model.com). They are `.drawio.svg` files in [`docs/diagrams`](docs/diagrams): GitHub shows them as images, and [draw.io](https://www.drawio.com) (or the Draw.io Integration extension for VS Code) opens them for editing.

**Level 1 · Context.** The store and the systems it talks to.

![C4 context diagram](docs/diagrams/c4-context.drawio.svg)

**Level 2 · Containers.** The front, the API, the database, the scheduler and the shipments queue.

![C4 container diagram](docs/diagrams/c4-container.drawio.svg)

**Level 3 · Components.** The API modules and the background components that run in the same Lambda.

![C4 component diagram](docs/diagrams/c4-component.drawio.svg)

The carrier is drawn as an external system, as it would be in a real product. In this project it is [simulated with faker](#background-jobs-and-shipping) inside the API.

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

## Background jobs and shipping

The API, the payment validation and the simulated carrier run in **the same Lambda function**. The handler looks at the event it receives and routes it:

```mermaid
flowchart LR
    AGW[API Gateway] -->|HTTP request| L
    EB[EventBridge<br/>every minute] -->|Scheduled Event| L
    Q[SQS shipments<br/>delayed messages] -->|batch of steps| L
    L{Lambda handler} --> HTTP[Nest HTTP app]
    L --> JOBS[Scheduled jobs]
    L --> CONSUMER[Shipment consumer]
    JOBS -->|approved payment| Q
    CONSUMER -->|next step| Q
    Q -->|3 failed attempts| DLQ[(Dead-letter queue)]
```

The API never waits for the gateway in the background and has no timers: **the scheduler is the only place that decides the result of a payment and starts a shipment.**

1. **Payment.** `POST /transactions` charges the card and leaves the transaction `PENDING`, even if the gateway already answered. A rejected request ends in `ERROR` right away.
2. **Validation.** Every minute EventBridge runs `TransactionSyncService`, which asks the gateway for each `PENDING` payment:
   - **Approved:** the transaction becomes `APPROVED`, one unit leaves the stock, the delivery becomes `ASSIGNED` and the first shipping step is sent to SQS.
   - **Declined, voided or failed:** the transaction is closed and its reserved unit is available again.
   - **No result after 5 minutes:** the sandbox can take very long, so the transaction ends in `ERROR` and its unit is available again. It is not checked again.
3. **Shipping.** Each SQS message moves the delivery one step (`ASSIGNED` → `PICKED_UP` → `IN_TRANSIT` → `DELIVERED`, one minute apart) and sends the next one. On pick-up, [faker](https://fakerjs.dev) assigns a carrier, a tracking number, a driver, a plate and an estimated date.
4. **Stalled shipments.** The whole trip takes about 3 minutes. If a delivery doesn't move for 5 minutes, `StalledShipmentsJob` marks it `FAILED` and gives its unit back to the stock. The transaction stays `APPROVED`, because the gateway did charge the card, and the front tells the customer the money will be refunded.

Other details:

- **At-least-once delivery.** SQS may deliver a message twice, so every step is an idempotent conditional update (`... WHERE status = :from`): a repeated message, or a late one for a failed delivery, changes nothing. The consumer reports partial batch failures, so one bad message doesn't retry the whole batch, and a message that fails 3 times goes to the dead-letter queue.
- **Same code everywhere.** The jobs and the consumer call the same use cases as the API. Locally, `npm run start:scheduler` plays the role of EventBridge: it runs the same jobs every minute, and an in-memory queue replaces SQS when `SHIPMENT_QUEUE_URL` is empty.

**Why one function and not three.** One bundle, one deploy, one log group and one IAM role, and the jobs reuse the warm instances of the API. The trade-off is that they share the function's concurrency and timeout. SQS is capped with `maximum_concurrency = 2`, so a burst of shipments can never take the capacity of the API. In a bigger product I would deploy the same bundle as a second function for the background work, to scale and secure it separately.

## Tests and coverage

| Project | Tests | Statements | Branches | Functions | Lines |
|---|---|---|---|---|---|
| API | 188 | 99.65% | 91.76% | 98.57% | 99.74% |
| Front | 174 | 99.71% | 96.46% | 100% | 100% |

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
  - The database credentials and the gateway keys live in AWS Secrets Manager, never in the Lambda environment. The Lambda can read only those two secrets.
  - The API keeps the gateway keys for 5 minutes and reads them again sooner when the gateway refuses them, so a key rotation in Secrets Manager needs no deploy.
  - Nothing sensitive is committed. Gitleaks scans the whole history on every pull request.
- **Dependencies:** `npm audit` fails the CI on critical vulnerabilities.

## Infrastructure

The DevOps diagram shows the whole path of a change: the pull request and its checks, the deploy workflow, the AWS stack it provisions, and how the store users reach it.

![Architecture and integration flow](docs/diagrams/devops.drawio.svg)

Everything is created with Terraform. The state lives in an encrypted, versioned S3 bucket.

- **`terraform/modules/front`:**
  - A private S3 bucket, readable only by CloudFront through Origin Access Control.
  - A CloudFront distribution with HTTP/2 and HTTP/3, compression, SPA routing and the security headers policy.
  - A `/docs/*` behavior for the Compodoc site, with its own security headers (Compodoc needs inline scripts and styles, and embeds its graphs as same-origin SVG objects) and a CloudFront Function that serves `index.html` for folder URLs.
- **`terraform/modules/api`:**
  - A Lambda function (arm64, Node.js 24).
  - An API Gateway REST API in proxy mode (`ANY /` and `ANY /{proxy+}`), with throttling.
  - The database and payment gateway secrets, the IAM role and the log group.
  - The shipments SQS queue with its dead-letter queue, the event source mapping (batch of 5, partial batch failures, at most 2 concurrent invocations) and the EventBridge schedule of the background jobs.

The API is bundled for Lambda with esbuild into a single file (`npm run build:lambda`), which keeps the package around 17 MB.

## CI/CD

The [DevOps diagram](#infrastructure) shows both workflows, from the pull request to the integration tests.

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
2. Run the database migrations, before the new code goes live.
3. `terraform apply`.
4. Build the front with the API URL taken from the Terraform outputs, and add the Compodoc site under `/docs/`.
5. Upload both to S3. Hashed assets are cached for a year and `index.html` is never cached.
6. Invalidate CloudFront.
7. Run the [integration tests](#integration-tests) against the deployed API with newman. The JUnit report is kept as a workflow artifact.

The migrations run before `terraform apply`, so the new Lambda never meets an old schema. That only works if every migration is backward compatible, because the old code keeps serving requests for a moment against the new schema: new columns are nullable or have a default, and a column is dropped only in a later release.

The workflow needs these repository secrets:

| Secret | Used for |
|---|---|
| `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` | Terraform and the S3 upload |
| `DB_HOST`, `DB_PORT`, `DB_USERNAME`, `DB_PASSWORD`, `DB_NAME` | Database secret |
| `PAYMENT_API_URL`, `PAYMENT_PUBLIC_KEY` | API and front build |
| `PAYMENT_PUBLIC_KEY`, `PAYMENT_PRIVATE_KEY`, `PAYMENT_INTEGRITY_SECRET` | First value of the payment secret |

The payment secret takes its value from GitHub only when it is created. After that, rotate the keys in Secrets Manager (`app-for-products-prod/payment`): Terraform keeps the new value and the API picks it up within 5 minutes. The front build still reads `PAYMENT_PUBLIC_KEY` from GitHub, so update it there too when the public key changes.
| `SONAR_TOKEN` | SonarQube Cloud analysis in the CI |

## Running locally

Requirements:
- Node.js 24
- Docker, for LocalStack, which emulates AWS Secrets Manager
- A Postgres database

### API

```bash
cd api
cp .env.example .env                        # gateway URL, secret names and fees
cp .env.localstack.example .env.localstack  # Postgres connection and gateway sandbox keys
docker compose up -d --wait                 # LocalStack with the database and payment secrets
npm ci
npm run migration:run
npm run seed:products
npm run start:dev
npm run start:scheduler                     # in another terminal: payments and shipping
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

- **Simulated carrier:** the shipping steps and the carrier data are fake. A real integration would replace `FakerCarrierService` and receive the carrier updates through a webhook, keeping the same use cases.
- **Payment timeout:** a payment with no result after 5 minutes ends in `ERROR`. If the sandbox approves it later, the card stays charged without an order and needs a manual refund.
- **Failed shipments:** a delivery marked `FAILED` keeps the payment `APPROVED`. The refund is not automated.
- **Local queue:** without SQS, the in-memory queue loses its pending steps when the scheduler restarts, and those deliveries end in `FAILED` after 5 minutes.
- **Shared concurrency:** the background jobs share the Lambda with the API. See [why one function](#background-jobs-and-shipping).
