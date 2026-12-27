// Original CareerHub coding challenges and fixed fixtures.
export const systemsExtra = [
  {
    "id": 4700,
    "title": "Longest live bit stripe",
    "topic": "Bit Manipulation",
    "level": "Easy",
    "task": "Print the longest consecutive run of 1 bits in a nonnegative device status value.",
    "format": "Read N followed by exactly N whitespace-separated integers. N is 1. The value is between 0 and 1023. The answer for zero is 0.",
    "hint": "Scan one bit at a time and reset a run at each zero.",
    "cases": [
      [
        "1\n0",
        "0"
      ],
      [
        "1\n31",
        "5"
      ],
      [
        "1\n109",
        "2"
      ],
      [
        "1\n512",
        "1"
      ],
      [
        "1\n1007",
        "5"
      ]
    ]
  },
  {
    "id": 4701,
    "title": "Count signed-off device flags",
    "topic": "Bit Manipulation",
    "level": "Easy",
    "task": "Count devices that carry every required flag, including those with additional flags.",
    "format": "Read N followed by exactly N whitespace-separated integers. N is 2–100. The first integer is the required mask, and the rest are device masks. All masks are in 0–1023.",
    "hint": "AND each device mask with the required mask; compare with the requirement.",
    "cases": [
      [
        "5\n3 3 7 2 0",
        "2"
      ],
      [
        "4\n0 0 1 7",
        "3"
      ],
      [
        "3\n8 7 4",
        "0"
      ],
      [
        "5\n5 5 5 7 13",
        "4"
      ],
      [
        "3\n1023 511 1023",
        "1"
      ]
    ]
  },
  {
    "id": 4702,
    "title": "Earliest complete flag broadcast",
    "topic": "Bit Manipulation",
    "level": "Medium",
    "task": "Devices send masks in order. Print the one-based index of the first message by which all required flags have appeared at least once, or -1 if incomplete.",
    "format": "Read N followed by exactly N whitespace-separated integers. N is 2–100. The first integer is the required mask (1–1023). The rest are incoming masks in 0–1023.",
    "hint": "Accumulate the union of flags before checking whether all required bits are present.",
    "cases": [
      [
        "4\n7 1 2 4",
        "3"
      ],
      [
        "3\n8 7 4",
        "-1"
      ],
      [
        "3\n3 7 0",
        "1"
      ],
      [
        "5\n5 4 8 1 0",
        "3"
      ],
      [
        "3\n512 0 512",
        "2"
      ]
    ]
  },
  {
    "id": 4703,
    "title": "Pairwise indicator differences",
    "topic": "Bit Manipulation",
    "level": "Medium",
    "task": "For each unordered pair of status masks, count positions where their low ten bits differ. Print the sum across pairs.",
    "format": "Read N followed by exactly N whitespace-separated integers. N is 1–100; each of the N masks is in 0–1023. Repeated mask values are distinct elements.",
    "hint": "At each position, multiply how many masks have 0 by how many have 1.",
    "cases": [
      [
        "3\n0 1 3",
        "4"
      ],
      [
        "2\n1023 0",
        "10"
      ],
      [
        "2\n7 7",
        "0"
      ],
      [
        "1\n2",
        "0"
      ],
      [
        "4\n1 2 4 8",
        "12"
      ]
    ]
  },
  {
    "id": 4704,
    "title": "Overlap of two poster areas",
    "topic": "Geometry",
    "level": "Easy",
    "task": "Print the area shared by two axis-aligned rectangles. Contact only at an edge or point contributes zero.",
    "format": "Read N followed by exactly N whitespace-separated integers. N is 8. Each rectangle is encoded as left bottom right top, with valid ordered corners and coordinates in −1000…1000.",
    "hint": "Intersect the horizontal and vertical ranges separately.",
    "cases": [
      [
        "8\n0 0 4 4 2 2 5 5",
        "4"
      ],
      [
        "8\n0 0 1 1 1 0 2 2",
        "0"
      ],
      [
        "8\n-6 -6 2 2 -3 -3 0 0",
        "9"
      ],
      [
        "8\n0 0 1 1 3 4 6 9",
        "0"
      ],
      [
        "8\n0 0 2 4 0 0 2 4",
        "8"
      ]
    ]
  },
  {
    "id": 4705,
    "title": "Farthest city-block pair",
    "topic": "Geometry",
    "level": "Medium",
    "task": "Print the largest Manhattan distance |x1−x2| + |y1−y2| between any two listed points. A single point yields 0.",
    "format": "Read N followed by exactly N whitespace-separated integers. N is even and 2–200. Read consecutive x y pairs, coordinates in −1000…1000.",
    "hint": "Compare the span of x+y with the span of x−y.",
    "cases": [
      [
        "4\n0 0 3 4",
        "7"
      ],
      [
        "4\n0 0 0 0",
        "0"
      ],
      [
        "2\n4 -3",
        "0"
      ],
      [
        "6\n-5 1 2 2 1 -4",
        "11"
      ],
      [
        "6\n0 0 2 1 -2 2",
        "5"
      ]
    ]
  },
  {
    "id": 4706,
    "title": "Points on a sight line",
    "topic": "Geometry",
    "level": "Easy",
    "task": "Use the first two points to define an infinite line. Count how many remaining points lie exactly on it.",
    "format": "Read N followed by exactly N whitespace-separated integers. N is even, 4–200. Coordinates are consecutive x y pairs in −1000…1000. The first two points are distinct. Duplicate later points count separately.",
    "hint": "Compare integer cross-products; do not divide slopes.",
    "cases": [
      [
        "8\n0 0 1 1 2 2 3 4",
        "1"
      ],
      [
        "10\n0 -1 0 2 0 5 1 5 0 0",
        "2"
      ],
      [
        "8\n0 0 2 0 1 0 -1 0",
        "2"
      ],
      [
        "4\n0 0 1 0",
        "0"
      ],
      [
        "10\n1 1 2 3 -1 -3 2 2 1 1",
        "2"
      ]
    ]
  },
  {
    "id": 4707,
    "title": "Visible lattice junctions in four corners",
    "topic": "Geometry",
    "level": "Medium",
    "task": "Count pairs of listed points that form opposite corners of an axis-aligned unit square. Count each pair once; the other two corners need not be listed.",
    "format": "Read N followed by exactly N whitespace-separated integers. N is even, 2–200. Read N/2 distinct integer points x y with coordinates in −1000…1000. A qualifying pair has absolute x and y differences both equal to 1.",
    "hint": "Use a set of points. For each point, check only diagonal points one row above.",
    "cases": [
      [
        "8\n0 0 1 1 1 -1 2 0",
        "4"
      ],
      [
        "6\n0 0 1 0 0 1",
        "1"
      ],
      [
        "2\n3 3",
        "0"
      ],
      [
        "8\n-2 -2 -1 -1 0 0 4 4",
        "2"
      ],
      [
        "8\n0 0 0 1 1 1 1 0",
        "2"
      ]
    ]
  },
  {
    "id": 4708,
    "title": "Stockout counter",
    "topic": "Simulation",
    "level": "Easy",
    "task": "Positive events deliver units and negative events request units. Serve as much as you have, count the missing units, and never take stock below zero. Print the total missed demand.",
    "format": "Read N followed by exactly N whitespace-separated integers. N is 1–100, events in −1000…1000. Initial stock is zero.",
    "hint": "Track available stock and accumulate only demands that could not be met.",
    "cases": [
      [
        "3\n5 -3 -4",
        "2"
      ],
      [
        "3\n-1 -2 3",
        "3"
      ],
      [
        "1\n0",
        "0"
      ],
      [
        "5\n4 -2 2 -4 -1",
        "1"
      ],
      [
        "5\n3 -3 -2 2 -2",
        "2"
      ]
    ]
  },
  {
    "id": 4709,
    "title": "Largest overlap in three booking streams",
    "topic": "Simulation",
    "level": "Medium",
    "task": "Three services report one load number per slot. Count the slots in which exactly two services were over their common threshold.",
    "format": "Read N followed by exactly N whitespace-separated integers. N is 4–100, N−1 is divisible by 3. First value is the threshold in 0–100; remaining values are slot-major triples of loads in 0–100. A load equal to the threshold is not over.",
    "hint": "For each slot, count threshold crossings independently.",
    "cases": [
      [
        "7\n5 6 7 0 6 7 8",
        "1"
      ],
      [
        "4\n0 0 1 2",
        "1"
      ],
      [
        "4\n2 2 2 2",
        "0"
      ],
      [
        "10\n5 5 6 7 6 6 0 4 5 5",
        "2"
      ],
      [
        "4\n100 100 100 100",
        "0"
      ]
    ]
  },
  {
    "id": 4710,
    "title": "Run-length upload savings",
    "topic": "Simulation",
    "level": "Easy",
    "task": "An upload encodes each maximal run of the same event type as two integers, value and count. Print original length minus encoded length. A negative result means the encoding is larger.",
    "format": "Read N followed by exactly N whitespace-separated integers. N is 1–100. Event types can be any integers from −1000…1000.",
    "hint": "A run begins at index 0 and whenever the current event differs from the prior one.",
    "cases": [
      [
        "6\n1 1 1 2 2 3",
        "0"
      ],
      [
        "5\n5 5 5 5 5",
        "3"
      ],
      [
        "3\n1 2 3",
        "-3"
      ],
      [
        "1\n0",
        "-1"
      ],
      [
        "5\n-1 -1 -2 -2 3",
        "-1"
      ]
    ]
  },
  {
    "id": 4711,
    "title": "Alternating checkout counters",
    "topic": "Simulation",
    "level": "Medium",
    "task": "Two counters start empty. Send each arriving job to the counter with the smaller total assigned time so far, breaking ties in favor of counter A. Print the final absolute load gap.",
    "format": "Read N followed by exactly N whitespace-separated integers. N is 1–100 and each duration is 1–1000. Jobs arrive in the input order; the loads do not drain between arrivals.",
    "hint": "Add each duration to the smaller of the two current totals.",
    "cases": [
      [
        "4\n9 5 4 8",
        "8"
      ],
      [
        "4\n1 1 1 1",
        "0"
      ],
      [
        "1\n4",
        "4"
      ],
      [
        "5\n7 2 8 3 1",
        "1"
      ],
      [
        "4\n2 3 8 1",
        "6"
      ]
    ]
  },
  {
    "id": 4712,
    "title": "Nearest integer to the average",
    "topic": "Math",
    "level": "Easy",
    "task": "Print the nearest integer to the arithmetic mean, breaking an exact halfway tie toward the smaller integer.",
    "format": "Read N followed by exactly N whitespace-separated integers. N is 1–100; inputs range from −1000 to 1000.",
    "hint": "Use floor(sum/N), then compare twice the remainder with N.",
    "cases": [
      [
        "2\n0 1",
        "0"
      ],
      [
        "2\n-2 -1",
        "-2"
      ],
      [
        "3\n0 1 1",
        "1"
      ],
      [
        "3\n-5 -4 -4",
        "-4"
      ],
      [
        "1\n4",
        "4"
      ]
    ]
  },
  {
    "id": 4713,
    "title": "Count coordinated maintenance hours",
    "topic": "Math",
    "level": "Easy",
    "task": "Two jobs run every A and B hours. Count positive integer hours no later than T at which both run.",
    "format": "Read N followed by exactly N whitespace-separated integers. N is 3. Read T A B. T is 0–10000 and A and B are 1–100.",
    "hint": "A qualifying hour is a multiple of both intervals.",
    "cases": [
      [
        "3\n20 3 4",
        "1"
      ],
      [
        "3\n24 3 4",
        "2"
      ],
      [
        "3\n0 1 1",
        "0"
      ],
      [
        "3\n12 6 6",
        "2"
      ],
      [
        "3\n5 4 5",
        "0"
      ]
    ]
  },
  {
    "id": 4714,
    "title": "Pair parcels with exactly one odd weight",
    "topic": "Math",
    "level": "Easy",
    "task": "Count unordered pairs of parcels whose combined weight is odd. Equal weights at different positions are separate parcels.",
    "format": "Read N followed by exactly N whitespace-separated integers. N is 1–100; each weight is 0–1000.",
    "hint": "Each valid pair is one odd and one even value.",
    "cases": [
      [
        "4\n1 2 3 4",
        "4"
      ],
      [
        "2\n2 4",
        "0"
      ],
      [
        "1\n1",
        "0"
      ],
      [
        "3\n0 0 1",
        "2"
      ],
      [
        "4\n1 1 1 2",
        "3"
      ]
    ]
  },
  {
    "id": 4715,
    "title": "Evenly split the reading list",
    "topic": "Math",
    "level": "Medium",
    "task": "Find the smallest nonnegative number of extra identical pages to add so that every student could receive the same total number of pages. Print only the number of added pages.",
    "format": "Read N followed by exactly N whitespace-separated integers. N is 2–100. First integer is a student count 1–1000, followed by N−1 book page counts in 0–1000. Pages may be separated across books.",
    "hint": "A total divides evenly when its remainder modulo student count is zero.",
    "cases": [
      [
        "3\n3 4 4",
        "1"
      ],
      [
        "3\n4 2 2",
        "0"
      ],
      [
        "2\n5 12",
        "3"
      ],
      [
        "3\n1 12 3",
        "0"
      ],
      [
        "2\n1000 0",
        "0"
      ]
    ]
  }
]
