// Interactive Tutorials in JavaScript.info / React.dev / TypeScript Handbook / FullStackOpen style
// All examples include C# (.NET 8+) and C++ (C++20) where applicable

export const tutorialLessons = [
  {
    id: 'tut-cs-memory',
    track: 'C# & .NET',
    title: 'Memory Model: Value vs Reference, record & Span<T>',
    readMinutes: 8,
    whyItMatters: 'Understanding where data lives (Stack vs Managed Heap) prevents hidden GC pressure, boxing allocations, and mutability bugs in high-throughput .NET services.',
    sections: [
      {
        heading: '1. Value Types vs Reference Types',
        body: 'In C#, `struct` (int, DateTime, custom structs) stores its data inline — on the stack for local variables, or embedded inside an object on the heap. A `class` always allocates on the Managed Heap and passes a 64-bit reference.',
      },
      {
        heading: '2. Modern C# `record` and `Span<T>`',
        body: 'C# 9+ `record` gives value-based equality and immutability (`with` expressions). `Span<T>` (like C++20 `std::span<T>`) lets you slice arrays or strings with zero heap allocations.',
      }
    ],
    watchOut: 'Passing a large `struct` by value copies all its bytes. Use `in` (readonly reference) in C# or `const T&` in C++ for large read-only structs!',
    csharp: `// Value-based equality with record + zero-allocation slicing with Span<T>
public readonly record struct Point(double X, double Y);

public static int SumFirstThree(ReadOnlySpan<int> numbers) {
    int sum = 0;
    foreach (int n in numbers[..Math.Min(3, numbers.Length)])
        sum += n;
    return sum;
}

int[] arr = { 10, 20, 30, 40 };
int total = SumFirstThree(arr.AsSpan()); // 0 heap allocations!`,
    cpp: `// C++20 equivalent: struct (value type by default) + std::span<const int>
#include <span>
#include <numeric>

struct Point {
    double x, y;
    auto operator<=>(const Point&) const = default; // C++20 value equality
};

int sumFirstThree(std::span<const int> numbers) {
    auto slice = numbers.first(std::min<size_t>(3, numbers.size()));
    return std::accumulate(slice.begin(), slice.end(), 0);
}`,
    checkQuestion: {
      prompt: 'If a `struct` is a field inside a `class`, where is that `struct` stored in memory?',
      options: [
        'On the Stack',
        'Inline inside the class object on the Managed Heap',
        'In Static memory'
      ],
      correctIndex: 1,
      explanation: 'Value types are stored inline wherever they are declared. Inside a class, they live on the heap as part of the class instance!'
    }
  },
  {
    id: 'tut-cs-async',
    track: 'C# & .NET',
    title: 'Async/Await Internals, Task vs ValueTask & Cancellation',
    readMinutes: 10,
    whyItMatters: '`async/await` frees threads during I/O waits (DB, HTTP), scaling ASP.NET Core to thousands of concurrent requests. Blocking with `.Result` causes thread-pool starvation and deadlocks.',
    sections: [
      {
        heading: '1. State Machine & Non-Blocking I/O',
        body: 'The compiler rewrites an `async` method into a state machine. When `await` hits an incomplete `Task`, control returns to the caller and the thread is freed back to the ThreadPool.',
      },
      {
        heading: '2. `Task<T>` vs `ValueTask<T>` & `CancellationToken`',
        body: 'Use `ValueTask<T>` on hot paths that frequently complete synchronously (e.g., cache hits) to avoid allocating a `Task` object. Always accept and forward `CancellationToken` in APIs.',
      }
    ],
    watchOut: 'Never use `async void` except for UI event handlers — unhandled exceptions in `async void` crash the entire process!',
    csharp: `public async ValueTask<string> GetUserNameAsync(int id, CancellationToken ct) {
    if (_cache.TryGetValue(id, out string? name))
        return name; // Synchronous fast-path: zero Task allocation!

    using var res = await _http.GetAsync($"/users/{id}", ct);
    res.EnsureSuccessStatusCode();
    return await res.Content.ReadAsStringAsync(ct);
}`,
    cpp: `// C++20 Coroutines / std::future concept comparison
#include <future>
#include <string>

// Modern C++ async I/O typically uses Boost.Asio / C++20 coroutines,
// or std::async for task-based concurrency:
std::future<std::string> fetchUserAsync(int id) {
    return std::async(std::launch::async, [id]() {
        return "User_" + std::to_string(id);
    });
}`,
    checkQuestion: {
      prompt: 'When should you prefer `ValueTask<T>` over `Task<T>`?',
      options: [
        'Always, in every async method',
        'On hot paths where the result is often available synchronously (e.g., in-memory cache)',
        'Only when running CPU-bound work on a background thread'
      ],
      correctIndex: 1,
      explanation: 'ValueTask<T> avoids heap-allocating a Task<T> when the operation completes synchronously, but has usage restrictions (never await it twice).'
    }
  },
  {
    id: 'tut-cs-linq',
    track: 'C# & .NET',
    title: 'LINQ, Deferred Execution & IEnumerable vs IQueryable',
    readMinutes: 7,
    whyItMatters: 'Mixing up `IEnumerable<T>` and `IQueryable<T>` in Entity Framework Core is the #1 cause of accidentally loading an entire database table into RAM.',
    sections: [
      {
        heading: '1. Deferred Execution',
        body: 'LINQ operators like `.Where()` and `.Select()` do NOT execute immediately — they build a pipeline/expression tree and only run when you iterate (`foreach`, `.ToListAsync()`, `.Count()`).',
      },
      {
        heading: '2. `IEnumerable<T>` vs `IQueryable<T>`',
        body: '`IEnumerable<T>` executes filters in C# memory (LINQ to Objects). `IQueryable<T>` holds an Expression Tree that EF Core translates into SQL `WHERE` / `SELECT` clauses.',
      }
    ],
    watchOut: 'Calling `.ToList()` BEFORE `.Where()` switches from `IQueryable` to `IEnumerable` and pulls all rows from SQL Server into memory!',
    csharp: `// GOOD: IQueryable translates .Where + .Take into SQL: SELECT TOP 10 ... WHERE IsActive = 1
var topActive = await dbContext.Users
    .AsNoTracking()
    .Where(u => u.IsActive)
    .OrderByDescending(u => u.Score)
    .Take(10)
    .ToListAsync(ct);`,
    cpp: `// C++20 Ranges (std::views) also use lazy/deferred evaluation!
#include <ranges>
#include <vector>

auto topActive = users
    | std::views::filter([](const User& u) { return u.isActive; })
    | std::views::take(10); // Evaluated lazily on iteration`,
    checkQuestion: {
      prompt: 'What happens if you call `db.Orders.AsEnumerable().Where(o => o.Total > 100).ToList()`?',
      options: [
        'SQL filters Total > 100 on the database server',
        'All rows in Orders are fetched into app memory first, then filtered in C#',
        'It throws a compile-time error'
      ],
      correctIndex: 1,
      explanation: 'AsEnumerable() switches the pipeline to LINQ-to-Objects, so the SQL query has no WHERE clause and fetches the entire table.'
    }
  },
  {
    id: 'tut-cpp-raii',
    track: 'C++',
    title: 'RAII, Smart Pointers & Move Semantics (C++20)',
    readMinutes: 9,
    whyItMatters: 'Modern C++ has zero garbage collector — RAII (Resource Acquisition Is Initialization) guarantees deterministic cleanup of memory, file handles, and mutexes without leaks.',
    sections: [
      {
        heading: '1. `unique_ptr`, `shared_ptr`, and `weak_ptr`',
        body: 'Default to `std::unique_ptr<T>` (single owner, zero overhead). Use `std::shared_ptr<T>` only for shared ownership, and `std::weak_ptr<T>` to break reference cycles.',
      },
      {
        heading: '2. Move Semantics (`std::move`)',
        body: 'Instead of deep-copying a `std::vector` or `std::string`, moving transfers the internal pointer in O(1) and leaves the source in a valid empty state.',
      }
    ],
    watchOut: 'Never use raw `new` / `delete` in application code. Prefer `std::make_unique<T>()` and `std::make_shared<T>()`.',
    csharp: `// C# uses IDisposable + `using` for deterministic non-memory cleanup (RAII equivalent)
using var file = new FileStream("data.txt", FileMode.Open);
// file.Dispose() is guaranteed to run at end of scope, even on exception!`,
    cpp: `#include <memory>
#include <vector>

class Buffer {
    std::unique_ptr<int[]> data;
public:
    explicit Buffer(size_t n) : data(std::make_unique<int[]>(n)) {}
    // Automatically freed when Buffer goes out of scope!
};

void process() {
    auto b1 = std::make_unique<Buffer>(1024);
    auto b2 = std::move(b1); // Ownership transferred; b1 is now nullptr
}`,
    checkQuestion: {
      prompt: 'Which smart pointer should you use to break a circular reference between two `shared_ptr` objects?',
      options: ['std::unique_ptr', 'std::weak_ptr', 'Raw pointer with manual delete'],
      correctIndex: 1,
      explanation: 'std::weak_ptr observes a shared_ptr without incrementing the strong reference count, preventing memory leaks from cycles.'
    }
  },
  {
    id: 'tut-js-eventloop',
    track: 'JavaScript & TypeScript',
    title: 'Event Loop, Microtasks vs Macrotasks & TS Narrowing',
    readMinutes: 8,
    whyItMatters: 'Every frontend and Node.js interview tests execution order of `Promise.then` vs `setTimeout`, and TypeScript interviews test type narrowing & generics.',
    sections: [
      {
        heading: '1. Call Stack -> Microtask Queue -> Macrotask Queue',
        body: 'JavaScript runs synchronous code first, then drains ALL microtasks (`Promise.then`, `queueMicrotask`, `await` continuations) BEFORE picking a single macrotask (`setTimeout`, `setInterval`, I/O).',
      },
      {
        heading: '2. TypeScript Discriminated Unions',
        body: 'Model API states as discriminated unions (`{ status: "loading" } | { status: "ok", data: T } | { status: "error", error: string }`) so impossible states cannot exist.',
      }
    ],
    watchOut: 'An infinite loop of `Promise.resolve().then(...)` starves the browser UI and `setTimeout` because the microtask queue never empties!',
    csharp: `// C# equivalent of Discriminated Union / Pattern Matching (C# 8+)
public abstract record ApiResult<T>;
public record Loading<T> : ApiResult<T>;
public record Success<T>(T Data) : ApiResult<T>;
public record Failure<T>(string Error) : ApiResult<T>;

string Render<T>(ApiResult<T> r) => r switch {
    Loading<T> => "Loading...",
    Success<T> s => $"Data: {s.Data}",
    Failure<T> f => $"Error: {f.Error}",
    _ => throw new InvalidOperationException()
};`,
    cpp: `// C++17 std::variant + std::visit (Discriminated Union)
#include <variant>
#include <string>

struct Loading {};
struct Success { std::string data; };
struct Failure { std::string error; };
using ApiResult = std::variant<Loading, Success, Failure>;`,
    checkQuestion: {
      prompt: 'What is logged first: `setTimeout(() => console.log("A"), 0)` or `Promise.resolve().then(() => console.log("B"))`?',
      options: ['A then B', 'B then A', 'Depends on the browser'],
      correctIndex: 1,
      explanation: 'Promise callbacks run in the Microtask queue, which is completely drained before the next Macrotask (setTimeout) runs.'
    }
  },
  {
    id: 'tut-react-mental',
    track: 'React & Full-Stack',
    title: 'Thinking in React: State Design, useEffect & .NET Full-Stack',
    readMinutes: 9,
    whyItMatters: 'React.dev emphasizes: derive what you can during render instead of syncing state in `useEffect`. FullStackOpen emphasizes clean REST/Auth boundaries between React and your backend (.NET Web API).',
    sections: [
      {
        heading: '1. Don’t Mirror Props or Derived Values in State',
        body: 'If you have `items` and `searchQuery` in state, compute `filteredItems` directly during render (`useMemo` only if expensive). Never use `useEffect` to copy props into state.',
      },
      {
        heading: '2. `useEffect` is for Synchronizing with External Systems',
        body: 'Use `useEffect` for subscriptions, timers, or fetching (with cleanup / `AbortController`). Always return a cleanup function so stale requests don’t overwrite newer ones.',
      }
    ],
    watchOut: 'Mutating state arrays/objects in-place (`items.push(x); setItems(items)`) won’t trigger a re-render because React compares object references (`Object.is`). Always return a new array/object!',
    csharp: `// Backend counterpart: Minimal API in .NET 8 serving React frontend
var builder = WebApplication.CreateBuilder(args);
builder.Services.AddCors(o => o.AddDefaultPolicy(p =>
    p.WithOrigins("https://your-app.pages.dev").AllowAnyHeader().AllowAnyMethod()));

var app = builder.Build();
app.UseCors();
app.MapGet("/api/problems", (AppDbContext db) => db.Problems.AsNoTracking().ToListAsync());
app.Run();`,
    cpp: `// Note: For React/Frontend, state immutability mirrors functional C++ value semantics:
// Instead of mutating a vector in place, produce a transformed view or new state snapshot.`,
    checkQuestion: {
      prompt: 'You have `firstName` and `lastName` in React state. How should you compute `fullName`?',
      options: [
        'Store `fullName` in a third `useState` and update it inside `useEffect`',
        'Calculate `const fullName = firstName + " " + lastName` directly during render',
        'Use `useRef` to store `fullName`'
      ],
      correctIndex: 1,
      explanation: 'Derived values should be computed during render — zero extra state, zero extra render pass, and never out of sync!'
    }
  },
  {
    id: 'tut-cs-generics',
    track: 'C# & .NET',
    title: 'Generics, Delegates, Func/Action & Pattern Matching',
    readMinutes: 8,
    whyItMatters: 'C# generics are reified at runtime (unlike Java type erasure!), meaning `List<int>` stores raw 32-bit ints with zero boxing.',
    sections: [
      {
        heading: '1. Reified Generics & Constraints (`where T : ...`)',
        body: 'You can constrain generic type parameters with `where T : class`, `struct`, `new()`, or an interface. The JIT generates specialized native code for value types.',
      },
      {
        heading: '2. `Func<T, TResult>`, `Action<T>` & `Predicate<T>`',
        body: 'Instead of declaring custom delegate types everywhere, use built-in `Action` (void) and `Func` (returns value) with lambdas and switch expressions.',
      }
    ],
    watchOut: 'Capturing a loop variable `i` inside a lambda in older C# or inside `for` loops can capture the variable reference — copy to a local `int copy = i;` if needed.',
    csharp: `public static TResult Retry<TResult>(Func<TResult> action, int attempts = 3) {
    for (int i = 1; i <= attempts; i++) {
        try { return action(); }
        catch when (i < attempts) { Thread.Sleep(100 * i); }
    }
    throw new UnreachableException();
}`,
    cpp: `// C++20 Concepts + Templates (compile-time polymorphism, zero runtime cost)
template <typename Fn>
auto retry(Fn&& action, int attempts = 3) {
    for (int i = 1; i <= attempts; ++i) {
        try { return action(); }
        catch (...) { if (i == attempts) throw; }
    }
}`,
    checkQuestion: {
      prompt: 'Does `List<int>` in C# box integers onto the heap?',
      options: ['Yes, just like ArrayList', 'No, .NET generics are reified and store ints contiguously', 'Only for ints > 1000'],
      correctIndex: 1,
      explanation: 'Unlike non-generic ArrayList (which stores object and boxes ints), List<int> has a specialized int[] backing array with zero boxing.'
    }
  },
  {
    id: 'tut-cpp-concurrency',
    track: 'C++',
    title: 'Modern C++ Concurrency: jthread, mutex, scoped_lock & atomic',
    readMinutes: 9,
    whyItMatters: 'Data races are Undefined Behavior in C++. Using RAII locks (`std::scoped_lock`) and `std::atomic` prevents deadlocks and race conditions.',
    sections: [
      {
        heading: '1. `std::jthread` (C++20) & `std::scoped_lock`',
        body: '`std::jthread` automatically joins on destruction (RAII for threads!) and supports cooperative cancellation via `std::stop_token`. `std::scoped_lock` locks multiple mutexes without deadlock.',
      },
      {
        heading: '2. `std::atomic<T>` for Lock-Free Counters',
        body: 'For simple flags or counters, `std::atomic<int>` avoids mutex overhead using CPU atomic instructions.',
      }
    ],
    watchOut: 'Never lock two mutexes in different orders across threads without `std::scoped_lock` — that causes classic AB-BA deadlocks.',
    csharp: `// C# Interlocked (atomic) + lock / SemaphoreSlim (async-safe!)
private int _counter;
private readonly SemaphoreSlim _sem = new(1, 1);

public void IncrementAtomic() => Interlocked.Increment(ref _counter);

public async Task SafeWorkAsync(CancellationToken ct) {
    await _sem.WaitAsync(ct);
    try { /* critical section */ }
    finally { _sem.Release(); }
}`,
    cpp: `#include <thread>
#include <mutex>
#include <atomic>

std::atomic<int> counter{0};
std::mutex m1, m2;

void safeTransfer() {
    std::scoped_lock lock(m1, m2); // Deadlock-free multi-mutex RAII lock!
    counter.fetch_add(1, std::memory_order_relaxed);
}`,
    checkQuestion: {
      prompt: 'Why is `std::scoped_lock(m1, m2)` preferred over calling `m1.lock(); m2.lock();` manually?',
      options: [
        'It runs on the GPU',
        'It uses a deadlock-avoidance algorithm and unlocks automatically via RAII',
        'It skips locking if the mutex is busy'
      ],
      correctIndex: 1,
      explanation: 'std::scoped_lock acquires multiple mutexes safely without deadlock and guarantees unlocking when leaving scope (even on exception).'
    }
  },
  {
    id: 'tut-ts-generics',
    track: 'JavaScript & TypeScript',
    title: 'TypeScript Handbook: Generics, keyof & Utility Types',
    readMinutes: 8,
    whyItMatters: 'TypeScript lets you catch API contract mismatches at compile time — especially when sharing DTO shapes with a .NET backend.',
    sections: [
      {
        heading: '1. `keyof` & Indexed Access Types',
        body: 'Writing `function getProp<T, K extends keyof T>(obj: T, key: K): T[K]` guarantees you can only access properties that actually exist on `obj`.',
      },
      {
        heading: '2. Essential Utility Types',
        body: 'Use `Partial<T>` for PATCH payloads, `Pick<T, K>` / `Omit<T, K>` for DTO projections, and `Record<K, V>` for typed dictionaries.',
      }
    ],
    watchOut: 'Avoid `any` — it disables type checking completely. Use `unknown` when a value’s type is not yet known, then narrow it with `typeof` or type guards.',
    csharp: `// C# DTO + PATCH model equivalent
public record UserDto(int Id, string Name, string Email);
public record UpdateUserPatch(string? Name = null, string? Email = null);`,
    cpp: `// C++20 Concepts constrain generic types just like TypeScript 'extends'
template <typename T>
concept HasId = requires(T a) { a.id; };`,
    checkQuestion: {
      prompt: 'Which TypeScript type is safer than `any` because it forces you to narrow the type before using it?',
      options: ['never', 'unknown', 'object'],
      correctIndex: 1,
      explanation: '`unknown` accepts any value like `any`, but TypeScript forbids calling methods or accessing properties on it until you narrow its type.'
    }
  },
  {
    id: 'tut-fullstack-auth',
    track: 'React & Full-Stack',
    title: 'FullStackOpen: REST APIs, JWT + Refresh Tokens & CORS',
    readMinutes: 9,
    whyItMatters: 'Full-stack interviews test how a React SPA securely talks to an ASP.NET Core / Node API, handles CORS, and stores auth tokens safely.',
    sections: [
      {
        heading: '1. Access Token (Short-lived) + Refresh Token (HttpOnly Cookie)',
        body: 'Keep JWT Access Tokens short-lived (5–15 min) in memory. Store Refresh Tokens in `HttpOnly`, `Secure`, `SameSite=Strict` cookies so XSS scripts cannot steal them.',
      },
      {
        heading: '2. CORS is a Browser Security Policy',
        body: 'Browsers block cross-origin JS `fetch()` unless the server responds with `Access-Control-Allow-Origin`. Always configure explicit allowed origins in production (never `*` with credentials).',
      }
    ],
    watchOut: 'Storing long-lived JWTs in `localStorage` exposes them to any XSS script on the page.',
    csharp: `// ASP.NET Core: Setting an HttpOnly Refresh Token Cookie
Response.Cookies.Append("refreshToken", token, new CookieOptions {
    HttpOnly = true,
    Secure = true,
    SameSite = SameSiteMode.Strict,
    Expires = DateTimeOffset.UtcNow.AddDays(7)
});`,
    cpp: `// Always validate JWT signature, 'exp' (expiration), 'iss' (issuer), and 'aud' (audience) on the server.`,
    checkQuestion: {
      prompt: 'Why should Refresh Tokens be stored in an `HttpOnly` cookie instead of `localStorage`?',
      options: [
        'Cookies have unlimited 100MB storage',
        'JavaScript (and XSS attacks) cannot read `HttpOnly` cookies',
        'localStorage does not work over HTTPS'
      ],
      correctIndex: 1,
      explanation: 'HttpOnly cookies are invisible to `document.cookie` / JavaScript, protecting the refresh token from XSS theft.'
    }
  }
];
