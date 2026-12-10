// Expanded 44-Class Python Curriculum based on "Python Course 44-Class Teaching Notes.docx"
// Classes 1-3: Free Demo Classes (isDemo: true)
// Classes 4-24: Month 1 Paid (monthNumber: 1, isDemo: false)
// Classes 25-44: Month 2 Paid (monthNumber: 2, isDemo: false)
// videoUrl is null so instructor/admin can attach video links anytime.

const pythonModules = [
  {
    id: "py44-mod-1",
    title: "Phase 1: Python Basics (Classes 1–13)",
    monthNumber: 1,
    orderIndex: 1,
    description: "Setup, syntax, comments, input/output, variables, data types, numbers, casting, strings, string methods, f-strings, booleans, and operators."
  },
  {
    id: "py44-mod-2",
    title: "Phase 2: Control Flow (Classes 14–18)",
    monthNumber: 1,
    orderIndex: 2,
    description: "Conditional logic (if/elif/else, match/case), while loops, for loops, range, enumerate, and Mini Project 1."
  },
  {
    id: "py44-mod-3",
    title: "Phase 3: Data Structures (Classes 19–24)",
    monthNumber: 1,
    orderIndex: 3,
    description: "Lists, list comprehensions, tuples, sets, dictionaries, and Mini Project 2 (Student Record Manager)."
  },
  {
    id: "py44-mod-4",
    title: "Phase 4: Functions and Tools (Classes 25–37)",
    monthNumber: 2,
    orderIndex: 4,
    description: "Functions, *args/**kwargs, lambda, None, iterators, generators, modules, math, dates, JSON, try/except, RegEx, PIP, VirtualEnv, and Mini Project 3."
  },
  {
    id: "py44-mod-5",
    title: "Phase 5: Object-Oriented Programming (Classes 38–44)",
    monthNumber: 2,
    orderIndex: 5,
    description: "Classes & objects, __init__ & self, properties & class/static methods, dunder methods, inheritance, polymorphism, encapsulation, inner classes, and Final Project."
  }
];

const pythonLessons = [
  // ==================== PHASE 1: PYTHON BASICS (Month 1, Classes 1-13) ====================
  {
    id: "py44-c01",
    moduleId: "py44-mod-1",
    title: "Class 1: Python Intro and Setup",
    orderIndex: 1,
    monthNumber: 1,
    isDemo: true,
    durationMins: 90,
    description: "Free Demo Class 1 • Introduction to Python, career applications, installing Python & VS Code, and writing your very first program.",
    pdfUrl: `1. What is Python?
Python is a high-level, interpreted, general-purpose programming language created by Guido van Rossum in 1991. "High-level" means its syntax reads almost like plain English, letting beginners focus on problem-solving instead of complex memory management. "Interpreted" means Python executes code line by line through the Python interpreter without requiring a separate manual compilation step.

2. Why Learn Python? (Real-World Uses)
• Web Development: Backend servers using Django, Flask, and FastAPI.
• Data Science & AI: Machine learning, generative AI, Pandas, NumPy, PyTorch.
• Automation & Scripting: Renaming files, scraping websites, sending automated emails.
• Cybersecurity & Testing: Network scanning, log analysis, penetration testing scripts.
• Desktop Apps & Education: Beginner-friendly GUIs using Tkinter or PyQt.

3. Installing Python & Setting Up VS Code
• Download Python 3.x from python.org/downloads.
• IMPORTANT on Windows: Tick "Add python.exe to PATH" on the first screen of the installer before clicking Install Now!
• Verify installation in Command Prompt / Terminal: python --version
• Tools you can use: IDLE (comes built-in with Python), VS Code (recommended), or PyCharm.

4. Two Ways to Run Python Code
• Interactive Shell (REPL): Type python in terminal, get the >>> prompt, test one line at a time, type exit() to quit.
• Script File (.py): Save code in hello.py and run python hello.py in the terminal.`,
    codeUrl: `# Example 1: Your First Python Program (save as hello.py)
print("Hello, World!")
print("My name is Ali")
print("Welcome to Max Tech Computer Institute, Mingora Swat!")

# Example 2: Printing multiple lines and simple math
print("Python is awesome!")
print("2 + 3 =", 2 + 3)

# Terminal Commands (run in PowerShell / CMD, not inside .py file):
# python --version
# python hello.py`,
    assignmentUrl: `1. Install Python (with "Add Python to PATH" checked) and VS Code on your computer, then run Hello World from a .py file.
2. Write a Python program (about_me.py) that prints your full name, city, and favourite hobby on 3 separate lines.
3. Write 5 lines (as Python comments or in your notebook) describing 5 real-life industries or apps where Python is used.`
  },
  {
    id: "py44-c02",
    moduleId: "py44-mod-1",
    title: "Class 2: Python Syntax and Comments",
    orderIndex: 2,
    monthNumber: 1,
    isDemo: true,
    durationMins: 90,
    description: "Free Demo Class 2 • Mastering Python indentation rules, case sensitivity, IndentationError debugging, and writing meaningful comments.",
    pdfUrl: `1. Indentation Defines Code Blocks
Unlike C++, Java, or JavaScript which use curly braces { }, Python uses whitespace indentation (4 spaces by convention) to group statements belonging to an if condition, loop, or function.
• Mixing tabs and spaces or forgetting to indent causes an IndentationError.
• Always use 4 spaces per level (VS Code inserts 4 spaces automatically when you press Tab).

2. Python is Case-Sensitive
Uppercase and lowercase letters are treated as completely different names:
• Name, name, and NAME are three different identifiers.
• print() works, while Print() raises a NameError.

3. Comments & Docstrings
Comments are ignored by Python and exist to help humans understand the code.
• Single-line comments start with # (either on their own line or inline after code).
• Multi-line explanations or module/function documentation use triple quotes """ ... """ (docstrings).
• Good Rule: Comments should explain WHY a decision was made, not merely repeat WHAT the code literally says.`,
    codeUrl: `# Example 1: Valid indentation and comments
# Check if 5 is greater than 2 before displaying message
if 5 > 2:
    print("Five is greater than two")  # inline comment explaining block

"""
Multi-line comment / docstring:
This script demonstrates Python syntax rules,
case sensitivity, and block indentation.
"""
student_name = "Bilal"
Student_Name = "Ayesha"  # Different variable because Python is case-sensitive!
print(student_name, "and", Student_Name)
print("Done")

# Example 2: What causes IndentationError? (Try removing spaces before print!)
age = 18
if age >= 18:
    print("Eligible for admission")
    print("Welcome!")`,
    assignmentUrl: `1. Write a program with at least 3 meaningful comments explaining why each section exists.
2. Fix this broken code and explain the error:
   if 3 > 1:
   print("Three is greater than one")
3. Write a 3-line explanation on why indentation is mandatory in Python and how it improves readability.`
  },
  {
    id: "py44-c03",
    moduleId: "py44-mod-1",
    title: "Class 3: Python Output",
    orderIndex: 3,
    monthNumber: 1,
    isDemo: true,
    durationMins: 90,
    description: "Free Demo Class 3 • Deep dive into print(), sep and end parameters, and escape characters like \\n, \\t, \\\\, and \\\".",
    pdfUrl: `1. Printing Multiple Values
You can pass multiple items to print() separated by commas. Python automatically adds a single space between them.

2. Customizing print() with sep and end
• sep="...": Controls what appears BETWEEN multiple arguments (default is a single space " ").
• end="...": Controls what is printed AFTER the last argument (default is newline "\\n"). Setting end=" " or end="..." keeps the next print() on the same line!

3. Escape Characters in Strings
Escape characters start with a backslash \\ to represent special formatting:
• \\n : New line
• \\t : Horizontal tab (great for aligning columns)
• \\\\ : Literal backslash character
• \\" and \\' : Literal quotes inside strings without closing the string prematurely.`,
    codeUrl: `# Example 1: Comma-separated arguments, sep, and end
print("Hello", "World")                  # Hello World
print("A", "B", "C", sep="-")            # A-B-C
print("2026", "12", "02", sep="/")       # 2026/12/02

print("Loading", end="...")
print("Done!")                           # Prints on same line: Loading...Done!

# Example 2: Escape characters (\n, \t, \\, \")
print("Name:\tAli\nCity:\tMingora Swat")
print("Folder Path: C:\\Users\\Ali\\Python")
print("Quaid said, \"Work, work and work!\"")

# Example 3: Mini Receipt Layout
print("====== MAX TECH RECEIPT ======")
print("Item\t\tPrice")
print("Python Course\tRs. 6000")
print("Admission\tRs. 1000")
print("Total\t\tRs. 7000")`,
    assignmentUrl: `1. Print a formatted shop invoice (3 items, prices, and total) using \\t for columns and \\n for line breaks.
2. Print today's date in format 2026-12-02 using separate integer/string values and the sep="-" parameter.
3. Print a hollow or solid box of stars (5 rows) using multiple print() calls.`
  },
  {
    id: "py44-c04",
    moduleId: "py44-mod-1",
    title: "Class 4: Python User Input",
    orderIndex: 4,
    monthNumber: 1,
    isDemo: false,
    durationMins: 90,
    description: "Paid Class • Reading interactive keyboard input with input(), converting text to int/float, and building interactive calculators.",
    pdfUrl: `1. How input() Works
The built-in input("prompt") function pauses the program, shows a helpful prompt message, waits for the user to type and press Enter, and ALWAYS returns a string (str) — even if the user types digits like 25!

2. Converting Input for Calculations
If you try "10" + "5", Python joins text into "105" instead of adding 15!
• Use int(input(...)) for whole numbers (age, quantity, marks).
• Use float(input(...)) for decimal numbers (price, temperature, height).
• Tip: Typing non-digits like "abc" into int() throws a ValueError (which we will handle safely later with try/except).

3. Clear User Prompts
Always tell the user what format you expect (e.g., "Enter temperature in Celsius: ").`,
    codeUrl: `# Example 1: Reading text input
name = input("Enter your name: ")
city = input("Enter your city: ")
print("Welcome", name, "from", city)

# Example 2: Converting numeric input for addition
a = int(input("Enter first whole number: "))
b = int(input("Enter second whole number: "))
print("Sum =", a + b)
print("Average =", (a + b) / 2)

# Example 3: Using float() for decimals (Fee & Discount Calculator)
course_fee = float(input("Enter course fee (PKR): "))
discount = float(input("Enter discount (PKR): "))
print("Payable Fee = Rs.", course_fee - discount)`,
    assignmentUrl: `1. Ask the user for their name and current age, then print: "Ali will be 30 in X years" (or calculate how many years remain until age 30).
2. Read the length and width (decimals allowed) of a rectangle and print both its Area and Perimeter.
3. Read a temperature in Celsius and convert it to Fahrenheit using F = (C * 9 / 5) + 32.`
  },
  {
    id: "py44-c05",
    moduleId: "py44-mod-1",
    title: "Class 5: Python Variables",
    orderIndex: 5,
    monthNumber: 1,
    isDemo: false,
    durationMins: 90,
    description: "Paid Class • Variable assignment, naming conventions (snake_case), unpacking, swapping values, and intro to local vs global scope.",
    pdfUrl: `1. What is a Variable?
A variable is a named label pointing to a value stored in memory. Unlike C++ or Java, Python requires no type declaration (you just write age = 20).

2. Strict Variable Naming Rules
• Allowed characters: letters (a-z, A-Z), digits (0-9), and underscore (_).
• Cannot start with a digit (2name is invalid; name2 is valid).
• No spaces or hyphens (my-name is invalid; my_name is valid).
• Cannot use reserved Python keywords (class, for, if, def, True, return).
• Recommended Style: Use lowercase words separated by underscores (snake_case), such as student_name or total_fee.

3. Multiple Assignment & Unpacking
• Assign different values in one line: x, y, z = "Red", "Green", "Blue"
• Assign same value to multiple names: a = b = 10
• Swap two variables cleanly without a temporary variable: a, b = b, a
• Inspect any variable's type using type(var).`,
    codeUrl: `# Example 1: Naming & basic types
student_name = "Sara"
age = 20
height = 5.4
is_enrolled = True
print(student_name, age, height, is_enrolled)
print(type(age), type(height), type(student_name))

# Example 2: Multiple assignment and swapping
x, y, z = "Red", "Green", "Blue"
print(x, y, z)

a = b = 10
print("Before swap:", a, b)
a, b = 100, 200
a, b = b, a
print("After swap:", a, b)

# Example 3: Intro to Global vs Local variable
institute = "Max Tech"  # global variable
def show_info():
    room_note = "Lab 1"  # local variable
    print(institute, "-", room_note)

show_info()`,
    assignmentUrl: `1. Store your personal profile (name, father's name, city, course, fee) in 5 properly named snake_case variables and print them.
2. Take two variables x = 15 and y = 40, swap their values in one line using x, y = y, x, and print before/after.
3. Identify which of these variable names are invalid and explain why: 2name, my-name, _total, class, total_marks_2026.`
  },
  {
    id: "py44-c06",
    moduleId: "py44-mod-1",
    title: "Class 6: Python Data Types",
    orderIndex: 6,
    monthNumber: 1,
    isDemo: false,
    durationMins: 90,
    description: "Paid Class • Overview of Python's built-in data types, dynamic typing, type() vs isinstance(), and mutable vs immutable types.",
    pdfUrl: `1. Built-in Data Type Categories
• Text Type: str ("Hello")
• Numeric Types: int (10), float (3.14), complex (2+3j)
• Sequence Types: list ([1, 2]), tuple ((1, 2)), range (range(5))
• Mapping Type: dict ({"name": "Ali"})
• Set Types: set ({1, 2}), frozenset
• Boolean Type: bool (True, False)
• Binary Type: bytes (b"hi")
• None Type: NoneType (None)

2. Dynamic Typing
In Python, variables are not locked to one type forever. Python decides the type dynamically at runtime based on the assigned value (e.g., x = 5 can later be reassigned to x = "Five").

3. Checking Types & Mutability Preview
• type(x) returns the exact class of x.
• isinstance(x, int) checks whether x belongs to a type (returns True or False).
• Immutable types (cannot change in-place): int, float, str, tuple, bool.
• Mutable types (can change in-place): list, dict, set.`,
    codeUrl: `# Example 1: Inspecting all core Python data types
values = [
    "hi",          # str
    10,            # int
    3.14,          # float
    2 + 3j,        # complex
    [1, 2],        # list
    (1, 2),        # tuple
    {1, 2},        # set
    {"a": 1},      # dict
    True,          # bool
    b"ABC",        # bytes
    None           # NoneType
]

for v in values:
    print(repr(v), "->", type(v).__name__)

# Example 2: Dynamic typing and isinstance()
score = 95
print(isinstance(score, int))    # True
score = "Ninety Five"            # Reassigned to str dynamically
print(isinstance(score, str))    # True`,
    assignmentUrl: `1. Create one variable for each of the core data types (str, int, float, complex, list, tuple, set, dict, bool, None) and print its value alongside type().
2. Write a 2-column table in your notebook listing Mutable vs Immutable data types.
3. What is dynamic typing? Demonstrate it with a 4-line Python code example.`
  },
  {
    id: "py44-c07",
    moduleId: "py44-mod-1",
    title: "Class 7: Python Numbers",
    orderIndex: 7,
    monthNumber: 1,
    isDemo: false,
    durationMins: 90,
    description: "Paid Class • Integers (arbitrary precision), floats, complex numbers, scientific notation, math built-ins, and the random module.",
    pdfUrl: `1. Numeric Types in Detail
• int: Whole numbers of UNLIMITED size (positive or negative, e.g., 2 ** 1000 works without overflow!).
• float: Floating-point decimal numbers (e.g., 3.14, -0.05) and scientific notation using e (e.g., 35e3 = 35000.0).
• complex: Written with j for the imaginary part (e.g., 3 + 4j).

2. Essential Numeric Built-in Functions
• abs(x): Absolute (non-negative) value.
• round(x, n): Rounds x to n decimal places.
• pow(base, exp): Raises base to exp (same as base ** exp).
• min(a, b, ...) & max(a, b, ...): Smallest and largest values.

3. Random Numbers (import random)
• random.randint(a, b): Returns a random integer between a and b inclusive.`,
    codeUrl: `import random

x = 10
y = 2.5
z = 3 + 4j
sci = 35e3  # 35000.0

print(type(x), type(y), type(z), sci)
print("abs(-7.5):", abs(-7.5))
print("round(3.14159, 2):", round(3.14159, 2))
print("pow(2, 5):", pow(2, 5))
print("min / max:", min(4, 9, 1), max(4, 9, 1))

# Arbitrary-precision integer test
print("2^50 =", 2 ** 50)

# Simulating a 6-sided dice roll
dice = random.randint(1, 6)
print("Dice rolled:", dice)`,
    assignmentUrl: `1. Write a script that simulates rolling TWO dice using random.randint(1, 6) and prints each die plus their total.
2. Round the price 99.456 to 1 decimal place and 2 decimal places using round().
3. Print 2 ** 100 in Python and write 2 lines explaining why Python handles huge integers unlike C++ int.`
  },
  {
    id: "py44-c08",
    moduleId: "py44-mod-1",
    title: "Class 8: Python Casting",
    orderIndex: 8,
    monthNumber: 1,
    isDemo: false,
    durationMins: 90,
    description: "Paid Class • Explicit type conversion with int(), float(), str(), bool(), implicit promotion, and handling truncation vs errors.",
    pdfUrl: `1. Why Type Casting?
Data from files, web forms, and input() arrives as text (str). To do arithmetic or build formatted messages, we explicitly convert between types:
• int(x): Converts numeric strings ("25") or floats (7.9 -> 7, truncates decimal!) to integers. Note: int("3.99") fails with ValueError; first convert to float("3.99"), then int(...).
• float(x): Converts integers (5 -> 5.0) or decimal strings ("3.5") to floats.
• str(x): Converts numbers/booleans into strings so they can be concatenated with +.
• bool(x): Converts any value to True or False.

2. Implicit Conversion
When mixing an int and a float in math (5 + 2.0), Python automatically promotes the result to float (7.0) to preserve precision.`,
    codeUrl: `# Example 1: Explicit conversions
print(int("25") + 5)           # 30
print(float("3.5") * 2)        # 7.0
print(str(100) + " marks")     # "100 marks"

# Example 2: Truncation & multi-step float string conversion
print("int(7.9) ->", int(7.9)) # 7 (chops off .9, does not round!)
price_text = "3.99"
print("Two-step cast:", int(float(price_text)))  # 3

# Example 3: bool() casting & implicit float promotion
print(bool(0), bool(""), bool(" "), bool("hello"), bool([]))
result = 5 + 2.0
print(result, type(result))    # 7.0 <class 'float'>`,
    assignmentUrl: `1. Read two numbers as strings using input(), cast both to float, and print their sum and product.
2. Predict and verify the output of: bool(""), bool(" "), bool([]), bool(0.0), bool(-1).
3. Write code to convert the string "3.99" into the integer 3 (hint: two casting steps).`
  },
  {
    id: "py44-c09",
    moduleId: "py44-mod-1",
    title: "Class 9: Python Strings I (Basics and Slicing)",
    orderIndex: 9,
    monthNumber: 1,
    isDemo: false,
    durationMins: 90,
    description: "Paid Class • String indexing, negative indices, slicing [start:stop:step], string immutability, len(), membership (in), and looping.",
    pdfUrl: `1. Strings as Sequences
Strings can be written with single ('...'), double ("..."), or triple ("""...""") quotes. Every character sits at an index position starting from 0.
• Positive indexing: 0, 1, 2 ... (left to right)
• Negative indexing: -1 (last char), -2 (second last) ... (right to left)
• Immutability: You cannot modify a single character via s[0] = "X"; you must build a new string.

2. Slicing Syntax: s[start : stop : step]
• start is inclusive; stop is EXCLUSIVE (stops 1 before stop).
• Omit start to slice from index 0 (:6); omit stop to slice until the end (7:).
• step = -1 reverses the string: s[::-1]!

3. Useful Operations
• len(s): Total character count (including spaces).
• "Pro" in s / "Java" not in s: Check if a substring exists.
• for ch in s: Loop through every character.`,
    codeUrl: `s = "Python Programming"

# Indexing
print("First:", s[0], "| Last:", s[-1])
print("Length:", len(s))

# Slicing [start:stop:step]
print("First word:", s[0:6])      # Python
print("Second word:", s[7:])      # Programming
print("Every 2nd char:", s[::2])
print("Reversed:", s[::-1])       # gnimmargorP nohtyP

# Membership checks
print("'Pro' in s?", "Pro" in s)
print("'Java' not in s?", "Java" not in s)

# Looping through characters
for ch in "Swat":
    print(ch)`,
    assignmentUrl: `1. Ask the user for any word (at least 6 letters) and print its first 3 characters and last 3 characters using slicing.
2. Reverse any input sentence using string slicing s[::-1] and check if it is a palindrome (e.g., "madam").
3. Count the total characters in your full name WITHOUT spaces using replace() and len() (no loops allowed).`
  },
  {
    id: "py44-c10",
    moduleId: "py44-mod-1",
    title: "Class 10: Python Strings II (Methods)",
    orderIndex: 10,
    monthNumber: 1,
    isDemo: false,
    durationMins: 90,
    description: "Paid Class • Built-in string methods for changing case, cleaning whitespace, searching, splitting/joining, and validation checks.",
    pdfUrl: `Strings are immutable, so every string method returns a NEW modified string rather than changing the original in place!

1. Case Conversion Methods
• upper(), lower(), title(), capitalize(), swapcase()

2. Cleaning & Replacing
• strip() removes leading/trailing spaces; lstrip() left only; rstrip() right only.
• replace(old, new) substitutes all occurrences of a substring.

3. Splitting, Joining & Searching
• split() breaks a string into a list of words; "-".join(words) combines a list back into a string.
• find(sub) returns first index (-1 if missing); count(sub) counts occurrences.
• startswith(prefix), endswith(suffix) return True/False.

4. Validation Checks
• isdigit() (only digits), isalpha() (only letters), isalnum() (letters+digits), isspace().`,
    codeUrl: `text = "  python is fun and python is powerful  "

# Cleaning & Case
cleaned = text.strip()
print("Title:", cleaned.title())
print("Upper:", cleaned.upper())

# Replacing & Searching
print("Replace:", cleaned.replace("fun", "awesome"))
print("Count 'python':", cleaned.count("python"))
print("Index of 'fun':", cleaned.find("fun"))
print("Starts with 'python'?", cleaned.startswith("python"))

# Split & Join
words = cleaned.split()
print("Word list:", words, "| Word count:", len(words))
print("Slug:", "-".join(words))

# Validation
pin = "12345"
print("Valid numeric PIN?", pin.isdigit())`,
    assignmentUrl: `1. Ask the user for a sentence and print it in UPPERCASE, lowercase, and Title Case, along with the total word count.
2. Check whether an entered name starts with a capital letter (hint: name[0].isupper() or comparison).
3. Replace every space in an entered sentence with an underscore (_) and print the result.`
  },
  {
    id: "py44-c11",
    moduleId: "py44-mod-1",
    title: "Class 11: Python String Formatting",
    orderIndex: 11,
    monthNumber: 1,
    isDemo: false,
    durationMins: 90,
    description: "Paid Class • Modern f-strings, format specifiers for currency/decimals/alignment, zero padding, and expressions inside braces.",
    pdfUrl: `1. F-Strings (Python 3.6+ Recommended Standard)
Prefix a string with f or F and place variables or expressions directly inside { }:
• f"{name} is {age} years old"
• Expressions allowed: f"7 x 6 = {7 * 6}"

2. Format Specifiers Inside {value:spec}
• Decimals: {price:.2f} -> rounds to 2 decimal places (e.g., 1234.50).
• Thousands comma: {price:,.2f} -> adds commas (1,234.50).
• Percentage: {rate:.1%} -> multiplies by 100 and appends % (25.6%).
• Zero padding: {roll:04d} -> 0015 (great for Roll Numbers!).
• Column alignment: {text:<12} (left), {text:>12} (right), {text:^12} (center).

3. Legacy Styles (For Reading Older Code)
• "{} is {}".format("Ali", 20) and old % formatting.`,
    codeUrl: `name, price = "Python Book", 1234.5
print(f"{name} costs Rs. {price:,.2f}")
print("{} is {} years old".format("Ali", 20))
print(f"Quick math: 7 x 6 = {7 * 6}")

# Aligned Invoice Table
print(f"{'Item':<15}{'Qty':^6}{'Price':>10}")
print("-" * 31)
print(f"{'Notebook':<15}{2:^6}{250:>10.2f}")
print(f"{'USB Drive':<15}{1:^6}{1450:>10.2f}")

# Zero padding & percentage
roll_no = 7
score = 0.875
print(f"Admission Roll: MT-{roll_no:04d} | Score: {score:.1%}")`,
    assignmentUrl: `1. Print a neatly aligned 3-row restaurant/stationery bill using f-strings with left-aligned items and right-aligned 2-decimal prices.
2. Format 1234567 as 1,234,567 and format 0.256 as 25.6% using f-string specifiers.
3. Print a formatted Student ID Card using f-strings (Name, Roll No padded to 4 digits like 0042, Course, and Marks).`
  },
  {
    id: "py44-c12",
    moduleId: "py44-mod-1",
    title: "Class 12: Python Booleans",
    orderIndex: 12,
    monthNumber: 1,
    isDemo: false,
    durationMins: 90,
    description: "Paid Class • Boolean logic (True/False), comparison results, truthy vs falsy values, and isinstance() checks.",
    pdfUrl: `1. What is a Boolean?
A boolean represents one of two truth values: True or False (note the capital T and F). Comparison expressions like 10 > 9 or "a" in "cat" always evaluate to a boolean.

2. Truthy and Falsy Values
When passed to bool() or used inside an if condition, Python treats certain empty/zero values as False ("Falsy"):
• Falsy values: False, None, 0, 0.0, "" (empty string), [] (empty list), () (empty tuple), {} (empty dict), set().
• Truthy values: Almost everything else — including non-zero numbers (-5, 0.1), non-empty strings (" " or "0"), and non-empty collections!

3. Practical Usage
Truthy/falsy behavior makes checks clean: if student_name: checks if the user actually typed something rather than leaving it blank.`,
    codeUrl: `# Comparison & membership expressions return bool
print(10 > 9, 10 == 9, "a" in "cat")

# Testing Truthy vs Falsy values
print("bool('Hi'):", bool("Hi"))       # True
print("bool(' '):", bool(" "))         # True (space is a character!)
print("bool(''):", bool(""))           # False
print("bool(0):", bool(0))             # False
print("bool(-5):", bool(-5))           # True
print("bool([1]):", bool([1]))         # True
print("bool([]):", bool([]))           # False
print("bool(None):", bool(None))       # False

age = 18
is_adult = age >= 18
print("Is adult?", is_adult, "| Type check:", isinstance(age, int))`,
    assignmentUrl: `1. Ask the user for a number and print boolean answers for three questions: Is it positive? Is it even? Is it greater than 100?
2. Write down your predictions for bool() on 8 different values (including "", "0", " ", 0, -10, None, [], [0]) BEFORE running them in Python, then verify.
3. Write a 4-line note explaining the difference between Truthy and Falsy values with real examples.`
  },
  {
    id: "py44-c13",
    moduleId: "py44-mod-1",
    title: "Class 13: Python Operators",
    orderIndex: 13,
    monthNumber: 1,
    isDemo: false,
    durationMins: 90,
    description: "Paid Class • Arithmetic (+ - * / // % **), assignment, comparison, logical, identity, membership, bitwise, and operator precedence.",
    pdfUrl: `1. Operator Categories
• Arithmetic: + (add), - (sub), * (mul), / (float division), // (floor integer division), % (modulus remainder), ** (exponent/power).
• Assignment: =, +=, -=, *=, /=, //=, %=, **= (shorthand updates like score += 10).
• Comparison: == (equal), != (not equal), >, <, >=, <=.
• Logical: and (both True), or (at least one True), not (flips True/False).
• Identity: is, is not (checks if two variables point to the exact same object in memory, best used with None).
• Membership: in, not in (checks if an item exists inside a string/list/dict).
• Bitwise (overview): & (AND), | (OR), ^ (XOR), ~ (NOT), << (left shift), >> (right shift).

2. Operator Precedence (PEMDAS Order)
() -> ** -> * / // % -> + - -> Comparisons (==, <, in, is) -> not -> and -> or.
Tip: Use parentheses () whenever an expression might look ambiguous!`,
    codeUrl: `a, b = 17, 5

# Arithmetic
print("Add:", a + b, "| Div:", a / b, "| Floor Div:", a // b, "| Remainder:", a % b, "| Power:", 2 ** 5)

# Assignment shorthand
x = 10
x += 5   # x is now 15
x *= 2   # x is now 30
print("Updated x:", x)

# Logical & Membership
print("Both positive?", a > 0 and b > 0)
print("Either > 20?", a > 20 or b > 20)
print("Negated:", not (a == b))
print("Membership:", 3 in [1, 2, 3])

# Precedence example: ** runs before *, which runs before +
print("2 + 3 * 4 ** 2 =", 2 + 3 * 4 ** 2)  # 2 + 3 * 16 = 50`,
    assignmentUrl: `1. Read a total number of seconds (e.g., 3665) from the user and convert it into Hours, Minutes, and Seconds using // and %.
2. Ask for a number and print True if it is divisible by BOTH 3 and 5 (hint: n % 3 == 0 and n % 5 == 0).
3. Evaluate 10 - 2 ** 3 // 3 * 2 step-by-step on paper first, then run it in Python to check your answer.`
  },

  // ==================== PHASE 2: CONTROL FLOW (Month 1, Classes 14-18) ====================
  {
    id: "py44-c14",
    moduleId: "py44-mod-2",
    title: "Class 14: Python If...Else",
    orderIndex: 14,
    monthNumber: 1,
    isDemo: false,
    durationMins: 90,
    description: "Paid Class • Conditional branching with if, elif, else, nested conditions, ternary expressions, and the pass placeholder.",
    pdfUrl: `1. Conditional Branching
• if condition: executes an indented block when condition is True.
• elif another_condition: ("else if") checks a follow-up condition only if previous ones failed.
• else: catches all remaining cases when every condition above is False.
• Don't forget the colon (:) at the end of if/elif/else headers!

2. Nested If & Ternary Short-Hand
• You can place an if inside another if for multi-level rules (e.g., checking fee status after checking login).
• Ternary conditional expression (one-liner): status = "Adult" if age >= 18 else "Minor"
• pass: Used as a temporary empty placeholder inside a block you haven't coded yet without getting a SyntaxError.`,
    codeUrl: `# Example 1: Grading system with if / elif / else
marks = int(input("Enter student marks (0-100): "))
if marks >= 80:
    print("Grade A (Distinction)")
elif marks >= 60:
    print("Grade B (First Division)")
elif marks >= 40:
    print("Grade C (Pass)")
else:
    print("Fail - Reappear")

# Example 2: Ternary expression
age = 20
category = "Adult" if age >= 18 else "Minor"
print("Category:", category)

# Example 3: Nested if with pass placeholder
fee_paid = True
attendance = 85
if fee_paid:
    if attendance >= 75:
        print("Eligible for Final Exam")
    else:
        print("Low attendance warning")
else:
    pass  # To be implemented next week`,
    assignmentUrl: `1. Ask the user for a number and print whether it is Positive, Negative, or Zero.
2. Build a Leap Year Checker: a year is leap if divisible by 4, EXCEPT years divisible by 100 are not leap unless also divisible by 400.
3. Read 3 numbers from the user and print the largest one WITHOUT using max().`
  },
  {
    id: "py44-c15",
    moduleId: "py44-mod-2",
    title: "Class 15: Python Match",
    orderIndex: 15,
    monthNumber: 1,
    isDemo: false,
    durationMins: 90,
    description: "Paid Class • Structural pattern matching with match/case (Python 3.10+), OR patterns (|), default wildcard (_), and case guards.",
    pdfUrl: `1. Cleaner Multi-Way Choices (Python 3.10+)
match / case replaces long chains of elif var == value: with a clean, readable structure similar to switch-case in other languages (without needing break!).

2. Key Pattern Features
• Exact value match: case 1:, case "admin":
• Combine multiple options with pipe |: case 6 | 7: (matches 6 or 7).
• Default / Fallback case: case _: matches anything not caught above.
• Case Guards: Add an extra if condition on a pattern: case s if s >= 80:`,
    codeUrl: `# Example 1: Day switcher with combined cases & wildcard
day = int(input("Enter day number (1-7): "))
match day:
    case 1:
        print("Monday")
    case 2:
        print("Tuesday")
    case 3 | 4 | 5:
        print("Mid-week working day")
    case 6 | 7:
        print("Weekend!")
    case _:
        print("Invalid day number")

# Example 2: Match with Guards (if conditions inside cases)
score = int(input("Enter exam score: "))
match score:
    case s if s >= 80:
        print("Excellent (Grade A)")
    case s if s >= 60:
        print("Good (Grade B)")
    case _:
        print("Keep practicing")`,
    assignmentUrl: `1. Write a menu calculator using match/case: Choice 1 = Add, 2 = Subtract, 3 = Multiply, 4 = Divide on two numbers entered by the user.
2. Ask for a month number (1–12) and print the month name and total number of days using match with |.
3. Rewrite the Grade calculator from Class 14 using match/case with case guards.`
  },
  {
    id: "py44-c16",
    moduleId: "py44-mod-2",
    title: "Class 16: Python While Loops",
    orderIndex: 16,
    monthNumber: 1,
    isDemo: false,
    durationMins: 90,
    description: "Paid Class • Indefinite repetition with while loops, loop counters, sentinel exit values, break, continue, and while...else.",
    pdfUrl: `1. How while Loops Work
A while condition: loop keeps repeating its indented body as long as condition remains True.
• Always update your counter or exit condition inside the loop, otherwise you create an infinite loop! (Press Ctrl+C in terminal to stop an infinite loop).

2. Loop Control Statements
• break: Immediately exits the loop completely.
• continue: Skips the remaining lines in the current iteration and jumps back to check the condition.
• else block on while: Runs once ONLY if the loop finishes naturally without hitting break.

3. Common Patterns
• Counter loop: i = 1; while i <= 5: ... i += 1
• Accumulator + Sentinel loop: Keep asking user for numbers until they type 0 to stop.`,
    codeUrl: `# Example 1: Basic counter loop
i = 1
while i <= 5:
    print("Step:", i)
    i += 1

# Example 2: Sentinel loop (0 stops input) with continue
total = 0
while True:
    n = int(input("Enter a positive number (0 to stop): "))
    if n == 0:
        break
    if n < 0:
        print("Skipping negative number!")
        continue
    total += n
print("Total sum =", total)

# Example 3: while...else (Login attempts)
attempts = 0
while attempts < 3:
    pwd = input("Enter PIN: ")
    if pwd == "1234":
        print("Access Granted!")
        break
    attempts += 1
else:
    print("Account locked: too many failed attempts.")`,
    assignmentUrl: `1. Print the multiplication table of any number entered by the user (e.g., 7 x 1 = 7 up to 7 x 10 = 70) using a while loop.
2. Read an integer (e.g., 452) and calculate the sum of its digits (4+5+2 = 11) using % 10 and // 10 inside a while loop.
3. Build a password checker that allows up to 3 attempts and locks out with while...else if all 3 fail.`
  },
  {
    id: "py44-c17",
    moduleId: "py44-mod-2",
    title: "Class 17: Python For Loops and Range",
    orderIndex: 17,
    monthNumber: 1,
    isDemo: false,
    durationMins: 90,
    description: "Paid Class • Iterating over sequences with for, mastering range(start, stop, step), enumerate(), and nested loops for patterns.",
    pdfUrl: `1. Iterating Sequences
for item in sequence: visits each element of a string, list, tuple, set, or dict one by one cleanly without manual index counters.

2. The range() Function
• range(5) -> 0, 1, 2, 3, 4 (stop is ALWAYS excluded!)
• range(1, 6) -> 1, 2, 3, 4, 5
• range(1, 11, 2) -> 1, 3, 5, 7, 9 (step of 2)
• Countdown: range(10, 0, -1)

3. Useful Loop Tools
• enumerate(items, start=1): Gives both index and value simultaneously.
• Nested loops: A loop inside another loop (used for grids, tables, star patterns).
• break, continue, and for...else work just like in while loops.`,
    codeUrl: `# Example 1: Iterating strings & range
for ch in "Swat":
    print(ch, end=" ")
print()

for i in range(1, 11, 2):
    print(i, end=" ")
print()

# Example 2: enumerate() with index
courses = ["Python 3", "Web Design", "Machine Learning"]
for idx, course in enumerate(courses, start=1):
    print(f"{idx}. {course}")

# Example 3: Nested loops for star triangle
for row in range(1, 5):
    for col in range(row):
        print("*", end=" ")
    print()`,
    assignmentUrl: `1. Print all numbers between 1 and 100 that are divisible by 7 using range() and for.
2. Print a centered pyramid star pattern of height 5 using nested for loops.
3. Compute the Factorial of N AND print the first 10 terms of the Fibonacci series using loops.
4. Print all prime numbers between 1 and 50 using nested loops and for...else.`
  },
  {
    id: "py44-c18",
    moduleId: "py44-mod-2",
    title: "Class 18: Revision and Mini Project 1",
    orderIndex: 18,
    monthNumber: 1,
    isDemo: false,
    durationMins: 90,
    description: "Paid Class • Phase 1 & 2 Revision Quiz + Hands-on Mini Project 1: Number Guessing Game & Menu Calculator.",
    pdfUrl: `1. Phase 1 & 2 Quick Revision Topics
• Variables, snake_case, dynamic typing, int() / float() / str() casting.
• String slicing s[::-1], string methods, and f-strings f"{val:,.2f}".
• Precedence of **, //, %, logical and/or/not.
• Branching with if/elif/else and match/case.
• Repetition with while (sentinel loops), for + range(), break, continue, else.

2. Mini Project 1 Objectives
Combine random numbers, user input, conditionals, attempt counters, and loop...else into a polished interactive CLI game!`,
    codeUrl: `import random

secret = random.randint(1, 20)
attempts = 0
max_attempts = 5

print("=== NUMBER GUESSING GAME (1 to 20) ===")
while attempts < max_attempts:
    guess = int(input(f"Attempt {attempts + 1}/{max_attempts} - Your guess: "))
    attempts += 1

    if guess == secret:
        print(f"Correct! You won in {attempts} tries!")
        break
    elif guess < secret:
        print("Too low! Try higher.")
    else:
        print("Too high! Try lower.")
else:
    print(f"Game over! The secret number was {secret}.")`,
    assignmentUrl: `1. Extend the Number Guessing Game to ask "Play again? (y/n)" and keep track of total wins and best score.
2. Build a Repeating Menu Calculator using a while loop and match/case (Add, Subtract, Multiply, Divide, Power, Exit).
3. Build a Simple ATM Simulator (initial balance Rs. 10,000) supporting Check Balance, Deposit, and Withdraw (prevent negative or overdraft withdrawals!).`
  },

  // ==================== PHASE 3: DATA STRUCTURES (Month 1, Classes 19-24) ====================
  {
    id: "py44-c19",
    moduleId: "py44-mod-3",
    title: "Class 19: Python Lists I",
    orderIndex: 19,
    monthNumber: 1,
    isDemo: false,
    durationMins: 90,
    description: "Paid Class • Creating mutable ordered lists, indexing/slicing, and modifying elements with append, insert, extend, remove, and pop.",
    pdfUrl: `1. List Properties
A list stores multiple items in one variable: fruits = ["apple", "banana", "cherry"].
• Ordered: Items keep their insertion order.
• Mutable (Changeable): Unlike strings, you can add, replace, or delete items directly.
• Allows duplicates and mixed data types.

2. Modifying Lists
• Replace by index or slice: fruits[1] = "kiwi" or nums[1:3] = [20, 30]
• Add items: append(x) (adds to end), insert(i, x) (inserts at index), extend(other_list) (adds multiple items).
• Remove items: remove(val) (deletes first matching value), pop(i) (removes & returns item at index or last item), del list[i], clear() (empties list).`,
    codeUrl: `fruits = ["apple", "banana", "cherry"]
print("First:", fruits[0], "| Last:", fruits[-1], "| Slice:", fruits[0:2])

# Adding & Replacing
fruits.append("mango")
fruits.insert(1, "orange")
fruits[2] = "kiwi"
print("After edits:", fruits)

# Removing
fruits.remove("apple")
last_item = fruits.pop()
print("Popped:", last_item, "| Remaining:", fruits)
print("Count:", len(fruits), "| Has kiwi?", "kiwi" in fruits)`,
    assignmentUrl: `1. Create a list of 5 friends, add 1 new friend at index 2 using insert(), remove 1 friend, and print the final sorted list.
2. Ask the user for 5 numbers inside a loop, append them into a list, and print the sum, average, and largest value.
3. Given a list of 6 items, replace the middle 2 items in one statement using slice assignment.`
  },
  {
    id: "py44-c20",
    moduleId: "py44-mod-3",
    title: "Class 20: Python Lists II",
    orderIndex: 20,
    monthNumber: 1,
    isDemo: false,
    durationMins: 90,
    description: "Paid Class • List comprehensions, sorting with sort()/sorted(key=...), safe copying vs aliasing, and 2D nested lists (matrices).",
    pdfUrl: `1. List Comprehension (Pythonic Superpower)
Create transformed/filtered lists in a single readable line:
• Syntax: [expression for item in iterable if condition]
• Example: squares = [n ** 2 for n in nums if n % 2 == 1]

2. Sorting & Copying Safely
• list.sort() modifies the list IN PLACE and returns None.
• sorted(list) leaves the original intact and returns a NEW sorted list.
• Case-insensitive sort: names.sort(key=str.lower).
• WARNING — Aliasing Trap: Writing b = a does NOT copy the list; both names share the same list! Always use b = a.copy() or b = list(a).

3. Nested Lists (2D Matrix)
A list of lists represents grids/tables: matrix[row][col].`,
    codeUrl: `# List comprehension
nums = [5, 2, 9, 1, 7]
odd_squares = [n ** 2 for n in nums if n % 2 == 1]
print("Odd squares:", odd_squares)

# Sorting
print("Descending:", sorted(nums, reverse=True))
names = ["sara", "Ali", "zaid"]
names.sort(key=str.lower)
print("Case-insensitive sorted:", names)

# Safe copy vs alias
a = [1, 2, 3]
b = a.copy()
b.append(4)
print("Original a:", a, "| Independent copy b:", b)

# 2D Nested List (Matrix)
matrix = [[1, 2, 3], [4, 5, 6]]
print("Row 1 Col 0:", matrix[1][0])`,
    assignmentUrl: `1. Remove duplicate values from a list [1, 3, 2, 1, 4, 3, 5] while preserving the original order (do not just convert to set).
2. Use list comprehensions to build: (a) all even numbers 1–50, and (b) cubes of numbers 1–10.
3. Find the second largest number in a list of numbers without using sort().
4. Create a 3x3 matrix using nested lists and print the sum of each row.`
  },
  {
    id: "py44-c21",
    moduleId: "py44-mod-3",
    title: "Class 21: Python Tuples",
    orderIndex: 21,
    monthNumber: 1,
    isDemo: false,
    durationMins: 90,
    description: "Paid Class • Immutable tuples, single-item tuple syntax, packing & star-unpacking, and when to prefer tuples over lists.",
    pdfUrl: `1. What is a Tuple?
Tuples are ordered, IMMUTABLE sequences written with parentheses ().
• Why use tuples? They are faster than lists, protect fixed data from accidental edits (GPS coordinates, RGB colors, weekdays), and can serve as dictionary keys.
• One-item trap: (5) is just the integer 5! A single-element tuple MUST have a trailing comma: (5,).

2. Packing, Unpacking & Workaround Edits
• Unpacking: x, y = (10, 20)
• Star unpacking (*rest): first, *middle, last = (1, 2, 3, 4, 5) collects middle as [2, 3, 4].
• Because tuples cannot be modified directly, convert tuple -> list, edit it, and convert back with tuple().`,
    codeUrl: `# Packing and Unpacking
point = (10, 20)
x, y = point
print("X:", x, "Y:", y)

# Single-item tuple requires trailing comma
single = (5,)
print("Type of (5,):", type(single))

# Star unpacking
first, *middle, last = (1, 2, 3, 4, 5)
print("First:", first, "| Middle:", middle, "| Last:", last)

# Updating a tuple via list conversion
t = ("a", "b", "c")
temp = list(t)
temp[1] = "z"
t = tuple(temp)
print("Updated tuple:", t, "| Count of 'a':", t.count("a"))`,
    assignmentUrl: `1. Store 5 student marks in a tuple and print the minimum, maximum, sum, and count of marks equal to 80.
2. Swap two tuple variables t1 = (1, 2) and t2 = (3, 4) using tuple unpacking.
3. Write 4 lines explaining why tuples are faster and safer than lists, and when you should pick a tuple.`
  },
  {
    id: "py44-c22",
    moduleId: "py44-mod-3",
    title: "Class 22: Python Sets",
    orderIndex: 22,
    monthNumber: 1,
    isDemo: false,
    durationMins: 90,
    description: "Paid Class • Unordered unique collections (set), mathematical operations (union, intersection, difference), and deduplication.",
    pdfUrl: `1. Set Characteristics
Sets store unique items with NO duplicates and NO fixed order/index: s = {1, 2, 3}.
• Empty Set Trap: {} creates an empty DICT, NOT a set! Always write set() for an empty set.
• Sets cannot hold mutable items like lists, though the set itself allows add() and remove().

2. Adding & Removing
• add(x), update(iterable)
• remove(x) raises KeyError if x is missing; discard(x) silently ignores missing items (safer!).

3. Set Math Operations
• Union (all unique items): a | b or a.union(b)
• Intersection (common items): a & b or a.intersection(b)
• Difference (in a, not b): a - b or a.difference(b)
• Symmetric Difference (in either, not both): a ^ b`,
    codeUrl: `a = {1, 2, 3, 4}
b = {3, 4, 5, 6}

print("Union:", a | b)
print("Intersection:", a & b)
print("Difference (a - b):", a - b)
print("Symmetric Diff:", a ^ b)

# Instant deduplication
raw_rolls = [101, 102, 102, 103, 101, 104]
unique_rolls = list(set(raw_rolls))
print("Unique rolls:", unique_rolls)

# Safe add and discard
a.add(10)
a.discard(999)  # No crash even though 999 is not in a
print("Final set a:", a)`,
    assignmentUrl: `1. Given two sets of enrolled courses for Student A and Student B, print: common courses, courses only A takes, and all unique courses combined.
2. Ask the user for a sentence and count how many UNIQUE words it contains using split() and set().
3. Write a one-line check that returns True if a list contains any duplicate items (compare len(list) vs len(set(list))).`
  },
  {
    id: "py44-c23",
    moduleId: "py44-mod-3",
    title: "Class 23: Python Dictionaries",
    orderIndex: 23,
    monthNumber: 1,
    isDemo: false,
    durationMins: 90,
    description: "Paid Class • Key-value mapping dictionaries, safe .get() lookups, looping with .items(), nested dicts, and dict comprehensions.",
    pdfUrl: `1. Key-Value Data Storage
Dictionaries store pairs of unique keys mapped to values: student = {"name": "Ali", "age": 20}.
• Keys must be immutable (strings, ints, tuples) and unique; values can be anything (even lists or other dicts!).
• Ordered since Python 3.7+.

2. Safe Access & Updates
• student["name"] gets value, or crashes with KeyError if key doesn't exist.
• student.get("phone", "N/A") safely returns a fallback default ("N/A") if missing!
• Add / Update: d[key] = val or d.update({...})
• Remove: pop(key), del d[key], clear()

3. Iteration & Comprehensions
• Loop over keys, values, or both: for k, v in d.items():
• Dict comprehension: squares = {n: n**2 for n in range(1, 6)}`,
    codeUrl: `student = {"name": "Ali", "age": 20, "city": "Mingora Swat"}

# Safe lookup vs direct access
print(student["name"], "| Phone:", student.get("phone", "Not provided"))

# Add and update keys
student["age"] = 21
student["grade"] = "A"

# Loop key-value pairs
for k, v in student.items():
    print(f"{k:<8} -> {v}")

# Dictionary comprehension
squares = {n: n ** 2 for n in range(1, 6)}
print("Squares:", squares)

# Nested dictionary
classes = {
    "BatchA": {"Ali": 88, "Bilal": 76},
    "BatchB": {"Sara": 94, "Ayesha": 91}
}
print("Sara's marks:", classes["BatchB"]["Sara"])`,
    assignmentUrl: `1. Count the frequency of every character in a word entered by the user using a dictionary (e.g., "banana" -> {'b':1, 'a':3, 'n':2}).
2. Build a Menu-driven Phone Book using a dictionary: Add contact, Search by name, Delete contact, and List all contacts.
3. Given a dictionary of student marks {"Ali": 78, "Sara": 92, "Hamza": 85}, print the topper's name and the class average.`
  },
  {
    id: "py44-c24",
    moduleId: "py44-mod-3",
    title: "Class 24: Revision and Mini Project 2",
    orderIndex: 24,
    monthNumber: 1,
    isDemo: false,
    durationMins: 90,
    description: "Paid Class • Phase 3 Data Structures Comparison & Mini Project 2: Interactive Student Record Manager.",
    pdfUrl: `1. Choosing the Right Data Structure
• List [ ]: Ordered, Mutable, Allows Duplicates -> Use for sequences that grow/shrink (shopping cart, logs).
• Tuple ( ): Ordered, Immutable, Allows Duplicates -> Use for fixed records (coordinates, RGB, constants).
• Set { }: Unordered, Mutable, NO Duplicates -> Use for uniqueness & set math (tags, unique IDs).
• Dict {k:v}: Ordered Keys, Mutable, Unique Keys -> Use for fast lookup records (student profiles, JSON data).

2. Mini Project 2: Student Record Manager
Uses a dictionary mapping roll_no -> {"name": ..., "marks": [...]}, match/case menu, list comprehensions for parsing marks, and formatted f-string reports.`,
    codeUrl: `students = {}

while True:
    print("\n1. Add Student  2. View All  3. Search  4. Delete  5. Exit")
    choice = input("Choice: ").strip()

    match choice:
        case "1":
            roll = input("Roll no: ").strip()
            name = input("Student Name: ").strip()
            marks_input = input("Marks (space separated, e.g. 80 85 90): ").split()
            students[roll] = {"name": name, "marks": [int(m) for m in marks_input]}
            print("Saved!")
        case "2":
            print(f"{'Roll':<8}{'Name':<15}{'Average':>8}")
            for roll, info in students.items():
                avg = sum(info["marks"]) / len(info["marks"]) if info["marks"] else 0
                print(f"{roll:<8}{info['name']:<15}{avg:>8.1f}")
        case "3":
            roll = input("Enter Roll no to search: ").strip()
            print(students.get(roll, "Student not found"))
        case "4":
            roll = input("Enter Roll no to delete: ").strip()
            removed = students.pop(roll, None)
            print("Deleted!" if removed else "Not found.")
        case "5":
            print("Exiting Student Manager.")
            break
        case _:
            print("Invalid option.")`,
    assignmentUrl: `1. Add Option 6 "Top Student" to the Student Record Manager to display the student with the highest average.
2. Build a Word Frequency Counter for a user-entered paragraph that displays the top 5 most common words.
3. Build a Shopping Cart using a dictionary {item_name: {"price": p, "qty": q}} and print an itemized receipt with grand total.`
  },

  // ==================== PHASE 4: FUNCTIONS AND TOOLS (Month 2, Classes 25-37) ====================
  {
    id: "py44-c25",
    moduleId: "py44-mod-4",
    title: "Class 25: Python Functions I",
    orderIndex: 25,
    monthNumber: 2,
    isDemo: false,
    durationMins: 90,
    description: "Paid Class (Month 2) • Defining reusable functions with def, parameters vs arguments, return values, default parameters, and docstrings.",
    pdfUrl: `1. Why Functions?
Functions package reusable logic so you write code once and call it cleanly from anywhere (DRY: Don't Repeat Yourself).
• Define with def func_name(params): and execute with func_name(args).
• Parameters are variable names in the def header; Arguments are actual values passed during the call.

2. Return Values & Defaults
• return sends a result back to the caller and ends the function.
• A function without return implicitly returns None!
• Default parameters (e.g., greeting="Hello") make arguments optional; they must come AFTER required parameters.
• Keyword arguments allow calling in any order: greet(greeting="Salam", name="Sara").
• Docstrings (triple quotes on the first line inside def) document what the function does.`,
    codeUrl: `def greet(name, greeting="Hello"):
    """Return a formatted greeting message."""
    return f"{greeting}, {name}!"

print(greet("Ali"))                         # Uses default greeting
print(greet(greeting="Salam", name="Sara")) # Keyword arguments

def rectangle_stats(length, width):
    """Calculate area and perimeter of a rectangle."""
    area = length * width
    perimeter = 2 * (length + width)
    return area, perimeter  # Returns a tuple of two values

a, p = rectangle_stats(5, 3)
print(f"Area = {a}, Perimeter = {p}")`,
    assignmentUrl: `1. Write a function is_even(n) that returns True if n is even and False otherwise.
2. Write two functions factorial(n) and is_prime(n) and test them on multiple numbers.
3. Write a function stats(a, b, c) that returns BOTH the sum and average of 3 numbers, then unpack and print them.`
  },
  {
    id: "py44-c26",
    moduleId: "py44-mod-4",
    title: "Class 26: Python Functions II",
    orderIndex: 26,
    monthNumber: 2,
    isDemo: false,
    durationMins: 90,
    description: "Paid Class • *args and **kwargs, LEGB variable scope, lambda expressions, map/filter/sorted keys, and recursion.",
    pdfUrl: `1. Flexible Arguments (*args and **kwargs)
• *args packs any number of extra positional arguments into a TUPLE.
• **kwargs packs any number of keyword arguments into a DICTIONARY.

2. Variable Scope (LEGB Rule)
Python looks up names in order: Local -> Enclosing -> Global -> Built-in.
• Modifying a global variable from inside a function requires the global keyword (generally avoid unless needed; prefer returning values).

3. Lambda, Higher-Order Functions & Recursion
• lambda args: expr creates tiny anonymous one-line functions — great as key= in sorted(), map(), filter().
• Recursion: A function that calls itself on a smaller problem, MUST have a base case to stop!`,
    codeUrl: `# *args and **kwargs
def total(*args):
    return sum(args)

def profile(**kwargs):
    for k, v in kwargs.items():
        print(f"{k} = {v}")

print("Total:", total(10, 20, 30, 40))
profile(name="Ali", city="Swat", course="Python 3")

# Lambda with map, filter, and sorted
nums = [1, 2, 3, 4, 5, 6]
squares = list(map(lambda x: x ** 2, nums))
evens = list(filter(lambda n: n % 2 == 0, nums))
print("Squares:", squares, "| Evens:", evens)

# Recursion with base case
def fact(n):
    if n <= 1:
        return 1
    return n * fact(n - 1)

print("5! =", fact(5))`,
    assignmentUrl: `1. Write a function my_max(*args) using *args that finds the maximum number without calling Python's built-in max().
2. Write recursive functions for: (a) nth Fibonacci number, and (b) sum of digits of a positive integer.
3. Sort a list of student tuples [("Ali", 78), ("Sara", 95), ("Bilal", 82)] by marks descending using sorted(..., key=lambda ..., reverse=True).`
  },
  {
    id: "py44-c27",
    moduleId: "py44-mod-4",
    title: "Class 27: Python None",
    orderIndex: 27,
    monthNumber: 2,
    isDemo: false,
    durationMins: 90,
    description: "Paid Class • Understanding None (NoneType), identity checks (is None), and avoiding the mutable default argument trap.",
    pdfUrl: `1. Understanding None
None is Python's single special object representing "no value" or "not found" (type is NoneType).
• None is NOT the same as 0, False, or "".
• Best Practice: Always compare using is None or is not None instead of == None.

2. The Classic Mutable Default Argument Bug!
NEVER write def add_item(item, items=[]):. Default values are evaluated ONLY ONCE when Python defines the function — meaning every call would accidentally share and mutate the SAME list!
• Fix: Set items=None, then inside the function write:
  if items is None:
      items = []`,
    codeUrl: `result = None
print("Is None?", result is None, "| Type:", type(result))

def no_return():
    pass

print("Function without return gives:", no_return())

# Safe mutable default pattern using None
def add_item(item, items=None):
    if items is None:
        items = []
    items.append(item)
    return items

print(add_item("Python"))   # ['Python'] - fresh list!
print(add_item("Django"))   # ['Django'] - independent fresh list!

# Lookup returning None when missing
scores = {"Ali": 85, "Sara": 92}
mark = scores.get("Bilal")
if mark is None:
    print("Student not found in records.")`,
    assignmentUrl: `1. Write a function find_student(records, name) that returns the student's marks if present, or None if not found, and check the result with is None.
2. Intentionally write the buggy def append_bug(x, lst=[]) example, call it twice, show why it fails, then fix it using None.
3. Write short code tests showing differences between None, 0, "", and False (comparing types and == checks).`
  },
  {
    id: "py44-c28",
    moduleId: "py44-mod-4",
    title: "Class 28: Python Iterators",
    orderIndex: 28,
    monthNumber: 2,
    isDemo: false,
    durationMins: 90,
    description: "Paid Class • Iterable vs Iterator protocol (__iter__ / __next__), StopIteration, custom iterator classes, and memory-saving generators (yield).",
    pdfUrl: `1. Iterables vs Iterators
• Iterable: Any collection you can loop over (list, tuple, str, dict, set). Calling iter(obj) produces an Iterator.
• Iterator: A stateful stream object implementing __iter__() and __next__(). Each call to next(it) returns the next item until StopIteration is raised.
• Behind the scenes, every Python for loop simply calls iter() and repeatedly calls next() until StopIteration!

2. Generators with yield
Writing custom classes with __next__ takes boilerplate. A generator function uses yield instead of return: it pauses after each yielded value, remembers its state, and resumes on the next request — using almost zero RAM even for millions of items!`,
    codeUrl: `# Manual iteration using iter() and next()
nums = [10, 20, 30]
it = iter(nums)
print(next(it), next(it), next(it))

# Custom Iterator Class
class Countdown:
    def __init__(self, start):
        self.n = start
    def __iter__(self):
        return self
    def __next__(self):
        if self.n <= 0:
            raise StopIteration
        val = self.n
        self.n -= 1
        return val

for x in Countdown(3):
    print("Countdown:", x)

# Lazy Generator with yield
def evens(limit):
    for i in range(0, limit, 2):
        yield i

print("Generated evens:", list(evens(12)))`,
    assignmentUrl: `1. Build a custom iterator class Squares(n) that yields squares 1, 4, 9, ... up to n^2 inside a for loop.
2. Write a generator function fib_gen(count) using yield to produce the first count Fibonacci numbers.
3. Explain the difference between an Iterable and an Iterator in 5 clear bullet points.`
  },
  {
    id: "py44-c29",
    moduleId: "py44-mod-4",
    title: "Class 29: Python Modules",
    orderIndex: 29,
    monthNumber: 2,
    isDemo: false,
    durationMins: 90,
    description: "Paid Class • Splitting code into reusable .py modules, import variations, dir(), __name__ == '__main__', and built-in standard modules.",
    pdfUrl: `1. Modules & Packages
• A module is simply any .py file containing functions, classes, and variables you want to reuse.
• A package is a folder containing multiple related modules.

2. Import Styles
• import mytools (call mytools.square(4))
• import mytools as mt (alias shorthand)
• from mytools import square as sq (import specific item)

3. Essential Tools
• dir(module): Lists all functions and variables inside a module.
• if __name__ == "__main__":: Guards script test code so it runs ONLY when the file is executed directly, NOT when another script imports it!
• Standard Library Gems: math, random, datetime, os, sys, json.`,
    codeUrl: `# --- File 1: mytools.py ---
PI = 3.14159

def square(n):
    return n * n

if __name__ == "__main__":
    print("Running mytools.py directly for self-test!")

# --- File 2: main.py ---
# import mytools
# from mytools import square as sq
import random as rnd
import os

print("Random choice:", rnd.choice(["Python", "Django", "AI"]))
print("Current directory:", os.getcwd())
print("Files here:", os.listdir(".")[:5])`,
    assignmentUrl: `1. Create a module converter.py with 3 functions: km_to_miles(km), kg_to_pounds(kg), and c_to_f(c), plus an if __name__ == "__main__" test block. Import and use it from app.py.
2. Use the built-in os module (os.getcwd(), os.listdir()) to print the current folder path and count how many .py files exist there.
3. Explain in 3 lines what if __name__ == "__main__": prevents when a module is imported.`
  },
  {
    id: "py44-c30",
    moduleId: "py44-mod-4",
    title: "Class 30: Python Math",
    orderIndex: 30,
    monthNumber: 2,
    isDemo: false,
    durationMins: 90,
    description: "Paid Class • Built-in math helpers (divmod, sum, round), math module functions (sqrt, ceil, floor, gcd, pi), and statistics module.",
    pdfUrl: `1. Built-in Math Tools
min(), max(), abs(), pow(), round(), sum(), and divmod(a, b) (returns quotient and remainder as a tuple in one call!).

2. The math Module (import math)
• math.sqrt(x) & math.isqrt(x) (integer square root)
• math.ceil(4.1) -> 5 (rounds UP), math.floor(4.9) -> 4 (rounds DOWN)
• math.pi, math.e, math.factorial(n), math.gcd(a, b), math.log(), math.sin(), math.cos()

3. The statistics Module (import statistics)
• statistics.mean(data), statistics.median(data), statistics.mode(data) for quick data analytics.`,
    codeUrl: `import math
import statistics as st

print("sqrt(49):", math.sqrt(49))
print("ceil(4.1):", math.ceil(4.1), "| floor(4.9):", math.floor(4.9))
print("5! =", math.factorial(5), "| gcd(12, 18) =", math.gcd(12, 18))
print("divmod(17, 5):", divmod(17, 5))  # (3, 2)

# Circle area
radius = 7
area = math.pi * (radius ** 2)
print(f"Circle area = {area:.2f}")

# Statistics
scores = [70, 80, 80, 90, 95]
print("Mean:", st.mean(scores), "| Median:", st.median(scores), "| Mode:", st.mode(scores))`,
    assignmentUrl: `1. Write a quadratic equation solver (ax^2 + bx + c = 0) using math.sqrt (check if discriminant b^2 - 4ac >= 0).
2. Read coordinates (x1, y1) and (x2, y2) and calculate the Euclidean distance using math.sqrt.
3. Read 10 numbers from the user and compute their mean, median, and mode using the statistics module.`
  },
  {
    id: "py44-c31",
    moduleId: "py44-mod-4",
    title: "Class 31: Python Dates",
    orderIndex: 31,
    monthNumber: 2,
    isDemo: false,
    durationMins: 90,
    description: "Paid Class • Working with datetime, date, and timedelta, formatting dates with strftime(), and parsing strings with strptime().",
    pdfUrl: `1. The datetime Module
• datetime.now(): Current local date and time.
• date.today(): Current date only.
• Create custom date: datetime(2026, 12, 2).

2. Formatting & Parsing
• strftime(fmt): Format a datetime object INTO a readable string (e.g., "%A, %d %B %Y").
• strptime(text, fmt): Parse a text date string INTO a real datetime object.
• Common format codes: %Y (2026), %m (01-12), %d (01-31), %H (24h), %M (min), %S (sec), %A (Weekday), %B (Month name).

3. Date Math with timedelta
Add or subtract days/weeks easily: date.today() + timedelta(days=30) (used for fee due dates!).`,
    codeUrl: `from datetime import datetime, date, timedelta

now = datetime.now()
print("Now:", now)
print("Formatted:", now.strftime("%A, %d %B %Y (%H:%M)"))

# Parsing text date & calculating age
birth = datetime.strptime("15-08-2004", "%d-%m-%Y")
age_days = (now - birth).days
print("Age in days:", age_days, "| Approx years:", age_days // 365)

# Adding 30 days for next fee due date
due_date = date.today() + timedelta(days=30)
print("Next fee due date:", due_date.strftime("%d-%b-%Y"))`,
    assignmentUrl: `1. Ask the user for their birth date (DD-MM-YYYY) and calculate their age in years, approximate months, and total days lived.
2. Calculate and print how many days remain until the user's next birthday.
3. Ask for any date (DD-MM-YYYY) and print the exact day of the week (e.g., Wednesday) using strftime("%A").`
  },
  {
    id: "py44-c32",
    moduleId: "py44-mod-4",
    title: "Class 32: Python JSON",
    orderIndex: 32,
    monthNumber: 2,
    isDemo: false,
    durationMins: 90,
    description: "Paid Class • Working with JSON data exchange, json.loads/dumps for strings, json.load/dump for files, and Python-to-JSON mapping.",
    pdfUrl: `1. What is JSON?
JSON (JavaScript Object Notation) is the universal text format used by web APIs, mobile apps, and config files.
• Mapping: JSON object {} <-> Python dict | JSON array [] <-> Python list | true/false <-> True/False | null <-> None.

2. Four Essential json Functions
• json.loads(str): Parse JSON string -> Python dict/list (Notice 's' = string).
• json.dumps(obj, indent=4, sort_keys=True): Convert Python obj -> formatted JSON string.
• json.load(file): Read JSON directly from an open file.
• json.dump(obj, file, indent=4): Write Python obj directly into a .json file.`,
    codeUrl: `import json

# 1. String <-> Python Dict
raw_json = '{"name": "Ali", "age": 20, "skills": ["Python", "SQL"], "active": true}'
data = json.loads(raw_json)
print("Name:", data["name"], "| First Skill:", data["skills"][0])

# 2. Pretty-printing Python object as JSON
student = {
    "name": "Sara",
    "marks": [85, 90, 92],
    "passed": True,
    "remarks": None
}
print(json.dumps(student, indent=4))

# 3. File persistence (save & load)
with open("student.json", "w") as f:
    json.dump(student, f, indent=4)

with open("student.json", "r") as f:
    loaded = json.load(f)
    print("Loaded from disk:", loaded["name"], loaded["marks"])`,
    assignmentUrl: `1. Create a list of 3 student dictionaries (name, roll, marks) and save it to students.json with indent=4, then read and print it back.
2. Load students.json and print each student's name alongside their average marks.
3. Write a script that reads students.json, appends a 4th student entered by the user, and saves the updated list back to disk.`
  },
  {
    id: "py44-c33",
    moduleId: "py44-mod-4",
    title: "Class 33: Python Try...Except",
    orderIndex: 33,
    monthNumber: 2,
    isDemo: false,
    durationMins: 90,
    description: "Paid Class • Graceful error handling with try/except/else/finally, catching specific exceptions, and raising custom errors with raise.",
    pdfUrl: `1. Exception Handling Lifecycle
Runtime errors crash programs unless wrapped in try / except:
• try: Code that might fail (user input conversion, division, file reading, JSON parsing).
• except SomeError as e: Handles specific error types cleanly.
• else: Runs ONLY if NO exception happened in try.
• finally: ALWAYS runs (whether error or success — used to close files/connections).

2. Common Built-in Exceptions
ValueError, ZeroDivisionError, TypeError, KeyError, IndexError, FileNotFoundError.
• Never write a bare except: without specifying the error (or Exception as e), otherwise bugs become invisible!
• Use raise ValueError("message") to enforce business rules in your own functions.`,
    codeUrl: `# Example 1: Complete try / except / else / finally flow
try:
    num = int(input("Enter a divisor: "))
    result = 100 / num
except ValueError:
    print("Invalid input: please enter digits only.")
except ZeroDivisionError:
    print("Math error: cannot divide by zero.")
else:
    print("Success! 100 /", num, "=", result)
finally:
    print("Calculation block finished.")

# Example 2: Raising custom validation errors
def set_age(age):
    if age < 0 or age > 120:
        raise ValueError("Age must be between 0 and 120")
    return age

try:
    set_age(-5)
except ValueError as err:
    print("Validation caught:", err)`,
    assignmentUrl: `1. Build a Safe Calculator that loops continuously and NEVER crashes on non-numeric input (ValueError) or dividing by zero (ZeroDivisionError).
2. Try opening a missing text file and catch FileNotFoundError gracefully with a friendly message.
3. Write a helper function get_int(prompt) that keeps asking the user until they enter a valid integer.`
  },
  {
    id: "py44-c34",
    moduleId: "py44-mod-4",
    title: "Class 34: Python RegEx",
    orderIndex: 34,
    monthNumber: 2,
    isDemo: false,
    durationMins: 90,
    description: "Paid Class • Pattern matching and validation using the re module (findall, search, fullmatch, sub), metacharacters, and capture groups.",
    pdfUrl: `1. Regular Expressions (import re)
RegEx lets you search, validate, extract, and replace text patterns (like CNICs, Pakistani phone numbers, emails, dates).
• Always use raw strings r"..." so backslashes like \\d aren't treated as escape characters!

2. Core re Functions & Symbols
• findall(pat, text): Returns list of all matches.
• search(pat, text): Finds first match anywhere; use .group(n) to read capture groups ().
• fullmatch(pat, text): Validates that the ENTIRE string matches the pattern.
• sub(pat, repl, text): Search and replace matching patterns.
• Tokens: \\d (digit), \\w (word char), \\s (space), . (any char), ^ (start), $ (end), + (1+), * (0+), ? (optional), {n} (exact count).`,
    codeUrl: `import re

text = "Office: 0946-710566 | Mobile: 0346-9470741 or 0345-1234567"

# Extract Pakistani mobile numbers 03XX-XXXXXXX
phones = re.findall(r"03\d{2}-\d{7}", text)
print("Phones found:", phones)

# Mask digits for privacy
masked = re.sub(r"\d", "*", "CNIC: 15602-1234567-1")
print("Masked:", masked)

# Email validation with fullmatch
email = "bilal@maxtech.pk"
if re.fullmatch(r"[\w.+-]+@[\w-]+\.[\w.]+", email):
    print("Valid email:", email)

# Capture groups for date extraction
m = re.search(r"(\d{2})-(\d{2})-(\d{4})", "Admission Date: 02-12-2026")
if m:
    print("Day:", m.group(1), "| Month:", m.group(2), "| Year:", m.group(3))`,
    assignmentUrl: `1. Validate a Pakistani mobile number matching 03XX-XXXXXXX using re.fullmatch().
2. Extract all email addresses from a multi-line paragraph of text using re.findall().
3. Write a Password Strength Checker using RegEx requiring: at least 8 characters, 1 uppercase letter, and 1 digit.`
  },
  {
    id: "py44-c35",
    moduleId: "py44-mod-4",
    title: "Class 35: Python PIP",
    orderIndex: 35,
    monthNumber: 2,
    isDemo: false,
    durationMins: 90,
    description: "Paid Class • Managing third-party packages from PyPI using pip install, list, show, uninstall, and pinning versions in requirements.txt.",
    pdfUrl: `1. What is PIP?
PIP ("Pip Installs Packages") is Python's package manager that downloads open-source libraries from PyPI (pypi.org) — such as requests, pandas, numpy, flask, django, openpyxl.

2. Essential Terminal Commands
• pip --version : Check pip version.
• pip install requests : Install latest version.
• pip install requests==2.31.0 : Pin an exact version for production stability.
• pip install --upgrade requests : Upgrade to latest.
• pip list / pip show requests : View installed packages & metadata.
• pip uninstall requests : Remove a package.
• pip freeze > requirements.txt : Save all project dependencies so teammates can run pip install -r requirements.txt.`,
    codeUrl: `# --- Terminal Commands (run in PowerShell / CMD) ---
# pip --version
# pip install requests
# pip list
# pip freeze > requirements.txt

# --- Python Script using installed 'requests' library ---
import requests

try:
    response = requests.get("https://api.github.com", timeout=5)
    print("Status Code:", response.status_code)
    print("Content-Type:", response.headers.get("Content-Type"))
except Exception as e:
    print("Network check:", e)`,
    assignmentUrl: `1. Install both requests and colorama using pip, then write a small script displaying colored terminal text and an HTTP status code.
2. Export your installed dependencies into a requirements.txt file using pip freeze > requirements.txt.
3. Uninstall one test package using pip uninstall and observe the ModuleNotFoundError when importing it, then reinstall it.`
  },
  {
    id: "py44-c36",
    moduleId: "py44-mod-4",
    title: "Class 36: Python VirtualEnv",
    orderIndex: 36,
    monthNumber: 2,
    isDemo: false,
    durationMins: 90,
    description: "Paid Class • Creating isolated Python project environments with venv, activating/deactivating, and sharing dependencies cleanly.",
    pdfUrl: `1. Why Virtual Environments?
Imagine Project A needs Django 4.0 and Project B needs Django 5.1. Installing packages globally creates version conflicts! A virtual environment (venv) creates a private, isolated Python + pip folder inside each project.

2. VirtualEnv Workflow
• Create: python -m venv myenv
• Activate (Windows PowerShell/CMD): myenv\\Scripts\\activate
• Activate (Linux/Mac): source myenv/bin/activate
• Notice your prompt changes to (myenv) — meaning pip install now installs ONLY inside that folder!
• Deactivate: deactivate
• Golden Rule: NEVER copy or upload the myenv/ folder to GitHub/USB! Share requirements.txt instead and recreate with pip install -r requirements.txt.`,
    codeUrl: `# --- Step-by-Step Windows Terminal Workflow ---
# 1. Create project folder & virtual environment
# mkdir my_project
# cd my_project
# python -m venv venv

# 2. Activate environment (PowerShell / CMD)
# .\venv\Scripts\activate

# 3. Install project-only libraries & save requirements
# pip install requests
# pip freeze > requirements.txt

# 4. Deactivate when finished
# deactivate

# 5. Recreate cleanly on another PC:
# python -m venv venv
# .\venv\Scripts\activate
# pip install -r requirements.txt`,
    assignmentUrl: `1. Create a virtual environment env1, activate it, install two packages, and save requirements.txt.
2. Create a second clean virtual environment env2 in another folder and confirm with pip list that packages from env1 do NOT leak into env2.
3. Write step-by-step instructions showing how a teammate clones your code and restores your exact environment using requirements.txt.`
  },
  {
    id: "py44-c37",
    moduleId: "py44-mod-4",
    title: "Class 37: Revision and Mini Project 3",
    orderIndex: 37,
    monthNumber: 2,
    isDemo: false,
    durationMins: 90,
    description: "Paid Class • Phase 4 Revision + Mini Project 3: Persistent JSON Contact Book with file storage and menu controls.",
    pdfUrl: `1. Phase 4 Revision Checklist
• Functions (def, return, *args, **kwargs, lambda, None).
• Standard library tools: math, datetime/timedelta, json, re (RegEx).
• Error safety: try / except / else / finally.
• Environment hygiene: pip, requirements.txt, venv.

2. Mini Project 3: Persistent Contact Book
Combines functions (load, save), os.path.exists checks, JSON disk storage, dictionary CRUD, and formatted listing.`,
    codeUrl: `import json
import os

FILE = "contacts.json"

def load():
    if os.path.exists(FILE):
        with open(FILE, "r") as f:
            return json.load(f)
    return {}

def save(data):
    with open(FILE, "w") as f:
        json.dump(data, f, indent=4)

contacts = load()
while True:
    choice = input("\n1.Add  2.View  3.Delete  4.Exit: ").strip()
    if choice == "1":
        name = input("Name: ").strip()
        phone = input("Phone (03XX-XXXXXXX): ").strip()
        contacts[name] = phone
        save(contacts)
        print("Contact saved to JSON!")
    elif choice == "2":
        print(f"{'Name':<18}{'Phone'}")
        for n, p in contacts.items():
            print(f"{n:<18}{p}")
    elif choice == "3":
        name = input("Name to delete: ").strip()
        contacts.pop(name, None)
        save(contacts)
    elif choice == "4":
        break`,
    assignmentUrl: `1. Add a Search option and Pakistani phone-number RegEx validation (03XX-XXXXXXX) to the Contact Book.
2. Wrap all user input and JSON file read/write operations inside try/except blocks so corrupted files or bad inputs never crash the app.
3. Split the storage helpers into a separate storage.py module and import it from main.py.`
  },

  // ==================== PHASE 5: OOP (Month 2, Classes 38-44) ====================
  {
    id: "py44-c38",
    moduleId: "py44-mod-5",
    title: "Class 38: Python OOP and Classes/Objects",
    orderIndex: 38,
    monthNumber: 2,
    isDemo: false,
    durationMins: 90,
    description: "Paid Class • Introduction to Object-Oriented Programming (OOP), four pillars, classes as blueprints, and instantiating objects.",
    pdfUrl: `1. What is Object-Oriented Programming (OOP)?
OOP structures code around real-world "objects" that bundle data (attributes) and actions (methods) together, rather than scattered loose variables and functions.
• Class: The blueprint or template (e.g., an Admission Form template, named in PascalCase).
• Object (Instance): An actual item built from that blueprint (obj = ClassName()). Each object holds its own attribute values!

2. The Four Pillars of OOP (Preview)
• Encapsulation: Bundling & protecting internal data.
• Inheritance: Reusing attributes/methods from a parent class.
• Polymorphism: Same method name working differently across types.
• Abstraction: Exposing clean interfaces while hiding internal complexity.`,
    codeUrl: `class Car:
    wheels = 4       # shared attribute
    color = "white"

car1 = Car()
car2 = Car()
car2.color = "red"   # overrides only on car2

print("car1:", car1.color, car1.wheels)
print("car2:", car2.color, car2.wheels)
print("Type:", type(car1))

class Student:
    institute = "Max Tech"
    name = "Unknown"
    roll_no = 0

s1 = Student()
s1.name = "Bilal"
s1.roll_no = 101
print(s1.name, s1.roll_no, s1.institute)`,
    assignmentUrl: `1. Create two classes Student and Book with 3 default attributes each, then instantiate 2 distinct objects of each and customize their attributes.
2. List 5 real-world objects (e.g., BankAccount, Course, Printer) and write down 3 attributes and 3 actions/methods for each.
3. Explain the difference between a Class and an Object using a real-world analogy (like architectural blueprint vs constructed houses).`
  },
  {
    id: "py44-c39",
    moduleId: "py44-mod-5",
    title: "Class 39: The __init__ Method and self",
    orderIndex: 39,
    monthNumber: 2,
    isDemo: false,
    durationMins: 90,
    description: "Paid Class • Object constructors with __init__, understanding the self parameter, instance attributes, and __str__ representation.",
    pdfUrl: `1. The __init__ Constructor
__init__ runs automatically the instant you create a new object: Student("Ali", 101, 85).
• It initializes each object's own unique instance attributes cleanly instead of setting them manually after creation.

2. What is self?
• self represents the current object instance calling the method.
• Every instance method MUST accept self as its first parameter (Python passes the object automatically when you call s1.introduce()).
• Omitting self raises TypeError: method() takes 0 positional arguments but 1 was given!

3. __str__() for Clean Printing
Defining def __str__(self): controls what print(s1) displays instead of ugly memory addresses like <Student object at 0x...>`,
    codeUrl: `class Student:
    def __init__(self, name, roll_no, marks=0):
        self.name = name
        self.roll_no = roll_no
        self.marks = marks

    def introduce(self):
        print(f"I am {self.name}, Roll No: {self.roll_no}")

    def is_passed(self):
        return self.marks >= 60

    def __str__(self):
        return f"Student({self.name} | Roll: {self.roll_no} | Marks: {self.marks})"

s1 = Student("Ali", 101, 85)
s2 = Student("Sara", 102)  # marks defaults to 0
s1.introduce()
print(s1, "| Passed?", s1.is_passed())
print(s2)`,
    assignmentUrl: `1. Create a Rectangle class accepting length and width in __init__, with methods area(), perimeter(), and __str__().
2. Create an Employee class (name, salary) with a method raise_salary(percent) that updates the salary and prints the new amount.
3. Deliberately omit self from a method in a small test script, run it, and write down the exact TypeError Python produces.`
  },
  {
    id: "py44-c40",
    moduleId: "py44-mod-5",
    title: "Class 40: Class Properties and Class Methods",
    orderIndex: 40,
    monthNumber: 2,
    isDemo: false,
    durationMins: 90,
    description: "Paid Class • Class vs instance attributes, dynamic attribute helpers (hasattr/getattr), @classmethod factories, and @staticmethod utilities.",
    pdfUrl: `1. Class Attributes vs Instance Attributes
• Instance attributes (self.balance) belong uniquely to one object.
• Class attributes (bank = "Swat Bank", count = 0) live on the class itself and are shared across ALL objects!

2. Three Types of Methods
• Instance Method (def deposit(self, amt)): Reads/modifies specific object state via self.
• Class Method (@classmethod def from_string(cls, text)): Receives the class cls instead of an instance; commonly used as alternative constructors!
• Static Method (@staticmethod def is_valid(amt)): Plain utility function placed inside the class namespace (takes neither self nor cls).

3. Dynamic Attribute Tools
hasattr(obj, "attr"), getattr(obj, "attr", default), setattr(obj, "attr", val), del obj.attr.`,
    codeUrl: `class Account:
    bank = "Swat Bank"   # class attribute
    count = 0

    def __init__(self, owner, balance=0):
        self.owner = owner
        self.balance = balance
        Account.count += 1

    def deposit(self, amount):
        if Account.is_valid(amount):
            self.balance += amount

    @classmethod
    def from_string(cls, text):
        owner, balance = text.split(",")
        return cls(owner.strip(), int(balance))

    @staticmethod
    def is_valid(amount):
        return amount > 0

a = Account("Ali", 500)
b = Account.from_string("Sara, 1000")
a.deposit(250)
print("Total Accounts:", Account.count, "| Bank:", a.bank)
print(a.owner, a.balance, "|", b.owner, b.balance)
print("Is -5 valid?", Account.is_valid(-5))`,
    assignmentUrl: `1. Add a class attribute total_students counter inside Student.__init__ that tracks how many Student objects have been created.
2. Add a withdraw(amount) method to Account that rejects negative amounts or amounts greater than self.balance.
3. Create a Temperature class with a @staticmethod c_to_f(c) and a @classmethod freezing() returning Temperature(0).`
  },
  {
    id: "py44-c41",
    moduleId: "py44-mod-5",
    title: "Class 41: Python Magic (Dunder) Methods",
    orderIndex: 41,
    monthNumber: 2,
    isDemo: false,
    durationMins: 90,
    description: "Paid Class • Special double-underscore methods (__str__, __repr__, __add__, __eq__, __len__, __getitem__, __call__) for operator overloading.",
    pdfUrl: `1. What are Dunder (Magic) Methods?
"Dunder" stands for Double Underscore (e.g., __init__, __str__). Implementing dunder methods allows your custom objects to work naturally with Python's built-in syntax like +, -, ==, <, len(), in, and [index]!

2. Common Dunder Methods
• __str__(self): Friendly string for end users (print(obj)).
• __repr__(self): Unambiguous developer string for debugging.
• __add__(self, other) / __sub__: Enables v1 + v2 and v1 - v2.
• __eq__(self, other) / __lt__: Enables v1 == v2 and sorting with <.
• __len__(self) & __getitem__(self, i): Enables len(obj) and indexing obj[0].
• __call__(self, ...): Lets an object instance be invoked like a function obj().`,
    codeUrl: `class Vector:
    def __init__(self, x, y):
        self.x, self.y = x, y

    def __add__(self, other):
        return Vector(self.x + other.x, self.y + other.y)

    def __eq__(self, other):
        return self.x == other.x and self.y == other.y

    def __str__(self):
        return f"({self.x}, {self.y})"

    def __repr__(self):
        return f"Vector({self.x}, {self.y})"

v = Vector(1, 2) + Vector(3, 4)
print("Sum:", v, "| Equal to (4, 6)?", v == Vector(4, 6), "| Repr:", repr(v))

class Playlist:
    def __init__(self, songs):
        self.songs = songs
    def __len__(self):
        return len(self.songs)
    def __getitem__(self, i):
        return self.songs[i]

p = Playlist(["Track 1", "Track 2", "Track 3"])
print("Playlist size:", len(p), "| Second song:", p[1])`,
    assignmentUrl: `1. Create a Money(amount, currency="PKR") class supporting +, -, ==, and < comparisons between Money objects.
2. Create a Fraction(num, den) class that prints cleanly as 3/4 via __str__ and supports adding two fractions (+).
3. Build a Multiplier class whose objects can be called like a function using __call__ (e.g., double = Multiplier(2); print(double(15)) -> 30).`
  },
  {
    id: "py44-c42",
    moduleId: "py44-mod-5",
    title: "Class 42: Python Inheritance",
    orderIndex: 42,
    monthNumber: 2,
    isDemo: false,
    durationMins: 90,
    description: "Paid Class • Parent-child class inheritance, super().__init__(), method overriding, isinstance()/issubclass(), and MRO.",
    pdfUrl: `1. Code Reuse with Inheritance
A child class inherits all attributes and methods from a parent class: class Child(Parent):
• super().method(...) calls the parent's version — especially super().__init__(...) so parent attributes are set up properly.
• Method Overriding: Redefining a parent method in the child to customize behavior.

2. Inheritance Types & Verification
• Single (A -> B), Multilevel (A -> B -> C), Hierarchical (A -> B and A -> C), Multiple (class C(A, B):).
• MRO (Method Resolution Order): Child.__mro__ shows the exact order Python searches parent classes.
• isinstance(obj, Parent) and issubclass(Child, Parent) check inheritance relationships.`,
    codeUrl: `class Person:
    def __init__(self, name, age):
        self.name = name
        self.age = age

    def info(self):
        return f"{self.name}, Age {self.age}"

class Teacher(Person):
    def __init__(self, name, age, subject):
        super().__init__(name, age)
        self.subject = subject

    def info(self):
        return super().info() + f" | Teaches: {self.subject}"

class Student(Person):
    pass

t = Teacher("Engr. Tariq", 35, "Python 3")
s = Student("Ayesha", 19)
print(t.info())
print(s.info())
print("Teacher is Person?", isinstance(t, Person), "| Student subclass of Person?", issubclass(Student, Person))`,
    assignmentUrl: `1. Create a base class Vehicle(brand, year), then Car(doors) and Bike(cc) subclasses using super().__init__().
2. Build a 3-level multilevel inheritance chain: Animal -> Mammal -> Dog, adding one method at each level.
3. Create a class SmartWatch inheriting from two parent classes Clock and FitnessTracker, and print SmartWatch.__mro__.`
  },
  {
    id: "py44-c43",
    moduleId: "py44-mod-5",
    title: "Class 43: Polymorphism and Encapsulation",
    orderIndex: 43,
    monthNumber: 2,
    isDemo: false,
    durationMins: 90,
    description: "Paid Class • Polymorphism (same interface across classes), abstract base patterns, private attributes (__balance), and @property getters/setters.",
    pdfUrl: `1. Polymorphism ("Many Forms")
Different classes share the same method name (e.g., shape.area() or animal.speak()) while implementing their own specific formula/behavior.
• Abstract base pattern: Define def area(self): raise NotImplementedError in the parent so subclasses are forced to implement it.

2. Encapsulation & Data Protection
Encapsulation hides internal state and guards mutations through controlled methods:
• public (balance): Accessible everywhere.
• _protected (_balance): Naming convention warning "internal use only".
• __private (__balance): Python name-mangles to _ClassName__balance to prevent accidental outside modification.
• @property & @balance.setter: Let users read/write obj.balance cleanly while running validation rules automatically behind the scenes!`,
    codeUrl: `class Shape:
    def area(self):
        raise NotImplementedError("Subclasses must implement area()")

class Circle(Shape):
    def __init__(self, r):
        self.r = r
    def area(self):
        return 3.14159 * (self.r ** 2)

class Square(Shape):
    def __init__(self, s):
        self.s = s
    def area(self):
        return self.s ** 2

# Polymorphism in action: same method .area() on different types
for shape in [Circle(3), Square(4)]:
    print(f"{type(shape).__name__} area = {shape.area():.2f}")

# Encapsulation with private attribute + @property validation
class BankAccount:
    def __init__(self, balance):
        self.__balance = balance

    @property
    def balance(self):
        return self.__balance

    @balance.setter
    def balance(self, value):
        if value < 0:
            raise ValueError("Balance cannot be negative!")
        self.__balance = value

acc = BankAccount(1000)
acc.balance = 1500
print("Protected Balance:", acc.balance)`,
    assignmentUrl: `1. Create an Animal base class with speak(), override it in Dog, Cat, and Cow, and call speak() on a mixed list of animals in a loop.
2. Add a __pin private attribute to BankAccount and write a verify_pin(pin) method without exposing __pin directly.
3. Create a Person class using @property and @age.setter to validate that age is strictly between 0 and 120.`
  },
  {
    id: "py44-c44",
    moduleId: "py44-mod-5",
    title: "Class 44: Inner Classes and Final Project",
    orderIndex: 44,
    monthNumber: 2,
    isDemo: false,
    durationMins: 90,
    description: "Paid Class • Nested inner classes, full OOP recap, and Final Capstone Project: Library Management System (OOP + JSON + RegEx + Exceptions + Venv).",
    pdfUrl: `1. Inner (Nested) Classes
An inner class is defined inside another class when the helper component only makes logical sense inside its parent container (e.g., Laptop.CPU or Order.LineItem).
• Instantiate from inside __init__ via self.cpu = self.CPU(...) or from outside via Laptop.CPU(...).

2. Final Capstone Project: Library Management System
Combine everything learned across all 44 classes into one real-world application:
• Classes: Book, Member (base), StudentMember & TeacherMember (inheritance), Library.
• Features: Add books, register members, issue/return books with due dates via datetime + timedelta, search books using RegEx.
• Persistence & Safety: Save/load library catalog in JSON, validate all input with try/except, organize into separate modules inside a dedicated venv with requirements.txt!

3. Grading Breakdown & Study Tips
• Assignments: 30% | Mini Projects (1–3): 20% | Weekly Tests: 20% | Final Project: 30%.`,
    codeUrl: `# Example 1: Inner (Nested) Class
class Laptop:
    def __init__(self, brand):
        self.brand = brand
        self.cpu = self.CPU("Intel i7", 8)

    class CPU:
        def __init__(self, make, cores):
            self.make = make
            self.cores = cores
        def show(self):
            return f"{self.make} ({self.cores} cores)"

laptop = Laptop("Dell XPS")
print(laptop.brand, "->", laptop.cpu.show())

# Example 2: Starter Skeleton for Library Management Final Project
from datetime import date, timedelta

class Book:
    def __init__(self, isbn, title, author):
        self.isbn = isbn
        self.title = title
        self.author = author
        self.is_issued = False
        self.due_date = None

    def issue(self, days=14):
        if self.is_issued:
            raise ValueError(f"'{self.title}' is already issued!")
        self.is_issued = True
        self.due_date = (date.today() + timedelta(days=days)).isoformat()

b = Book("978-01", "Learning Python", "Mark Lutz")
b.issue()
print(f"Issued '{b.title}' | Due Date: {b.due_date}")`,
    assignmentUrl: `1. Complete the Library Management System (Book, Member, StudentMember, TeacherMember, Library) with JSON file persistence, datetime due dates, RegEx search, and try/except input protection in its own venv + requirements.txt.
2. Write a 1-page project report drawing your class diagram and listing implemented features.
3. Prepare and present a 5-minute live demo of your Final Project.`
  }
];

module.exports = {
  pythonModules,
  pythonLessons
};
