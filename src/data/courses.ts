import { Course, InventoryItem, Badge } from "../types";

export const PRESET_COURSES: Course[] = [
  {
    id: "c-programming",
    title: "C Programming",
    category: "Languages",
    description: "Navigate the unsafe memory corridors, tame the wild pointers, and avoid the dread segmentation fault.",
    iconName: "Binary",
    difficulty: "Intermediate",
    levels: [
      {
        id: "c-lev-1",
        title: "Pointers & Memory",
        description: "Encounter memory dereferencing traps, pointer arithmetic blocks, and safe allocation puzzles.",
        isBoss: false,
        monsterName: "Danglin' Pointer Imp",
        monsterMaxHp: 100,
        monsterHp: 100,
        rewardGold: 100,
        rewardXp: 150,
        rewardItem: "Heal Potion",
        questions: [
          {
            id: "c-q-1",
            text: "What is the size of a pointer to a double on a 64-bit computer?",
            options: ["4 bytes", "8 bytes", "Depends on double size (16 bytes)", "Varies per operating system"],
            correctIndex: 1,
            explanation: "On a 64-bit system, all pointers require a 64-bit address space, which translates to exactly 8 bytes, regardless of what data they point to.",
            points: 20,
            damage: 25
          },
          {
            id: "c-q-2",
            text: "What happens if you free() a pointer and then dereference it?",
            options: [
              "It always crashes with compile error",
              "Nothing, the data remains safely there forever",
              "Undefined Behavior (Dangling Pointer)",
              "C compiler automatically reallocates it"
            ],
            correctIndex: 2,
            explanation: "Dereferencing memory after free() produces Undefined Behavior. It might compile and occasionally print old values, but it can crash or be overwritten.",
            points: 25,
            damage: 25
          },
          {
            id: "c-q-3",
            text: "Which of the following describes pointer arithmetic? (e.g., ptr + 1)",
            options: [
              "Increments the memory address by 1 byte",
              "Increments the memory address by the size of the data type pointed to",
              "Multiplies the address value by 2",
              "Is illegal and throws a runtime syntax exception"
            ],
            correctIndex: 1,
            explanation: "Pointer arithmetic is scaled to the data type. If ptr is an int pointer (4 bytes), ptr + 1 increments the underlying memory address by 4 bytes.",
            points: 25,
            damage: 25
          },
          {
            id: "c-q-4",
            text: "What is a 'void pointer' (void*) in C?",
            options: [
              "A pointer that points directly to NULL",
              "A generic pointer that can store address of any data type",
              "A pointer that cannot be used in dynamic memory functions",
              "A pointer that automatically deletes itself after use"
            ],
            correctIndex: 2,
            explanation: "A void* is a generic pointer. It has no associated data type, so it can point to any variable, but it must be explicitly cast before dereferencing.",
            points: 30,
            damage: 25
          }
        ]
      },
      {
        id: "c-lev-2",
        title: "Structures & Struct Padding",
        description: "Brave the alignment constraints of structs and unions, where compile paddings steal your precious memory block.",
        isBoss: false,
        monsterName: "Padding Gargoyle",
        monsterMaxHp: 120,
        monsterHp: 120,
        rewardGold: 120,
        rewardXp: 180,
        rewardItem: "Spell Scroll",
        questions: [
          {
            id: "c-q-5",
            text: "What is struct padding primarily used for in modern processor layouts?",
            options: [
              "To keep code size compact",
              "To align members to natural boundaries of memory buses for faster access",
              "To satisfy visual readability constraints of debuggers",
              "To encrypt structural values dynamically"
            ],
            correctIndex: 1,
            explanation: "Processors load data from memory in full word alignments. Aligning struct members to natural boundaries (e.g., 4-byte boundaries for 32-bit values) avoids multiple memory cycles.",
            points: 30,
            damage: 30
          },
          {
            id: "c-q-6",
            text: "If alignment is 4 bytes, what is sizeof(struct { char a; int b; char c; })?",
            options: ["6 bytes", "8 bytes", "12 bytes", "16 bytes"],
            correctIndex: 2,
            explanation: "With 4-byte alignment: 'char a' takes 1 byte + 3 bytes padding; 'int b' takes 4 bytes; 'char c' takes 1 byte + 3 bytes padding (for overall alignment). So total size is 12 bytes.",
            points: 35,
            damage: 30
          },
          {
            id: "c-q-7",
            text: "How do members of a C 'union' share the memory layout?",
            options: [
              "Each member has its separate offset sequential layout",
              "All members share the exact same starting memory address; size is the maximum member's size",
              "Unions double the memory consumption of structures",
              "Unions cannot store integer values"
            ],
            correctIndex: 1,
            explanation: "In a union, all members share the same starting address space. The compiler allocates enough memory to fit the largest element, and only one member is active at a time.",
            points: 35,
            damage: 40
          }
        ]
      },
      {
        id: "c-lev-3",
        title: "Dynamic Allocation & Files",
        description: "Avoid memory leak traps using malloc/calloc while steering files back to disk.",
        isBoss: false,
        monsterName: "File Descriptor Golem",
        monsterMaxHp: 140,
        monsterHp: 140,
        rewardGold: 150,
        rewardXp: 200,
        rewardItem: "Wizard's Hat",
        questions: [
          {
            id: "c-q-8",
            text: "What is the primary difference between malloc() and calloc() allocations?",
            options: [
              "malloc() initializes allocated memory to zeros; calloc() leaves uninitialized junk",
              "calloc() initializes allocated memory to zeros; malloc() leaves uninitialized junk",
              "malloc() cannot allocate heap arrays; calloc() is only for arrays",
              "calloc() takes a single size; malloc() takes array length and individual size"
            ],
            correctIndex: 1,
            explanation: "calloc() clears the allocated buffer, initializing all bytes to zero. malloc() simply reserves the address space, leaving whatever old garbage memory values was previously there.",
            points: 30,
            damage: 35
          },
          {
            id: "c-q-9",
            text: "Which standard I/O function adjusts the file pointer to a custom specific byte offset?",
            options: ["ftell()", "fseek()", "rewind()", "fsetpos()"],
            correctIndex: 1,
            explanation: "fseek() moves the file position indicator to a specific byte location relative to SEEK_SET, SEEK_CUR, or SEEK_END.",
            points: 30,
            damage: 35
          },
          {
            id: "c-q-10",
            text: "What does the qualifier 'restrict' guarantee to the C compiler optimization compiler engine?",
            options: [
              "The program runs inside a restricted user environment sandbox",
              "The marked pointer resides exclusively on the CPU cache",
              "The pointer is the only reference to that specific memory block; no aliasing occurs",
              "The pointed variable can never be altered after assignment"
            ],
            correctIndex: 2,
            explanation: "'restrict' guarantees that for the lifetime of the pointer, only that pointer (no other aliased pointer) accesses the memory. This enables higher level CPU optimization loop vectorizations.",
            points: 40,
            damage: 35
          }
        ]
      },
      {
        id: "c-boss-battle",
        title: "Segment Fault Overlord [BOSS]",
        description: "The corrupted binary spirit commands full-scale C mastery. One false access can reboot your stack!",
        isBoss: true,
        monsterName: "NullPointer Overlord",
        monsterMaxHp: 200,
        monsterHp: 200,
        rewardGold: 300,
        rewardXp: 500,
        questions: [
          {
            id: "c-b-q1",
            text: "Identify the dangerous bug: char str[5]; strcpy(str, 'HELLO WORLD');",
            options: [
              "Syntax error due to strcpy signature mismatch",
              "String literal HELLO WORLD is copied over boundaries (Buffer Overflow)",
              "Using quotes rather than double quotes on text variables",
              "Automatically appends NULL characters without memory exhaustion"
            ],
            correctIndex: 1,
            explanation: "str has a length capacity of 5. 'HELLO WORLD' exceeds this size limit, corrupting adjacent heap or stack frames during strcpy.",
            points: 50,
            damage: 50
          },
          {
            id: "c-b-q2",
            text: "What does returning the address of a local automatic stack variable from a function lead to?",
            options: [
              "Secure closure reference structure generation",
              "Undefined behavior because stack allocations are deallocated at function close",
              "C compiler promotes variables directly to static globally scoped heap",
              "Creates custom shared library entry pointers automatically"
            ],
            correctIndex: 1,
            explanation: "Local variables live on the stack stack frame. Returning their address returns a memory zone that gets immediately recycled, pointing to corrupted variables later.",
            points: 50,
            damage: 50
          },
          {
            id: "c-b-q3",
            text: "What is the result of applying *&ptr, where ptr is an active valid integer pointer variable?",
            options: [
              "Returns address of the pointer variable inside the storage space",
              "Resolves back to dereferencing the pointer directly to its underlying value",
              "Compile time cyclic symbol parsing error",
              "Evaluates directly to the pointer variable address memory reference (ptr)"
            ],
            correctIndex: 3,
            explanation: "`&ptr` fetches the address of the pointer variable. Dereferencing that with `*` returns the original pointer value `ptr` itself.",
            points: 50,
            damage: 50
          },
          {
            id: "c-b-q4",
            text: "How do you cast a float variable 'val' to an integer pointer directly in C safely?",
            options: ["(int)val", "(int*)&val", "*((int*)&val)", "(int)reinterpret_cast<float>(val)"],
            correctIndex: 1,
            explanation: "To interpret float bits as an integer pointer, fetch the float memory addresses with `&val`, then cast that pointer type using `(int*)`.",
            points: 50,
            damage: 50
          }
        ]
      }
    ]
  },
  {
    id: "python",
    title: "Python 🐍",
    category: "Languages",
    description: "Infiltrate snake structures, unlock generator secrets, bypass global interpreter locks, and control lists.",
    iconName: "Terminal",
    difficulty: "Beginner",
    levels: [
      {
        id: "py-lev-1",
        title: "Collections, Slicing & Comprehensions",
        description: "Dodge the offset traps and Master the high-speed slicing or mapping equations.",
        isBoss: false,
        monsterName: "List Carver",
        monsterMaxHp: 100,
        monsterHp: 100,
        rewardGold: 100,
        rewardXp: 150,
        rewardItem: "Heal Potion",
        questions: [
          {
            id: "py-q-1",
            text: "What is the output of values = [1, 2, 3, 4, 5]; print(values[1:4:2])?",
            options: ["[2, 4]", "[2, 3]", "[1, 3]", "[3, 5]"],
            correctIndex: 0,
            explanation: "Slicing indices starts at 1 (element 2) up to 4 (elements 2, 3, 4). A step of 2 picks index 1 (value 2) and index 3 (value 4).",
            points: 20,
            damage: 25
          },
          {
            id: "py-q-2",
            text: "What is the semantic difference between tuples and lists in Python?",
            options: [
              "Tuples are mutable; lists are immutable",
              "Lists are mutable; tuples are immutable",
              "Lists can hold differing types; tuples are single-type containers",
              "Lists reside exclusively on GPU RAM blocks"
            ],
            correctIndex: 1,
            explanation: "Lists can be modified after creation (mutable). Tuples use fixed continuous blocks of memory and cannot be modified after construction (immutable).",
            points: 25,
            damage: 25
          },
          {
            id: "py-q-3",
            text: "What does this comprehension yield: {x: x**2 for x in [1, 2, 3]}?",
            options: [
              "A list: [1, 4, 9]",
              "A dictionary: {1: 1, 2: 4, 3: 9}",
              "A tuple sequence: (1, 4, 9)",
              "A syntax error"
            ],
            correctIndex: 1,
            explanation: "The curly braces with key:value notation `x: x**2` defines a dictionary comprehension, mapping integers to their square values.",
            points: 25,
            damage: 25
          }
        ]
      },
      {
        id: "py-lev-2",
        title: "Decorators & Generators",
        description: "Harness generator iterators (yield) and write closures that wrap outer function wrappers.",
        isBoss: false,
        monsterName: "Closure Phantom",
        monsterMaxHp: 120,
        monsterHp: 120,
        rewardGold: 125,
        rewardXp: 180,
        rewardItem: "Knight's Shield",
        questions: [
          {
            id: "py-q-4",
            text: "What is the main memory advantage of using a generator function over returning lists?",
            options: [
              "Generators compile directly to lightning-fast assembly modules",
              "They compute elements lazily on-demand using yield, taking minor dynamic memory space",
              "Generators bypass standard thread concurrency lockups",
              "Generators double precision floats dynamically"
            ],
            correctIndex: 1,
            explanation: "Generators compute individual entries lazily using 'yield', yielding stream sequences memory-efficiently without storing massive arrays in RAM.",
            points: 30,
            damage: 30
          },
          {
            id: "py-q-5",
            text: "What is a function decorator in CPython?",
            options: [
              "An asset file decoration module for simple user interfaces",
              "A syntax for dynamically compiling Python wrappers directly into Rust blocks",
              "An elegant wrapper pattern to inspect, transform, or modify a callable dynamically",
              "A method of formatting Python source scripts in files"
            ],
            correctIndex: 2,
            explanation: "Decorators are premium wrappers. They intake a target function as input argument, wrap code logic, and return a customized callable object.",
            points: 35,
            damage: 30
          }
        ]
      },
      {
        id: "py-lev-3",
        title: "OOP & Magic Dunders",
        description: "Control initialization pipelines, mock comparisons, and tame multiple inheritance orderings.",
        isBoss: false,
        monsterName: "MRO Chimera",
        monsterMaxHp: 140,
        monsterHp: 140,
        rewardGold: 140,
        rewardXp: 200,
        rewardItem: "Spell Scroll",
        questions: [
          {
            id: "py-q-6",
            text: "What does the dynamic MRO (Method Resolution Order) solve in multiple inheritance?",
            options: [
              "Aligns objects on the dynamic pointer queue",
              "Computes resolution order of parent classes during calls, avoiding diamond structure issues",
              "Guarantees that child classes compress superclass scopes automatically",
              "Pre-compiles code scripts to binary modules"
            ],
            correctIndex: 1,
            explanation: "MRO defines the search layout orders. Python leverages C3 Linearization to resolve the 'Diamond Problem' safely and predictably.",
            points: 35,
            damage: 35
          },
          {
            id: "py-q-7",
            text: "Which magic dunder method allows objects to be called like normal functions: obj()?",
            options: ["__init__", "__str__", "__call__", "__repr__"],
            correctIndex: 2,
            explanation: "Defining `__call__` on an object makes its instances callable, allowing function invocation syntax on standard classes.",
            points: 35,
            damage: 35
          }
        ]
      },
      {
        id: "py-boss-battle",
        title: "The GIL Behemoth [BOSS]",
        description: "The Global Interpreter Lock stands firm! Bypass concurrency blockers to conquer the Python Dungeon.",
        isBoss: true,
        monsterName: "Global Lock Dragon",
        monsterMaxHp: 200,
        monsterHp: 200,
        rewardGold: 300,
        rewardXp: 550,
        questions: [
          {
            id: "py-b-q1",
            text: "What is the global GIL and how does it impact threading in CPU-bound Python programs?",
            options: [
              "Locks UI renders; requires multi-monitor layout",
              "A mutex ensuring only one Python bytecode thread executes at any single time",
              "A custom linker enabling multithread loops on GPUs directly",
              "Locks memory, completely preventing any dynamic variable reassignment"
            ],
            correctIndex: 1,
            explanation: "The GIL allows only one thread to execute Python bytecode at once, meaning pure CPU-bound multi-threaded workflows do not run in parallel across CPU cores.",
            points: 50,
            damage: 50
          },
          {
            id: "py-b-q2",
            text: "How can severe CPU concurrent execution bypass Python's GIL bottlenecks effectively?",
            options: [
              "Add infinite layers of recursion wrappers",
              "Deploy the Multiprocessing module to invoke individual isolated Python interpreters and memory pools",
              "Rename scripts to run via shell-exec terminals",
              "Declare all global variables via static constant macros"
            ],
            correctIndex: 1,
            explanation: "By launching multiple OS subprocesses using `multiprocessing`, each process manages its own interpreter and memory tree, dodging the GIL completely.",
            points: 50,
            damage: 50
          },
          {
            id: "py-b-q3",
            text: "What is the purpose of 'sys.getrefcount(obj)' in python's internal memory manager?",
            options: [
              "Counts nested brackets matching criteria",
              "Retrieves number of pointers referencing local scopes",
              "Returns total reference handles pointing to specified object, triggering GC at zero",
              "Checks whether GC garbage contains cycles"
            ],
            correctIndex: 2,
            explanation: "CPython memory management primarily uses Reference Counting. When reference counters hit zero, CPython immediately cleans and recycles that memory block.",
            points: 50,
            damage: 50
          }
        ]
      }
    ]
  },
  {
    id: "daa",
    title: "AA & Algorithms ⚔️",
    category: "Theory",
    description: "Navigate recursive master trees, traverse graph tunnels, and prove algorithms NP-equivalence.",
    iconName: "Compass",
    difficulty: "Hard",
    levels: [
      {
        id: "daa-lev-1",
        title: "Asymptotic Analysis & Big O",
        description: "Master runtime mathematical limits and solve divide equations with the Master Theorem.",
        isBoss: false,
        monsterName: "Logarithmic Sphinx",
        monsterMaxHp: 110,
        monsterHp: 110,
        rewardGold: 110,
        rewardXp: 160,
        rewardItem: "Heal Potion",
        questions: [
          {
            id: "daa-q-1",
            text: "What is the formal definition of f(n) = O(g(n))?",
            options: [
              "f(n) is always less than g(n) for all integer values",
              "There exist positive constants c and n0 such that f(n) <= c * g(n) for all n >= n0",
              "g(n) is an exact mathematical derivative of f(n)",
              "They share comparable logarithmic memory spacing structures"
            ],
            correctIndex: 1,
            explanation: "Big-O provides an asymptotic upper bound. It states that after some threshold n0, f(n) won't exceed a scaled constant factor c * g(n).",
            points: 25,
            damage: 30
          },
          {
            id: "daa-q-2",
            text: "Identify the time complexity of T(n) = 2T(n/2) + O(n) using the Master Theorem:",
            options: ["O(log n)", "O(n)", "O(n log n)", "O(n^2)"],
            correctIndex: 2,
            explanation: "By Master Theorem Case 2 (where f(n) matches recursive branches): log_b(a) = log_2(2) = 1, and f(n) is O(n^1). Thus, complexity is O(n log n) (like Merge Sort).",
            points: 30,
            damage: 30
          }
        ]
      },
      {
        id: "daa-lev-2",
        title: "Divide & Conquer Algorithms",
        description: "Deploy binary boundaries, partition arrays, and merge lists with precision.",
        isBoss: false,
        monsterName: "Pivot Overlord",
        monsterMaxHp: 130,
        monsterHp: 130,
        rewardGold: 130,
        rewardXp: 190,
        rewardItem: "Spangled Boots",
        questions: [
          {
            id: "daa-q-3",
            text: "What is the worst-case sorting time complexity of quicksort and when does it occur?",
            options: [
              "O(n log n) when elements are completely randomized",
              "O(n^2) when array is already sorted and pivot selection picks the extreme elements",
              "O(n) when elements possess identical memory sizes",
              "O(2^n) when pivot selection fails recursive levels"
            ],
            correctIndex: 1,
            explanation: "If you pick partition bounds at the very edge of already sorted lists repeatedly, Quick Sort struggles with single-element splits, creating a depth O(n) stack tree and O(n^2) comparisons.",
            points: 35,
            damage: 30
          },
          {
            id: "daa-q-4",
            text: "Which of the following describes the core difference between Merge Sort and Quick Sort?",
            options: [
              "Merge Sort is in-place; Quick Sort uses dynamic heaps",
              "Merge Sort is highly stable and guarantees O(n log n) worst case; Quick Sort is unstable but is highly optimal in-place in practice",
              "Merge sort only processes string structures",
              "Quick Sort allocates double space buffers"
            ],
            correctIndex: 1,
            explanation: "Merge Sort maintains order stability and guarantees O(n log n), but requires auxiliary O(n) storage buffers. Quick Sort splits in-place efficiently, saving memory.",
            points: 30,
            damage: 35
          }
        ]
      },
      {
        id: "daa-lev-3",
        title: "Dynamic Programming Strategy",
        description: "Avoid redundant recalculations using dynamic memoization grids and bottoms-up layouts.",
        isBoss: false,
        monsterName: "Memoization Spectre",
        monsterMaxHp: 150,
        monsterHp: 150,
        rewardGold: 150,
        rewardXp: 210,
        rewardItem: "Spell Scroll",
        questions: [
          {
            id: "daa-q-5",
            text: "What key properties must a problem have to be solvable using Dynamic Programming (DP)?",
            options: [
              "Unstable state loops and constant space alignments",
              "Overlapping subproblems and Optimal substructure properties",
              "Non-linear recursion formulas only",
              "Only processes integers values sequentially"
            ],
            correctIndex: 1,
            explanation: "Dynamic programming works when we can build optimal solutions from optimal sub-challenges (Optimal Substructure) and save states when subqueries keep repeating (Overlapping).",
            points: 35,
            damage: 35
          },
          {
            id: "daa-q-6",
            text: "What is the time complexity of solving the 0/1 Knapsack problem with N items and static capacity W using DP?",
            options: ["O(2^N)", "O(N * W)", "O(N^2)", "O(W^2)"],
            correctIndex: 1,
            explanation: "By building a 2D grid of size N x W, we compute each item's optimal choice across capacity steps, which yields an optimal run-time efficiency of O(N * W) (pseudo-polynomial).",
            points: 40,
            damage: 35
          }
        ]
      },
      {
        id: "daa-boss-battle",
        title: "The NP-Complete Hydra [BOSS]",
        description: "Prove equivalence bounds! This algorithm dragon burns sloppy non-deterministic models.",
        isBoss: true,
        monsterName: "NP Complexity Hydra",
        monsterMaxHp: 220,
        monsterHp: 220,
        rewardGold: 350,
        rewardXp: 600,
        questions: [
          {
            id: "daa-b-q1",
            text: "What defines a problem as being 'NP-Complete'?",
            options: [
              "We have proven that it requires exponential time O(2^n) inside all processing architectures",
              "It is in complexity class NP and is also at least as hard as any other problem in NP (NP-Hard)",
              "It takes linear space O(N) to recursively solve",
              "It can only be modeled using quantum circuitry"
            ],
            correctIndex: 1,
            explanation: "NP-Complete problems represent the hardest challenges in class NP. If you can solve one of them in polynomial time, you can solve ALL problems in NP in polynomial time.",
            points: 50,
            damage: 55
          },
          {
            id: "daa-b-q2",
            text: "How is a candidate verification procedure different from actually finding a solution in class NP?",
            options: [
              "Finding a path must happen in polynomial boundaries",
              "Verification takes a certificate (candidate solution) and confirms its validity in polynomial time",
              "Verification uses parallel threads to brute-force combinations",
              "They are mathematically identical processes"
            ],
            correctIndex: 1,
            explanation: "NP represents problems whose candidate solutions are verifiable in polynomial time. Actively finding the solution might take exponential time via standard search, but checking a path configuration is fast.",
            points: 50,
            damage: 55
          },
          {
            id: "daa-b-q3",
            text: "What is the known complexity of the Traveling Salesperson Problem (TSP Decision Variant)?",
            options: ["P-Complete", "NP-Complete", "Log-Space verify only", "Undecidable"],
            correctIndex: 1,
            explanation: "The decision variant of TSP is NP-complete. Finding an absolute optimal circuit takes O(2^n * n^2) via dynamic programming, but checking if a routes length is below K takes simple verification.",
            points: 50,
            damage: 55
          }
        ]
      }
    ]
  },
  {
    id: "operating-systems",
    title: "Operating Systems 💻",
    category: "Infrastructures",
    description: "Enter kernel domains, synchronize active process threads, schedule schedulers, and page out swap space.",
    iconName: "Cpu",
    difficulty: "Intermediate",
    levels: [
      {
        id: "os-lev-1",
        title: "Process Scheduling & Context Switching",
        description: "Combat starvation issues, context overheads, and schedule priority queues.",
        isBoss: false,
        monsterName: "Quantum Slasher",
        monsterMaxHp: 100,
        monsterHp: 100,
        rewardGold: 100,
        rewardXp: 150,
        rewardItem: "Heal Potion",
        questions: [
          {
            id: "os-q-1",
            text: "What is 'Context Switching' overhead in OS kernel processing?",
            options: [
              "Swapping file variables from disk caches",
              "The cost of saving the active CPU state of a process and loading state of another process",
              "Adapting dynamic styles of compilers",
              "Moving data inside local cache files"
            ],
            correctIndex: 1,
            explanation: "During scheduling, the CPU registers, program counters, and stack pointers of the current task must be written to its PCB, and the next task loaded. No useful work occurs during this switch interval.",
            points: 25,
            damage: 25
          },
          {
            id: "os-q-2",
            text: "Which process scheduling algorithm can lead to severe starvation issues?",
            options: [
              "Round Robin (Fixed time quantums)",
              "Strict Priority Scheduling or Shortest Job First",
              "First-In First-Out (FIFO)",
              "Multi-Level Queue with uniform cycles"
            ],
            correctIndex: 1,
            explanation: "Priority structures can cause starvation: low-priority tasks may sit indefinitely in queue lanes if high-priority tasks keep entering the system.",
            points: 30,
            damage: 25
          }
        ]
      },
      {
        id: "os-lev-2",
        title: "Memory Page Maps & Virtual Ram",
        description: "Traverse translation tables, prevent page fault screams, and align translation lookasides.",
        isBoss: false,
        monsterName: "Page Defaulter",
        monsterMaxHp: 120,
        monsterHp: 120,
        rewardGold: 120,
        rewardXp: 180,
        rewardItem: "Heul Helmet",
        questions: [
          {
            id: "os-q-3",
            text: "What is the purpose of the Translation Lookaside Buffer (TLB)?",
            options: [
              "To act as a generic hardware buffer block",
              "A specialized CPU cache storing recent virtual-to-physical address mappings for fast resolve",
              "An auxiliary frame queue managing thread states",
              "To store process metadata information"
            ],
            correctIndex: 1,
            explanation: "Resolving nested page tables in RAM takes multiple bus cycles. A TLB caches address mappings closest to the CPU core, cutting address lookup steps.",
            points: 35,
            damage: 30
          },
          {
            id: "os-q-4",
            text: "What condition is termed Belady's Anomaly in page replacement policies?",
            options: [
              "Cache size increases but processing speeds decrease",
              "In FIFO policies, assigning more physical page frames actually INCREASES page fault counts",
              "Memory page queries trigger infinite infinite stack resets",
              "Disk blocks lock up under high read velocities"
            ],
            correctIndex: 1,
            explanation: "In standard FIFO page replacement, adding more page slots can unexpectedly disrupt allocation ordering cycles, triggering more overall page table replacements.",
            points: 35,
            damage: 35
          }
        ]
      },
      {
        id: "os-lev-3",
        title: "Mutexes, Semaphores & Deadlocks",
        description: "Banish competitive race conditions, balance producer-consumer pipelines, and break dynamic lock states.",
        isBoss: false,
        monsterName: "Deadlock Spectre",
        monsterMaxHp: 140,
        monsterHp: 140,
        rewardGold: 140,
        rewardXp: 200,
        rewardItem: "Knight's Shield",
        questions: [
          {
            id: "os-q-5",
            text: "What are the four necessary and sufficient conditions for a system Deadlock to occur?",
            options: [
              "Memory fragmentation, thread starvation, interrupt checks, queue blocks",
              "Mutual Exclusion, Hold and Wait, No Preemption, Circular Wait",
              "File access limits, context switches, thread leaks, process aborts",
              "CPU cache misses, instruction pipelines, stack overflow, variable lock"
            ],
            correctIndex: 1,
            explanation: "All 4 must exist simultaneously: Mutual exclusion (exclusive locks), Hold & Wait (keeping resource while waiting), No Preemption (cannot steal locks), and Circular Wait (cyclic loop).",
            points: 35,
            damage: 35
          },
          {
            id: "os-q-6",
            text: "What is the architectural difference between a Mutex and a Semaphore?",
            options: [
              "Mutex is a local queue; Semaphore resides in deep BIOS",
              "Mutex is a binary signaling object owned solely by its locker; Semaphore is an integer tracking slot allocations",
              "Semaphores only support single single file writes",
              "They are identical under compile compilers"
            ],
            correctIndex: 1,
            explanation: "Mutex has ownership logic: only the thread locking it can unlock it. Semaphores are counters that support signaling transitions among separate active processes.",
            points: 35,
            damage: 35
          }
        ]
      },
      {
        id: "os-boss-battle",
        title: "The Kernel Panic Core [BOSS]",
        description: "The core system kernel has panicked! Address race states, cache misses, and page errors.",
        isBoss: true,
        monsterName: "Panic Demon Core",
        monsterMaxHp: 210,
        monsterHp: 210,
        rewardGold: 320,
        rewardXp: 580,
        questions: [
          {
            id: "os-b-q1",
            text: "What is the main role of the 'Banker's Algorithm' inside Operating Systems management?",
            options: [
              "To audit memory addresses during initialization steps",
              "To proactively avoid deadlocks by dynamically testing whether resource allocation is safe",
              "To optimize cash-transfer transactions safely",
              "To clean kernel allocations systematically"
            ],
            correctIndex: 1,
            explanation: "The Banker's Algorithm tracks potential resource demands. If granting an allocation could leave the system in an unsafe state that might loop into a deadlock, it denies or delays the request.",
            points: 50,
            damage: 50
          },
          {
            id: "os-b-q2",
            text: "What is the cause and resolution of continuous disk swapping known as 'Thrashing'?",
            options: [
              "CPU hardware overheating; run cooling cycles",
              "The OS spends more time loading/swapping pages than active computing; resolved by reducing degrees of multiprogramming",
              "Corruption in the root boot master record; requires full rebuild",
              "Too many print queues active at once; flush print system"
            ],
            correctIndex: 1,
            explanation: "Thrashing occurs when active processes lack sufficient memory pages to run stably, triggering constant page faults and disk swaps. The CPU sits idle waiting. Reducing processes (multiprogramming) or adding page RAM fixes this.",
            points: 50,
            damage: 50
          },
          {
            id: "os-b-q3",
            text: "What is a 'Spinlock' and when is its application highly performant in kernels?",
            options: [
              "A spin tracker looping interface frames; when rendering animations",
              "A lock where threads busy-loop waiting; highly efficient for short critical sections on multi-core systems to avoid context switch costs",
              "A hardware cooling loop; during extreme processing operations",
              "A recursive latch that counts active threads"
            ],
            correctIndex: 1,
            explanation: "Spinlocks keep a thread active in a tight loop checking a variable limit. It doesn't put the thread to sleep, preventing context-switch latency. It is highly optimal for fast lock acquisitions in multi-core settings.",
            points: 50,
            damage: 50
          }
        ]
      }
    ]
  },
  {
    id: "computer-networks",
    title: "Computer Networks 🌐",
    category: "Infrastructures",
    description: "Map socket paths, decode physical signals, route IP subnets, and configure sliding congestion windows.",
    iconName: "Globe",
    difficulty: "Intermediate",
    levels: [
      {
        id: "cn-lev-1",
        title: "OSI Models & Physical Headers",
        description: "Encounter packet alignments, header fields, and encapsulate frames.",
        isBoss: false,
        monsterName: "Frame Shredder",
        monsterMaxHp: 100,
        monsterHp: 100,
        rewardGold: 100,
        rewardXp: 150,
        rewardItem: "Heal Potion",
        questions: [
          {
            id: "cn-q-1",
            text: "In the standard OSI stack model, which layers handle frames and segments respectively?",
            options: [
              "Physical Layer and Network Layer",
              "Data Link Layer (frames) and Transport Layer (segments)",
              "Session Layer (frames) and Application Layer (segments)",
              "Network Layer (frames) and Physical Layer (segments)"
            ],
            correctIndex: 1,
            explanation: "Data Link Layer frames structures (MAC addressing) while Transport Layer processes raw network streams into logical segments.",
            points: 25,
            damage: 25
          },
          {
            id: "cn-q-2",
            text: "What is the primary role of the Address Resolution Protocol (ARP)?",
            options: [
              "Resolves domain labels back to IP addresses",
              "Maps local IP network addresses to corresponding hardware MAC physical addresses",
              "Authenticates user session logins securely",
              "Distributes dynamic IP allocations sequentially"
            ],
            correctIndex: 1,
            explanation: "ARP bridges interfaces: given a target IP address, it broadcasts on the local LAN channel to identify what network card MAC address matches that IP block.",
            points: 25,
            damage: 25
          }
        ]
      },
      {
        id: "cn-lev-2",
        title: "IP Routing & Subnet Masks",
        description: "Segment and partition IP networks with precision, calculation masks, CIDR blocks, and gateway addresses.",
        isBoss: false,
        monsterName: "Subnet Golem",
        monsterMaxHp: 120,
        monsterHp: 120,
        rewardGold: 125,
        rewardXp: 180,
        rewardItem: "Knight's Shield",
        questions: [
          {
            id: "cn-q-3",
            text: "How many usable host IP paths exist in an isolated /26 CIDR subnet block?",
            options: ["64 usable addresses", "62 usable addresses", "32 usable addresses", "30 usable addresses"],
            correctIndex: 1,
            explanation: "A /26 subnet includes 32 - 26 = 6 bits for host IDs, yielding 2^6 = 64 total addresses. The first (Network Address) and last (Broadcast Address) are reserved, leaving 62 usable host IPs.",
            points: 35,
            damage: 30
          },
          {
            id: "cn-q-4",
            text: "Which of the following routing algorithms uses link state database updates (Dijkstra algorithm)?",
            options: ["RIP (Routing Information Protocol)", "OSPF (Open Shortest Path First)", "BGP (Border Gateway Protocol)", "DHCP routing daemon"],
            correctIndex: 1,
            explanation: "OSPF is a Link-State protocol. Every node constructs a complete topological graph of the network, running Dijkstra's shortest path algorithm locally to build routing matrices.",
            points: 30,
            damage: 35
          }
        ]
      },
      {
        id: "cn-lev-3",
        title: "TCP Mechanics & Congestion Control",
        description: "Ride the SYN-ACK flows, configure sliders, and adjust slow-start thresholds.",
        isBoss: false,
        monsterName: "Packet dropper",
        monsterMaxHp: 140,
        monsterHp: 140,
        rewardGold: 140,
        rewardXp: 200,
        rewardItem: "Spell Scroll",
        questions: [
          {
            id: "cn-q-5",
            text: "Which flags are exchange during the classic TCP 3-way handshake sequence?",
            options: [
              "SYN -> SYN-ACK -> ACK",
              "SYN -> ACK -> FIN",
              "POLL -> RESPOND -> CONNECT",
              "HELLO -> VERIFY -> WELCOME"
            ],
            correctIndex: 0,
            explanation: "First, client sends SYN. Server replies SYN-ACK. Then, client responds ACK. A stable duplex virtual socket session is now initiated.",
            points: 30,
            damage: 30
          },
          {
            id: "cn-q-6",
            text: "What happens during the TCP 'Slow Start' phase of network traffic management?",
            options: [
              "Packet sizes undergo systematic data compression cycles",
              "The congestion window begins at 1 MSS and doubles every RTT until it hits ssthresh, testing bandwidth capabilities",
              "Threads sleep for fixed timer lengths to prevent server buffer loads",
              "Connection rates scale down linearly"
            ],
            correctIndex: 1,
            explanation: "Slow Start prevents congestion collapse by sending low initial rates and doubling the Congestion Window (cwnd) size per Round-Trip-Time (RTT) until it hits the threshold, testing capacity boundaries.",
            points: 35,
            damage: 35
          }
        ]
      },
      {
        id: "cn-boss-battle",
        title: "The DNS Poisoner Dragon [BOSS]",
        description: "The network fabric faces full spoof corruption. Validate handshakes and block spoofing algorithms!",
        isBoss: true,
        monsterName: "DNS Poisoner Wyrm",
        monsterMaxHp: 200,
        monsterHp: 200,
        rewardGold: 310,
        rewardXp: 570,
        questions: [
          {
            id: "cn-b-q1",
            text: "How does DNS Cache Poisoning occur and what modern protocol resolves this issue?",
            options: [
              "Physical fiber line taps; resolved by copper shields",
              "Injecting false resource records into a recursor cache; resolved by DNSSEC cryptosigning validation",
              "Overcrowding browser file cache lists; resolved by clearing client histories",
              "Setting hostnames to local loopbacks"
            ],
            correctIndex: 1,
            explanation: "DNS cache poisoning feeds fake IP matches to name servers. DNSSEC is a defensive measure that uses cryptographic signatures to sign and validate domain data at every layer of lookup.",
            points: 50,
            damage: 50
          },
          {
            id: "cn-b-q2",
            text: "What is the purpose of Nagle's Algorithm in socket writing operations?",
            options: [
              "To compress binary bodies using run-length equations",
              "To combine multiple tiny outgoing packets into larger frames, reducing overhead at the cost of slight delay",
              "To check CRC checksum verification values along packet pipelines",
              "To balance load routes among multiple gateways"
            ],
            correctIndex: 1,
            explanation: "Nagle's algorithm buffers tiny TCP payloads, waiting to send until it has a full payload segment or until past segment ACKs arrive. This cuts packet clutter on thin network lines.",
            points: 50,
            damage: 50
          },
          {
            id: "cn-b-q3",
            text: "Which transport protocol does DNS query transit by standard and why?",
            options: [
              "Always TCP because DNS data must construct streams cleanly",
              "Normally UDP port 53 for speed and simplicity with 1-packet trades; fallbacks to TCP for large records (>512 bytes)",
              "SCTP on port 80 to establish direct parallel socket streams",
              "ICMP ping flags to avoid socket allocations"
            ],
            correctIndex: 1,
            explanation: "Simple DNS queries fit inside one UDP payload. This cuts latency compared to TCP setup handshakes. If query results exceed 512 bytes, DNS retries over TCP stream rules.",
            points: 50,
            damage: 50
          }
        ]
      }
    ]
  }
];

export const SHOP_ITEMS: InventoryItem[] = [
  {
    id: "potion-heal",
    name: "Heal Potion",
    description: "Restores 45 HP instantly during dungeon encounters when battle fatigue sets in.",
    icon: "Heart",
    cost: 50,
    type: "consumable",
    effect: "heal",
    value: 45,
    purchased: false
  },
  {
    id: "potion-elixir",
    name: "Divine Elixir",
    description: "Completely restores your HP pool and unlocks dynamic shields.",
    icon: "GlassWater",
    cost: 120,
    type: "consumable",
    effect: "heal",
    value: 100,
    purchased: false
  },
  {
    id: "scroll-hint",
    name: "Oracle Scroll",
    description: "Points out the wrong answer options instantly during the current dungeon node query.",
    icon: "Scroll",
    cost: 80,
    type: "consumable",
    effect: "hint",
    value: 1,
    purchased: false
  },
  {
    id: "equip-shield",
    name: "Knight's Shield",
    description: "Static body block gear that absorbs 1 wrong answer penalty cleanly during a round.",
    icon: "ShieldAlert",
    cost: 150,
    type: "equipment",
    effect: "shield",
    value: 1,
    eqSlot: "body",
    purchased: false,
    equipped: false
  },
  {
    id: "equip-hat",
    name: "Archmage Crown",
    description: "Spells deal 1.25x increased damage to monsters when worn. Leveling focus booster.",
    icon: "Crown",
    cost: 200,
    type: "equipment",
    effect: "multiplier",
    value: 1.25,
    eqSlot: "head",
    purchased: false,
    equipped: false
  },
  {
    id: "equip-boots",
    name: "Spangled Boots",
    description: "Increase points awarded on correct answers by 10% for speed calculations.",
    icon: "Sparkles",
    cost: 160,
    type: "equipment",
    effect: "multiplier",
    value: 1.1,
    eqSlot: "accessory",
    purchased: false,
    equipped: false
  }
];

export const BASE_BADGES: Badge[] = [
  {
    id: "badge-first",
    title: "Initiate Scout",
    description: "Successfully complete your first academic dungeon level.",
    icon: "Compass",
    category: "Milestone"
  },
  {
    id: "badge-perfect",
    title: "Pristine Execution",
    description: "Clear any standard dungeon layout without a single wrong answer.",
    icon: "ShieldCheck",
    category: "Mastery"
  },
  {
    id: "badge-boss",
    title: "Boss Slayer",
    description: "Defeat one of the ultimate Course Overseer bosses within and clear a full loop.",
    icon: "Swords",
    category: "Milestone"
  },
  {
    id: "badge-items",
    title: "Guild Collector",
    description: "Amass a collection of at least 3 items in your dungeon inventory.",
    icon: "Backpack",
    category: "Collector"
  },
  {
    id: "badge-coop",
    title: "Co-op Conqueror",
    description: "Engage in a collaborative Guild Team Dungeon Run and triumph over a Boss.",
    icon: "Users",
    category: "Social"
  },
  {
    id: "badge-all-clear",
    title: "Master of Academics",
    description: "Unlock and clear the full boss branches across all standard curriculum corridors.",
    icon: "Trophy",
    category: "Mastery"
  }
];

export const INITIAL_LEADERBOARD: any[] = [
  { id: "leader-1", rank: 1, name: "GigaByte_Knight", class: "DAA Paladin", score: 2450, avatar: "🛡️" },
  { id: "leader-2", rank: 2, name: "NullPointer_Lich", class: "C Necromancer", score: 2120, avatar: "☠️" },
  { id: "leader-3", rank: 3, name: "Decorator_Serpent", class: "Python Druid", score: 1980, avatar: "🐍" },
  { id: "leader-4", rank: 4, name: "Kernel_Panic_Lord", class: "OS Warlock", score: 1780, avatar: "⚡" },
  { id: "leader-5", rank: 5, name: "SYN_Ack_Ranger", class: "CN Archer", score: 1420, avatar: "🏹" },
  { id: "leader-6", rank: 6, name: "Big_O_Wizard", class: "DAA Academic", score: 1150, avatar: "🧙" },
  { id: "leader-7", rank: 7, name: "Malloc_Gremlin", class: "C Scavenger", score: 980, avatar: "⚙️" },
  { id: "leader-8", rank: 8, name: "Gil_Slayer", class: "Python Rogue", score: 850, avatar: "👤" },
  { id: "leader-9", rank: 9, name: "Page_Vault_Priest", class: "OS Cleric", score: 720, avatar: "📜" }
];
