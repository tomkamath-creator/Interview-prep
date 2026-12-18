// Questpond (YouTube) Style C# / .NET / SOLID / Design Patterns / SQL Interview Prep

export const questpondTopics = [
  {
    id: 'qp-di-lifetimes',
    category: 'ASP.NET Core & DI',
    question: 'Explain Transient vs Scoped vs Singleton in ASP.NET Core — and what is the "Captive Dependency" bug?',
    difficulty: 'Must Know',
    summary: 'Transient = new instance every time requested. Scoped = one instance per HTTP request. Singleton = one instance for the entire app lifetime.',
    deepDive: [
      'Transient: Lightweight, stateless services. Created every time `GetService()` or constructor injection asks for it.',
      'Scoped: DbContext, Unit of Work, per-request user context. Shared across all classes within the SAME HTTP request.',
      'Singleton: Configuration, IMemoryCache, HttpClientFactory. Shared across ALL requests and threads (must be thread-safe!).',
      'Captive Dependency Bug: Injecting a Scoped service (like EF Core DbContext) into a Singleton traps the Scoped service inside the Singleton forever, causing concurrency crashes and stale data. ASP.NET Core throws an InvalidOperationException in Development mode to catch this!'
    ],
    csharp: `builder.Services.AddTransient<IEmailSender, SmtpEmailSender>();
builder.Services.AddScoped<AppDbContext>(); // 1 per HTTP request
builder.Services.AddSingleton<ICacheService, MemoryCacheService>();

// SAFE way to use a Scoped service inside a Singleton/BackgroundService:
public class Worker(IServiceScopeFactory scopeFactory) {
    public async Task RunAsync() {
        using var scope = scopeFactory.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        await db.SaveChangesAsync();
    }
}`,
    cpp: `// C++ equivalent: Explicit lifetime ownership
// Singleton -> std::shared_ptr or static Meyers' Singleton
// Scoped    -> stack-allocated object per request handler
// Transient -> std::unique_ptr created per call`
  },
  {
    id: 'qp-string-sb',
    category: 'C# & .NET Internals',
    question: 'Why is `string` immutable in C# and when does `StringBuilder` matter? (Plus C++ contrast)',
    difficulty: 'Fundamental',
    summary: 'In C#, `System.String` is immutable on the heap — every `+` concatenation in a loop allocates a brand-new string object. `StringBuilder` uses an internal mutable char buffer.',
    deepDive: [
      'Immutability makes strings thread-safe, safe as Dictionary keys (hashcode never changes), and enables string interning.',
      'In a loop of 10,000 concatenations, `s += x` creates 10,000 intermediate strings (O(n²) memory/time) and triggers Gen0/Gen2 GC.',
      'Use `StringBuilder` for dynamic loops, or `string.Create` / `Span<char>` for ultra-low-allocation formatting.',
      'C++ Contrast: `std::string` in C++ IS mutable! `s += x` in C++ appends in-place in O(1) amortized time without creating a new object.'
    ],
    csharp: `// BAD in loop: O(n^2) allocations
// string res = ""; for (int i = 0; i < 10000; i++) res += i;

// GOOD: O(n) with StringBuilder
var sb = new StringBuilder(capacity: 10000);
for (int i = 0; i < 10000; i++) sb.Append(i);
string result = sb.ToString();`,
    cpp: `// In C++, std::string is already mutable (like StringBuilder)!
std::string result;
result.reserve(10000);
for (int i = 0; i < 10000; ++i) {
    result += std::to_string(i); // Appends in-place
}`
  },
  {
    id: 'qp-dispose-finalize',
    category: 'C# & .NET Internals',
    question: 'Difference between `Dispose()` (`IDisposable`) and `Finalize()` (`~Destructor`) in .NET?',
    difficulty: 'Must Know',
    summary: '`Dispose()` is deterministic cleanup called explicitly (or via `using`) for unmanaged resources. `Finalize()` is a non-deterministic safety net called by the Garbage Collector.',
    deepDive: [
      'The .NET GC only knows how to free managed memory. It does NOT automatically close SQL connections, file handles, or OS sockets.',
      'Implement `IDisposable` and wrap usage in `using var x = ...;` so resources are released immediately when scope exits.',
      'Finalizers (`~MyClass()`) delay object reclamation by at least one extra GC cycle (promoting the object to Gen1/Gen2) and run on a dedicated Finalizer thread.',
      'Always call `GC.SuppressFinalize(this)` inside `Dispose()` if your class has a finalizer.'
    ],
    csharp: `public class DbConnectionWrapper : IDisposable {
    private bool _disposed;
    public void Dispose() {
        if (_disposed) return;
        // Free unmanaged handles here
        _disposed = true;
        GC.SuppressFinalize(this);
    }
}`,
    cpp: `// In C++, destructors (~ClassName) ARE deterministic (RAII)!
class DbConnectionWrapper {
public:
    ~DbConnectionWrapper() { /* Runs immediately when leaving scope */ }
};`
  },
  {
    id: 'qp-solid-patterns',
    category: 'SOLID & Design Patterns',
    question: 'Explain SOLID Principles + Strategy & Thread-Safe Singleton Pattern (C# & C++)',
    difficulty: 'Must Know',
    summary: 'SOLID keeps enterprise codebases testable and extensible. Strategy swaps algorithms at runtime; Singleton ensures one shared instance.',
    deepDive: [
      'S (Single Responsibility): A class should have one reason to change (separate DB persistence from email formatting).',
      'O (Open/Closed): Open for extension, closed for modification — use interfaces/Strategy instead of giant `if/else` chains.',
      'L (Liskov Substitution): Subclasses must honor base class contracts without throwing unexpected `NotImplementedException`.',
      'I (Interface Segregation): Prefer small focused interfaces (`IPrinter`, `IScanner`) over one fat `IMultiFunctionDevice`.',
      'D (Dependency Inversion): High-level modules depend on abstractions (`IPaymentGateway`), not concrete classes (`StripeGateway`).'
    ],
    csharp: `// Strategy Pattern + Dependency Inversion in C#
public interface IDiscountStrategy { decimal Apply(decimal price); }
public class VipDiscount : IDiscountStrategy { public decimal Apply(decimal p) => p * 0.8m; }

// Thread-safe Lazy<T> Singleton in C#
public sealed class AppConfig {
    private static readonly Lazy<AppConfig> _inst = new(() => new AppConfig());
    public static AppConfig Instance => _inst.Value;
    private AppConfig() { }
}`,
    cpp: `// Strategy Pattern + Thread-safe Meyers' Singleton in C++11+
struct IDiscountStrategy {
    virtual double apply(double price) const = 0;
    virtual ~IDiscountStrategy() = default;
};

class AppConfig {
public:
    static AppConfig& instance() {
        static AppConfig inst; // Guaranteed thread-safe in C++11+
        return inst;
    }
private:
    AppConfig() = default;
};`
  },
  {
    id: 'qp-middleware-filters',
    category: 'ASP.NET Core & DI',
    question: 'Middleware vs Action Filters in ASP.NET Core — when do you use which?',
    difficulty: 'Architecture',
    summary: 'Middleware runs on EVERY HTTP request in the Kestrel pipeline. Action Filters run inside MVC/Controller execution with access to ModelState and ActionArguments.',
    deepDive: [
      'Middleware: Global cross-cutting concerns — Exception handling, CORS, HTTPS redirection, Authentication, Rate Limiting, Request/Response logging.',
      'Middleware executes in a Russian-doll pipeline (`await next()`). Order in `Program.cs` matters critically (e.g., `UseAuthentication` before `UseAuthorization`).',
      'Action Filters (`IAsyncActionFilter`): Controller-specific logic — Model validation, response caching headers, per-endpoint auditing.'
    ],
    csharp: `// Custom Timing Middleware in ASP.NET Core
app.Use(async (context, next) => {
    var sw = Stopwatch.StartNew();
    await next(); // Call next middleware
    sw.Stop();
    context.Response.Headers["X-Elapsed-Ms"] = sw.ElapsedMilliseconds.ToString();
});`,
    cpp: `// Conceptually identical to Chain of Responsibility / Decorator pattern wrapping request handlers.`
  },
  {
    id: 'qp-sql-efcore',
    category: 'SQL & EF Core',
    question: 'Clustered vs Non-Clustered Index & How to Fix the EF Core N+1 Query Problem',
    difficulty: 'Must Know',
    summary: 'Clustered index sorts and stores the actual table rows (only 1 per table). Non-clustered index is a separate B-Tree pointing to the row. N+1 happens when lazy-loading child collections in a loop.',
    deepDive: [
      'Clustered Index: Usually the Primary Key (`Id`). Data pages are physically ordered by this key -> super fast range scans.',
      'Non-Clustered Index: Separate B-Tree storing indexed columns + row locator (Clustered Key). Up to 999 per table, speeds up `WHERE` / `JOIN` but slows `INSERT/UPDATE`.',
      'N+1 Problem: Fetching 50 Orders (1 query) and then accessing `order.Items` inside a `foreach` triggers 50 extra SQL queries!',
      'Fix N+1 in EF Core: Use `.Include(o => o.Items)` (Eager Loading) or `.Select(...)` projection, plus `.AsNoTracking()` for read-only queries.'
    ],
    csharp: `// BAD (N+1): var orders = db.Orders.ToList(); foreach (var o in orders) { var x = o.Items.Count; }

// GOOD: Single SQL JOIN / SplitQuery + AsNoTracking for read-only speed
var orders = await db.Orders
    .AsNoTracking()
    .Include(o => o.Items)
    .Where(o => o.CreatedAt >= DateTime.UtcNow.AddDays(-7))
    .ToListAsync(ct);`,
    cpp: `// SQL Tip: Use EXPLAIN / Execution Plan to check for "Index Seek" vs "Table Scan".
// Always index foreign keys and columns used in JOIN / WHERE / ORDER BY.`
  },
  {
    id: 'qp-gc-generations',
    category: 'C# & .NET Internals',
    question: 'How does the .NET Garbage Collector (Gen 0, Gen 1, Gen 2, LOH) work?',
    difficulty: 'Must Know',
    summary: 'The .NET GC uses a generational Mark-Sweep-Compact model. Short-lived objects die in Gen 0; survivors promote to Gen 1 -> Gen 2. Objects >= 85,000 bytes go straight to the Large Object Heap (LOH).',
    deepDive: [
      'Gen 0: Very fast, frequent collections for newly allocated small objects (HTTP request DTOs, temporary lists).',
      'Gen 1: Buffer zone between short-lived Gen 0 and long-lived Gen 2.',
      'Gen 2: Full GC (expensive!). Holds Singletons, static caches, and long-lived objects.',
      'LOH (Large Object Heap): Objects >= 85 KB (large byte[], buffers). Not compacted by default to avoid copying huge memory blocks — use `ArrayPool<byte>.Shared` to avoid LOH fragmentation!'
    ],
    csharp: `// Avoid LOH allocations by renting reusable buffers from ArrayPool<T>
byte[] buffer = ArrayPool<byte>.Shared.Rent(100_000);
try {
    // Use buffer...
} finally {
    ArrayPool<byte>.Shared.Return(buffer);
}`,
    cpp: `// C++ has no GC: memory is managed deterministically via stack allocation, RAII, and custom arena/pool allocators.`
  },
  {
    id: 'qp-ref-out-in-boxing',
    category: 'C# & .NET Internals',
    question: 'Explain `ref` vs `out` vs `in` and Boxing vs Unboxing in C#',
    difficulty: 'Fundamental',
    summary: '`ref` passes a variable by reference (must be initialized before). `out` passes by reference for output (must be assigned inside). `in` is a read-only reference. Boxing wraps a value type onto the heap as `object`.',
    deepDive: [
      'Boxing: `int x = 42; object o = x;` allocates a heap wrapper and copies 42 into it. Unboxing `(int)o` checks the type and copies it back.',
      'Avoid boxing in hot loops by using generic collections (`List<int>`, `Dictionary<int, T>`) instead of `ArrayList` or non-generic interfaces.',
      '`in` keyword: Passes large structs by reference without copying AND prevents the method from modifying them.'
    ],
    csharp: `public static bool TryParsePositive(string s, out int result) {
    if (int.TryParse(s, out result) && result > 0) return true;
    result = 0;
    return false;
}`,
    cpp: `// C++ equivalents:
// ref -> T&
// in  -> const T&
// out -> return std::optional<T> or struct (preferred in modern C++!)`
  },
  {
    id: 'qp-cqrs-clean-arch',
    category: 'ASP.NET Core & DI',
    question: 'What is Clean Architecture & CQRS (Command Query Responsibility Segregation) in .NET?',
    difficulty: 'Architecture',
    summary: 'Clean Architecture points all dependencies inward toward the Domain/Core layer. CQRS separates Read operations (Queries) from Write operations (Commands) so each can be optimized independently.',
    deepDive: [
      'Layers: Domain (Entities, Value Objects, zero dependencies) <- Application (Use Cases, Interfaces, MediatR handlers) <- Infrastructure (EF Core, SMTP, Redis) & Presentation (Controllers/Minimal APIs).',
      'Commands mutate state (validated via FluentValidation, wrapped in DB transaction).',
      'Queries only read state (use `.AsNoTracking()`, Dapper, or read replicas for maximum speed).'
    ],
    csharp: `// CQRS Query vs Command separation
public record GetOrderByIdQuery(int Id) : IRequest<OrderDto?>;
public record CreateOrderCommand(int CustomerId, List<OrderItemDto> Items) : IRequest<int>;`,
    cpp: `// Same architectural boundary applies in C++: Core domain depends only on pure interfaces, never on SQL/HTTP libraries.`
  },
  {
    id: 'qp-sql-cte-isolation',
    category: 'SQL & EF Core',
    question: 'CTE vs Temp Table (`#temp`) and SQL Transaction Isolation Levels',
    difficulty: 'Architecture',
    summary: 'A CTE (`WITH ...`) is an inline, single-statement named query (great for recursion & readability). A `#TempTable` is materialized in `tempdb` and can be indexed. Isolation levels trade consistency for concurrency.',
    deepDive: [
      'CTE: Exists only for the single query immediately following it; cannot be indexed.',
      'Temp Table (`#Orders`): Persists for the session/scope, supports indexes and statistics — much faster for multi-step joins on large datasets.',
      'Isolation Levels: Read Uncommitted (dirty reads) -> Read Committed (default in SQL Server) -> Repeatable Read -> Serializable (strictest) -> Snapshot / RCSI (readers don’t block writers!).'
    ],
    csharp: `// Using explicit IsolationLevel in EF Core
using var tx = await db.Database.BeginTransactionAsync(System.Data.IsolationLevel.ReadCommitted, ct);
// Perform updates...
await tx.CommitAsync(ct);`,
    cpp: `// Always keep transactions as short as possible and access tables in a consistent order to prevent SQL deadlocks.`
  },
  {
    id: 'qp-sql-window-nth',
    category: 'SQL & EF Core',
    question: 'SQL Window Functions: ROW_NUMBER vs RANK vs DENSE_RANK + Nth Highest Salary & Running Total',
    difficulty: 'Must Know',
    summary: 'ROW_NUMBER() gives unique sequential numbers (1,2,3,4). RANK() leaves gaps on ties (1,2,2,4). DENSE_RANK() has no gaps on ties (1,2,2,3) — making DENSE_RANK() ideal for Nth Highest Salary!',
    deepDive: [
      'Use `PARTITION BY DeptId ORDER BY Salary DESC` to rank within each department without collapsing rows like `GROUP BY`.',
      'Running Total: `SUM(Amount) OVER (PARTITION BY AccountId ORDER BY TxDate ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)`.',
      'Deduplicating rows: Wrap `ROW_NUMBER() OVER (PARTITION BY Email ORDER BY CreatedAt DESC) AS rn` in a CTE and delete/select `WHERE rn = 1`.',
      'LAG() / LEAD(): Compare current transaction amount with the previous transaction in the same query without a self-join!'
    ],
    csharp: `-- 2nd Highest Salary per Department (SQL Server / Oracle)
WITH Ranked AS (
    SELECT EmpName, DeptId, Salary,
           DENSE_RANK() OVER (PARTITION BY DeptId ORDER BY Salary DESC) AS rnk
    FROM Employees
)
SELECT EmpName, DeptId, Salary FROM Ranked WHERE rnk = 2;`,
    cpp: `-- Running Total per Bank Account:
SELECT AccountId, TxDate, Amount,
       SUM(Amount) OVER (PARTITION BY AccountId ORDER BY TxDate) AS RunningBalance
FROM LedgerEntries;`
  },
  {
    id: 'qp-sql-deadlocks-tuning',
    category: 'SQL & EF Core',
    question: 'How do you diagnose a slow SQL query & prevent Deadlocks in Banking Systems? (Wells Fargo Favorite)',
    difficulty: 'Architecture',
    summary: 'Check the Execution Plan for Table/Index Scans, Key Lookups, and missing Covering Indexes (`INCLUDE`). Prevent deadlocks by locking resources in a consistent order, keeping transactions short, and enabling RCSI.',
    deepDive: [
      'Index Seek vs Table Scan: Seek jumps directly via B-Tree; Scan reads the entire table/index. Avoid non-SARGable predicates like `WHERE YEAR(CreatedAt) = 2026` — use `CreatedAt >= "2026-01-01" AND CreatedAt < "2027-01-01"`.',
      'Covering Index: `CREATE INDEX IX_Orders_Cust ON Orders(CustomerId) INCLUDE (Total, Status)` eliminates expensive Key Lookups back to the Clustered Index.',
      'Deadlock Prevention: Always update Account A before Account B (e.g. `ORDER BY AccountId ASC`), keep HTTP calls OUTSIDE DB transactions, and use `READ_COMMITTED_SNAPSHOT` (RCSI) so readers don’t block writers.'
    ],
    csharp: `// EF Core: Optimistic Concurrency with [Timestamp] / IsRowVersion()
public class Account {
    public int Id { get; set; }
    public decimal Balance { get; set; }
    [Timestamp] public byte[] RowVersion { get; set; } = default!;
}
// Catch DbUpdateConcurrencyException and retry or return 409 Conflict!`,
    cpp: `-- Non-SARGable (BAD - causes Index Scan): WHERE UPPER(Status) = 'PAID'
-- SARGable (GOOD - uses Index Seek):      WHERE Status = 'PAID'`
  },
  {
    id: 'qp-wells-banking-sd',
    category: 'Wells Fargo & Banking Prep',
    question: 'Wells Fargo System Design: How do you design an Idempotent Payment / Settlement API with Zero Double-Debit?',
    difficulty: 'Architecture',
    summary: 'Combine a unique `Idempotency-Key` constraint in SQL/Redis, Optimistic Concurrency (`RowVersion`) on account balances, and the Transactional Outbox Pattern for downstream webhooks/Kafka.',
    deepDive: [
      '1. Client sends `Idempotency-Key: uuid` header. Server checks `IdempotencyRecords` table/Redis: if already processed, return the exact cached HTTP response.',
      '2. Inside ONE DB transaction: debit account (`WHERE Balance >= @amt AND RowVersion = @rv`), insert LedgerEntry, insert OutboxMessage.',
      '3. A separate `BackgroundService` polls `OutboxMessages` and dispatches via `IHttpClientFactory` + Polly (retry with exponential backoff + jitter + circuit breaker).',
      '4. Never hold a DB transaction open while calling an external bank/NPCI HTTP API!'
    ],
    csharp: `// Polly + IHttpClientFactory resilience in .NET 8/9
builder.Services.AddHttpClient("NpciClient", c => c.BaseAddress = new Uri("https://npci.example"))
    .AddStandardResilienceHandler(); // Built-in Retry, Circuit Breaker & Timeout in .NET 8+!`,
    cpp: `// Key Banking Interview Rule: Never use float/double for money! Always use C# 'decimal' (128-bit) or SQL DECIMAL(18,2).`
  },
  {
    id: 'qp-wells-multithreading',
    category: 'Wells Fargo & Banking Prep',
    question: 'Task.WhenAll vs Parallel.ForEachAsync vs ConcurrentDictionary & ThreadPool Starvation',
    difficulty: 'Must Know',
    summary: 'Use `Task.WhenAll` for concurrent I/O tasks, `Parallel.ForEachAsync` when you need bounded concurrency (`MaxDegreeOfParallelism`), and `ConcurrentDictionary` for thread-safe in-memory state.',
    deepDive: [
      'ThreadPool Starvation: Calling `.Result` or `.Wait()` on a `Task` blocks a ThreadPool thread while waiting for an async continuation that itself needs a ThreadPool thread -> app freezes under load!',
      '`Parallel.ForEachAsync`: Ideal for calling 3 bank APIs or processing 1,000 records with `MaxDegreeOfParallelism = 10` so you don’t overwhelm downstream SQL/HTTP.',
      '`ConcurrentDictionary.GetOrAdd(key, factory)`: Note that `factory` can run twice under race conditions — wrap with `Lazy<T>` if the factory is expensive!'
    ],
    csharp: `// Bounded async batch processing in .NET 6/8/9
await Parallel.ForEachAsync(batchItems,
    new ParallelOptions { MaxDegreeOfParallelism = 8, CancellationToken = ct },
    async (item, token) => {
        await ProcessItemAsync(item, token);
    });`,
    cpp: `// Always pass CancellationToken down the entire call chain so aborted HTTP requests stop wasted DB/CPU work immediately.`
  }
];
