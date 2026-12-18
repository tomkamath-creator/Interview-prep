// Tailored Resume Portfolio Project Blueprints (C# .NET 9, YARP, Security, C++20, React + TypeScript)

export const projectBlueprints = [
  {
    id: 'proj-payflow',
    badge: 'Flagship FinTech / .NET 9 + React',
    title: 'PayFlow — Idempotent Payment & Webhook Gateway',
    whyItFits: 'Turns your proprietary NPCI/CBS/YARP/Security experience into a public, runnable GitHub project that proves both .NET 9 backend mastery and React/TypeScript full-stack skills.',
    stack: ['.NET 9 Web API', 'YARP Gateway', 'EF Core + SQL/Postgres', 'React + TypeScript', 'IHttpClientFactory + Polly', 'HMAC / RSA Signatures', 'Docker'],
    architecture: `React + TS Dashboard  --->  YARP API Gateway (JWT + Rate Limit)
                                 |
          +----------------------+----------------------+
          v                                             v
  [Payment API (.NET 9)]                      [Webhook Worker (BackgroundService)]
  - Idempotency-Key check                     - Outbox Pattern polling
  - Maker-Checker approval                    - IHttpClientFactory + Polly Retry
  - RSA / AES-256 payload                     - Exponential backoff + DLQ`,
    steps: [
      { id: 'pf-1', title: 'Scaffold Solution & YARP Gateway', detail: 'Run `dotnet new sln -n PayFlow`, create `PayFlow.Gateway` (Yarp.ReverseProxy), `PayFlow.Api`, and `PayFlow.Worker`.' },
      { id: 'pf-2', title: 'Implement Idempotency Middleware', detail: 'Require `Idempotency-Key` header on POST /payments; store request hash + response in DB/Redis so retries never double-charge.' },
      { id: 'pf-3', title: 'Add Transactional Outbox + BackgroundService', detail: 'Save Payment + OutboxEvent in one EF Core transaction; have `BackgroundService` dispatch webhooks with `IHttpClientFactory` & Polly circuit breaker.' },
      { id: 'pf-4', title: 'Sign Webhooks with HMAC-SHA256 / RSA', detail: 'Sign outgoing webhook payloads with X-Signature header and build a verifier endpoint (mirrors your XML DSig/RSA work).' },
      { id: 'pf-5', title: 'Build React + TypeScript Ops Dashboard', detail: 'Create a Vite + React + TS UI showing live transaction states, retry/DLQ replay button, and maker-checker approval queue.' },
      { id: 'pf-6', title: 'Dockerize & Write Architecture README', detail: 'Add `docker-compose.yml` (API + Gateway + Postgres + UI), Swagger/Scalar docs, and an architecture diagram in README.md.' }
    ],
    resumeBullets: [
      'Architected an idempotent payment & webhook gateway in .NET 9 behind a YARP API gateway with JWT auth, rate limiting, and a React + TypeScript operations dashboard.',
      'Implemented the Transactional Outbox pattern with a scoped BackgroundService and IHttpClientFactory + Polly resilience policies, preventing duplicate payouts and socket exhaustion.',
      'Secured webhook payloads with HMAC-SHA256/RSA signatures and automated dead-letter queue (DLQ) replay for failed downstream callbacks.'
    ],
    interviewQuestions: [
      'How does your Idempotency-Key handle two concurrent requests with the exact same key?',
      'Why use the Transactional Outbox pattern instead of calling the webhook directly inside the POST handler?',
      'How does IHttpClientFactory prevent socket exhaustion compared to `new HttpClient()`?'
    ]
  },
  {
    id: 'proj-ledgerstream',
    badge: 'Wells Fargo / Enterprise .NET 9 + SQL',
    title: 'LedgerStream — Real-Time Banking Reconciliation & Audit Microservice',
    whyItFits: 'Built 100% for Tier-1 Banking (.NET 9 + SQL Server/Oracle + EF Core + React). Showcases high-volume batch reconciliation, SQL window functions, optimistic concurrency, and zero-downtime audit trails.',
    stack: ['.NET 9 Web API', 'SQL Server / Oracle', 'EF Core + Dapper', 'React + TypeScript', 'Polly + Serilog', 'xUnit'],
    architecture: `React + TS Recon Dashboard  --->  .NET 9 Recon API (JWT + Role-Based Auth)
                                        |
        +-------------------------------+-------------------------------+
        v                                                               v
[Dapper Bulk Recon Engine]                                    [SQL Server / Oracle]
- Window Functions (LAG/ROW_NUMBER)                           - Partitioned Ledger Table
- Optimistic Concurrency (RowVersion)                         - Covering Indexes + Audit Log`,
    steps: [
      { id: 'ls-1', title: 'Design Partitioned Ledger & Audit Schema', detail: 'Create Accounts, LedgerEntries (with RowVersion), and ReconExceptions tables with covering indexes.' },
      { id: 'ls-2', title: 'Build High-Speed Dapper + SQL Window Query', detail: 'Detect duplicate or missing settlement entries using `ROW_NUMBER()` and `LAG()` over partitioned batches.' },
      { id: 'ls-3', title: 'Add Optimistic Concurrency & Deadlock Retry', detail: 'Handle `DbUpdateConcurrencyException` and transient SQL deadlocks cleanly with Polly retry policies.' },
      { id: 'ls-4', title: 'Create React + TS Exception Resolution UI', detail: 'Display mismatched transactions, maker-checker resolve actions, and exportable CSV/audit reports.' }
    ],
    resumeBullets: [
      'Built a .NET 9 banking reconciliation microservice using Dapper, EF Core, and SQL window functions (ROW_NUMBER, LAG) to detect settlement discrepancies across high-volume batches.',
      'Implemented optimistic concurrency control (RowVersion), covering indexes, and Polly transient-fault retries, paired with a React + TypeScript maker-checker dashboard.'
    ],
    interviewQuestions: [
      'How does Optimistic Concurrency (`RowVersion`) work vs Pessimistic Locking (`UPDLOCK`/`SERIALIZABLE`) in banking?',
      'Why combine EF Core (for writes/migrations) with Dapper (for heavy reporting/reconciliation queries)?'
    ]
  },
  {
    id: 'proj-audit-vault',
    badge: 'Security & Clean Architecture (.NET 9)',
    title: 'VaultGuard — Field-Level Encryption & Audit Trail Library (NuGet + Demo API)',
    whyItFits: 'Directly leverages your AES-256-CBC, RSA, and VAPT security experience into a clean, reusable open-source NuGet package & demo.',
    stack: ['.NET 9 Class Library', 'EF Core ValueConverters', 'AES-256-GCM / RSA', 'xUnit + BenchmarkDotNet'],
    architecture: `EF Core Entity  --->  [EncryptedValueConverter]  --->  AES-256-GCM + Key Versioning
                           |
                     [AuditInterceptor]  --->  Immutable AuditLog Table (Old/New JSON diff)`,
    steps: [
      { id: 'vg-1', title: 'Create EF Core ValueConverter for AES-256-GCM', detail: 'Automatically encrypts `[Encrypted]` string properties (PAN/Aadhaar) before DB write and decrypts on read.' },
      { id: 'vg-2', title: 'Add EF Core SaveChangesInterceptor for Audit Logs', detail: 'Capture Added/Modified/Deleted entity diffs with UserId and CorrelationId automatically.' },
      { id: 'vg-3', title: 'Write xUnit Tests & BenchmarkDotNet', detail: 'Test key rotation, tamper detection (GCM auth tag), and measure encryption overhead.' }
    ],
    resumeBullets: [
      'Published a .NET 9 EF Core security library providing transparent AES-256-GCM field-level encryption and automated SaveChangesInterceptor audit logging.',
      'Verified tamper resistance and zero-plaintext-leakage with xUnit integration tests and BenchmarkDotNet performance profiling.'
    ],
    interviewQuestions: [
      'Why prefer AES-256-GCM over AES-256-CBC for new systems?',
      'How do you handle key rotation without breaking existing encrypted rows in the database?'
    ]
  }
];
