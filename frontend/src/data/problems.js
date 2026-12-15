export const DSA_CATEGORIES = [
  "Arrays & Hashing",
  "Strings",
  "Two Pointers & Sliding Window",
  "Binary Search",
  "Linked Lists",
  "Stacks & Queues",
  "Recursion & Backtracking",
  "Trees & BST",
  "Heaps & Greedy",
  "Graphs",
  "Dynamic Programming",
  "Tries & Bit Manipulation",
];

export const PROBLEM_TOPICS = DSA_CATEGORIES;

export const COMPANIES = [
  "Google",
  "Amazon",
  "Meta",
  "Microsoft",
  "Apple",
  "Bloomberg",
];

export const PROBLEMS = {
  "two-sum": {
    id: "two-sum",
    title: "Two Sum",
    difficulty: "Easy",
    category: "Array • Hash Table",
    topics: ["Arrays", "Hash Tables"],
    companies: ["Google", "Amazon", "Meta", "Apple"],
    relatedIds: ["contains-duplicate", "container-with-most-water"],
    hints: [
      "A brute-force nested loop checks every pair in O(n²) time.",
      "Store each number's index in a hash map as you iterate, and check if (target - nums[i]) already exists.",
    ],
    description: {
      text: "Given an array of integers nums and an integer target, return indices of the two numbers in the array such that they add up to target.",
      notes: [
        "You may assume that each input would have exactly one solution, and you may not use the same element twice.",
        "You can return the answer in any order.",
      ],
    },
    examples: [
      {
        input: "nums = [2,7,11,15], target = 9",
        output: "[0,1]",
        explanation: "Because nums[0] + nums[1] == 9, we return [0, 1].",
      },
      {
        input: "nums = [3,2,4], target = 6",
        output: "[1,2]",
      },
      {
        input: "nums = [3,3], target = 6",
        output: "[0,1]",
      },
    ],
    constraints: [
      "2 ≤ nums.length ≤ 10⁴",
      "-10⁹ ≤ nums[i] ≤ 10⁹",
      "-10⁹ ≤ target ≤ 10⁹",
      "Only one valid answer exists",
    ],
    starterCode: {
      javascript: `function twoSum(nums, target) {
  // Write your solution here
  
}

/*
Sample test cases (for understanding output)
Write logic only inside the function.
Do not remove these Test Cases.
*/
// Test cases (commented out)
// console.log(twoSum([2, 7, 11, 15], 9)); // Expected: [0, 1]
// console.log(twoSum([3, 2, 4], 6)); // Expected: [1, 2]
// console.log(twoSum([3, 3], 6)); // Expected: [0, 1]`,
      python: `def twoSum(nums, target):
    # Write your solution here
    pass


"""
Sample test cases (for understanding output)
Write logic only inside the function.
Do not remove these Test Cases.
"""
# Test cases (commented out)
# print(twoSum([2, 7, 11, 15], 9))  # Expected: [0, 1]
# print(twoSum([3, 2, 4], 6))  # Expected: [1, 2]
# print(twoSum([3, 3], 6))  # Expected: [0, 1]`,
      java: `import java.util.*;

class Main {
    public static int[] twoSum(int[] nums, int target) {
        // Write your solution here
        
        return new int[0];
    }
    
    public static void main(String[] args) {
        /*
        Sample test cases (for understanding output)
        Write logic only inside the function.
        Do not remove these Test Cases.
        */
        // System.out.println(Arrays.toString(twoSum(new int[]{2, 7, 11, 15}, 9))); // Expected: [0, 1]
        // System.out.println(Arrays.toString(twoSum(new int[]{3, 2, 4}, 6))); // Expected: [1, 2]
        // System.out.println(Arrays.toString(twoSum(new int[]{3, 3}, 6))); // Expected: [0, 1]
    }
}`,
    },
    expectedOutput: {
      javascript: "[0,1]\n[1,2]\n[0,1]",
      python: "[0, 1]\n[1, 2]\n[0, 1]",
      java: "[0, 1]\n[1, 2]\n[0, 1]",
    },
  },

  "reverse-string": {
    id: "reverse-string",
    title: "Reverse String",
    difficulty: "Easy",
    category: "String • Two Pointers",
    topics: ["Strings", "Two Pointers"],
    companies: ["Microsoft", "Apple", "Amazon"],
    relatedIds: ["valid-palindrome"],
    hints: [
      "Place one pointer at the start (left = 0) and one at the end (right = s.length - 1).",
      "Swap characters at left and right while advancing both inward until left >= right.",
    ],
    description: {
      text: "Write a function that reverses a string. The input string is given as an array of characters s.",
      notes: ["You must do this by modifying the input array in-place with O(1) extra memory."],
    },
    examples: [
      {
        input: 's = ["h","e","l","l","o"]',
        output: '["o","l","l","e","h"]',
      },
      {
        input: 's = ["H","a","n","n","a","h"]',
        output: '["h","a","n","n","a","H"]',
      },
    ],
    constraints: ["1 ≤ s.length ≤ 10⁵", "s[i] is a printable ascii character"],
    starterCode: {
      javascript: `function reverseString(s) {
  // Write your solution here
}

/*
Sample test cases (for understanding output)
Write logic only inside the function.
Do not remove these Test Cases.
*/
// Test cases (commented out)
// let test1 = ["h","e","l","l","o"];
// reverseString(test1);
// console.log(test1.join(","));

// let test2 = ["H","a","n","n","a","h"];
// reverseString(test2);
// console.log(test2.join(","));`,
      python: `def reverseString(s):
    # Write your solution here
    pass


"""
Sample test cases (for understanding output)
Write logic only inside the function.
Do not remove these Test Cases.
"""
# Test cases (commented out)
# test1 = ["h","e","l","l","o"]
# reverseString(test1)
# print(test1)  # Expected: ["o","l","l","e","h"]
#
# test2 = ["H","a","n","n","a","h"]
# reverseString(test2)
# print(test2)  # Expected: ["h","a","n","n","a","H"]`,
      java: `import java.util.*;

class Main {
    public static void reverseString(char[] s) {
        // Write your solution here
        
    }
    
    public static void main(String[] args) {
        /*
        Sample test cases (for understanding output)
        Write logic only inside the function.
        Do not remove these Test Cases.
        */
        char[] test1 = {'h','e','l','l','o'};
        reverseString(test1);
        // System.out.println(Arrays.toString(test1)); // Expected: [o, l, l, e, h]
        
        char[] test2 = {'H','a','n','n','a','h'};
        reverseString(test2);
        // System.out.println(Arrays.toString(test2)); // Expected: [h, a, n, n, a, H]
    }
}`,
    },
    expectedOutput: {
      javascript: "o,l,l,e,h\nh,a,n,n,a,H",
      python: "['o', 'l', 'l', 'e', 'h']\n['h', 'a', 'n', 'n', 'a', 'H']",
      java: "[o, l, l, e, h]\n[h, a, n, n, a, H]",
    },
  },

  "valid-palindrome": {
    id: "valid-palindrome",
    title: "Valid Palindrome",
    difficulty: "Easy",
    category: "String • Two Pointers",
    topics: ["Strings", "Two Pointers"],
    companies: ["Meta", "Microsoft", "Bloomberg"],
    relatedIds: ["reverse-string", "container-with-most-water"],
    hints: [
      "Skip non-alphanumeric characters on both ends rather than allocating a filtered string if you want O(1) space.",
      "Compare lowercase characters at left and right pointers until they meet.",
    ],
    description: {
      text: "A phrase is a palindrome if, after converting all uppercase letters into lowercase letters and removing all non-alphanumeric characters, it reads the same forward and backward. Alphanumeric characters include letters and numbers.",
      notes: ["Given a string s, return true if it is a palindrome, or false otherwise."],
    },
    examples: [
      {
        input: 's = "A man, a plan, a canal: Panama"',
        output: "true",
        explanation: '"amanaplanacanalpanama" is a palindrome.',
      },
      {
        input: 's = "race a car"',
        output: "false",
        explanation: '"raceacar" is not a palindrome.',
      },
      {
        input: 's = " "',
        output: "true",
        explanation:
          's is an empty string "" after removing non-alphanumeric characters. Since an empty string reads the same forward and backward, it is a palindrome.',
      },
    ],
    constraints: ["1 ≤ s.length ≤ 2 * 10⁵", "s consists only of printable ASCII characters"],
    starterCode: {
      javascript: `function isPalindrome(s) {
  // Write your solution here
  
}

/*
Sample test cases (for understanding output)
Write logic only inside the function.
Do not remove these Test Cases.
*/
// Test cases (commented out)
// console.log(isPalindrome("A man, a plan, a canal: Panama")); // Expected: true
// console.log(isPalindrome("race a car")); // Expected: false
// console.log(isPalindrome(" ")); // Expected: true`,
      python: `def isPalindrome(s):
    # Write your solution here
    pass


"""
Sample test cases (for understanding output)
Write logic only inside the function.
Do not remove these Test Cases.
"""
# Test cases (commented out)
# print(isPalindrome("A man, a plan, a canal: Panama"))  # Expected: True
# print(isPalindrome("race a car"))  # Expected: False
# print(isPalindrome(" "))  # Expected: True`,
      java: `class Main {
    public static boolean isPalindrome(String s) {
        // Write your solution here
        
        return false;
    }
    
    public static void main(String[] args) {
        /*
        Sample test cases (for understanding output)
        Write logic only inside the function.
        Do not remove these Test Cases.
        */
        // System.out.println(isPalindrome("A man, a plan, a canal: Panama")); // Expected: true
        // System.out.println(isPalindrome("race a car")); // Expected: false
        // System.out.println(isPalindrome(" ")); // Expected: true
    }
}`,
    },
    expectedOutput: {
      javascript: "true\nfalse\ntrue",
      python: "True\nFalse\nTrue",
      java: "true\nfalse\ntrue",
    },
  },

  "maximum-subarray": {
    id: "maximum-subarray",
    title: "Maximum Subarray",
    difficulty: "Medium",
    category: "Array • Dynamic Programming",
    topics: ["Arrays", "Dynamic Programming"],
    companies: ["Amazon", "Microsoft", "Google", "Bloomberg"],
    relatedIds: ["best-time-to-buy-sell-stock"],
    hints: [
      "Think about whether extending the previous subarray helps or hurts your running sum.",
      "Kadane's algorithm tracks currentSum = max(nums[i], currentSum + nums[i]) and updates bestSum in O(n) time.",
    ],
    description: {
      text: "Given an integer array nums, find the subarray with the largest sum, and return its sum.",
      notes: [],
    },
    examples: [
      {
        input: "nums = [-2,1,-3,4,-1,2,1,-5,4]",
        output: "6",
        explanation: "The subarray [4,-1,2,1] has the largest sum 6.",
      },
      {
        input: "nums = [1]",
        output: "1",
        explanation: "The subarray [1] has the largest sum 1.",
      },
      {
        input: "nums = [5,4,-1,7,8]",
        output: "23",
        explanation: "The subarray [5,4,-1,7,8] has the largest sum 23.",
      },
    ],
    constraints: ["1 ≤ nums.length ≤ 10⁵", "-10⁴ ≤ nums[i] ≤ 10⁴"],
    starterCode: {
      javascript: `function maxSubArray(nums) {
  // Write your solution here
  
}

/*
Sample test cases (for understanding output)
Write logic only inside the function.
Do not remove these Test Cases.
*/
// Test cases (commented out)
// console.log(maxSubArray([-2,1,-3,4,-1,2,1,-5,4])); // Expected: 6
// console.log(maxSubArray([1])); // Expected: 1
// console.log(maxSubArray([5,4,-1,7,8])); // Expected: 23`,
      python: `def maxSubArray(nums):
    # Write your solution here
    pass


"""
Sample test cases (for understanding output)
Write logic only inside the function.
Do not remove these Test Cases.
"""
# Test cases (commented out)
# print(maxSubArray([-2,1,-3,4,-1,2,1,-5,4]))  # Expected: 6
# print(maxSubArray([1]))  # Expected: 1
# print(maxSubArray([5,4,-1,7,8]))  # Expected: 23`,
      java: `class Main {
    public static int maxSubArray(int[] nums) {
        // Write your solution here
        
        return 0;
    }
    
    public static void main(String[] args) {
        /*
        Sample test cases (for understanding output)
        Write logic only inside the function.
        Do not remove these Test Cases.
        */
        // System.out.println(maxSubArray(new int[]{-2,1,-3,4,-1,2,1,-5,4})); // Expected: 6
        // System.out.println(maxSubArray(new int[]{1})); // Expected: 1
        // System.out.println(maxSubArray(new int[]{5,4,-1,7,8})); // Expected: 23
    }
}`,
    },
    expectedOutput: {
      javascript: "6\n1\n23",
      python: "6\n1\n23",
      java: "6\n1\n23",
    },
  },

  "best-time-to-buy-sell-stock": {
    id: "best-time-to-buy-sell-stock",
    title: "Best Time to Buy and Sell Stock",
    difficulty: "Easy",
    category: "Array • Sliding Window",
    topics: ["Arrays", "Sliding Window", "Dynamic Programming"],
    companies: ["Amazon", "Meta", "Google", "Bloomberg"],
    relatedIds: ["maximum-subarray", "container-with-most-water"],
    hints: [
      "Track the minimum price seen so far as you scan left to right.",
      "At each day, compute profit = prices[i] - minPrice and keep the maximum profit.",
    ],
    description: {
      text: "You are given an array prices where prices[i] is the price of a given stock on the ith day. Find the maximum profit you can achieve.",
      notes: ["You may complete at most one transaction."],
    },
    examples: [
      {
        input: "prices = [7,1,5,3,6,4]",
        output: "5",
        explanation: "Buy at 1 and sell at 6.",
      },
      {
        input: "prices = [7,6,4,3,1]",
        output: "0",
        explanation: "No profit possible.",
      },
    ],
    constraints: ["1 ≤ prices.length ≤ 10⁵"],
    starterCode: {
      javascript: `function maxProfit(prices) {
  // Write your solution here
  
}

/*
Sample test cases (for understanding output)
Write logic only inside the function.
Do not remove these Test Cases.
*/
// Test cases (commented out)
// console.log(maxProfit([7,1,5,3,6,4])); // Expected: 5
// console.log(maxProfit([7,6,4,3,1]));   // Expected: 0`,
      python: `def maxProfit(prices):
    pass


"""
Sample test cases (for understanding output)
Write logic only inside the function.
Do not remove these Test Cases.
"""
# Test cases (commented out)
# print(maxProfit([7,1,5,3,6,4]))  # Expected: 5
# print(maxProfit([7,6,4,3,1]))    # Expected: 0`,
      java: `class Main {
    public static int maxProfit(int[] prices) {
        return 0;
    }

    public static void main(String[] args) {
        /*
        Sample test cases (for understanding output)
        Write logic only inside the function.
        Do not remove these Test Cases.
        */
        // System.out.println(maxProfit(new int[]{7,1,5,3,6,4})); // Expected: 5
        // System.out.println(maxProfit(new int[]{7,6,4,3,1}));   // Expected: 0
    }
}`,
    },
    expectedOutput: {
      javascript: "5\n0",
      python: "5\n0",
      java: "5\n0",
    },
  },

  "contains-duplicate": {
    id: "contains-duplicate",
    title: "Contains Duplicate",
    difficulty: "Easy",
    category: "Array • Hash Table",
    topics: ["Arrays", "Hash Tables"],
    companies: ["Apple", "Amazon", "Google"],
    relatedIds: ["two-sum"],
    hints: [
      "Sorting puts duplicates adjacent in O(n log n) time.",
      "Using a Set lets you detect any previously seen element in O(n) average time.",
    ],
    description: {
      text: "Given an integer array nums, return true if any value appears at least twice.",
      notes: [],
    },
    examples: [
      {
        input: "nums = [1,2,3,1]",
        output: "true",
      },
      {
        input: "nums = [1,2,3,4]",
        output: "false",
      },
    ],
    constraints: ["1 ≤ nums.length ≤ 10⁵"],
    starterCode: {
      javascript: `function containsDuplicate(nums) {
  // Write your solution here
  
}

/*
Sample test cases (for understanding output)
Write logic only inside the function.
Do not remove these Test Cases.
*/
// Test cases (commented out)
// console.log(containsDuplicate([1,2,3,1])); // true
// console.log(containsDuplicate([1,2,3,4])); // false`,
      python: `def containsDuplicate(nums):
    pass


"""
Sample test cases (for understanding output)
Write logic only inside the function.
Do not remove these Test Cases.
"""
# Test cases (commented out)
# print(containsDuplicate([1,2,3,1]))  # True
# print(containsDuplicate([1,2,3,4]))  # False`,
      java: `class Main {
    public static boolean containsDuplicate(int[] nums) {
        return false;
    }

    public static void main(String[] args) {
        /*
        Sample test cases (for understanding output)
        Write logic only inside the function.
        Do not remove these Test Cases.
        */
        // System.out.println(containsDuplicate(new int[]{1,2,3,1})); // true
        // System.out.println(containsDuplicate(new int[]{1,2,3,4})); // false
    }
}`,
    },
    expectedOutput: {
      javascript: "true\nfalse",
      python: "True\nFalse",
      java: "true\nfalse",
    },
  },

  "container-with-most-water": {
    id: "container-with-most-water",
    title: "Container With Most Water",
    difficulty: "Hard",
    category: "Array • Two Pointers",
    topics: ["Arrays", "Two Pointers"],
    companies: ["Google", "Meta", "Amazon", "Bloomberg"],
    relatedIds: ["two-sum", "best-time-to-buy-sell-stock"],
    hints: [
      "Start with the widest container using pointers at 0 and n - 1.",
      "At each step, move the pointer pointing to the shorter line inward — moving the taller one cannot increase the area.",
    ],
    description: {
      text: "You are given an integer array height of length n. There are n vertical lines drawn such that the two endpoints of the ith line are (i, 0) and (i, height[i]).",
      notes: [
        "Find two lines that together with the x-axis form a container, such that the container contains the most water.",
        "Return the maximum amount of water a container can store.",
        "Notice that you may not slant the container.",
      ],
    },
    examples: [
      {
        input: "height = [1,8,6,2,5,4,8,3,7]",
        output: "49",
        explanation:
          "The vertical lines are represented by array [1,8,6,2,5,4,8,3,7]. In this case, the max area of water the container can contain is 49.",
      },
      {
        input: "height = [1,1]",
        output: "1",
      },
    ],
    constraints: ["n == height.length", "2 ≤ n ≤ 10⁵", "0 ≤ height[i] ≤ 10⁴"],
    starterCode: {
      javascript: `function maxArea(height) {
  // Write your solution here
  
}

/*
Sample test cases (for understanding output)
Write logic only inside the function.
Do not remove these Test Cases.
*/
// Test cases (commented out)
// console.log(maxArea([1,8,6,2,5,4,8,3,7])); // Expected: 49
// console.log(maxArea([1,1])); // Expected: 1`,
      python: `def maxArea(height):
    # Write your solution here
    pass


"""
Sample test cases (for understanding output)
Write logic only inside the function.
Do not remove these Test Cases.
"""
# Test cases (commented out)
# print(maxArea([1,8,6,2,5,4,8,3,7]))  # Expected: 49
# print(maxArea([1,1]))  # Expected: 1`,
      java: `class Main {
    public static int maxArea(int[] height) {
        // Write your solution here
        
        return 0;
    }
    
    public static void main(String[] args) {
        /*
        Sample test cases (for understanding output)
        Write logic only inside the function.
        Do not remove these Test Cases.
        */
        // System.out.println(maxArea(new int[]{1,8,6,2,5,4,8,3,7})); // Expected: 49
        // System.out.println(maxArea(new int[]{1,1})); // Expected: 1
    }
}`,
    },
    expectedOutput: {
      javascript: "49\n1",
      python: "49\n1",
      java: "49\n1",
    },
  },
};

export const LANGUAGE_CONFIG = {
  javascript: {
    name: "JavaScript",
    icon: "/javascript.jpg",
    monacoLang: "javascript",
  },
  python: {
    name: "Python",
    icon: "/python.png",
    monacoLang: "python",
  },
  java: {
    name: "Java",
    icon: "/java.jpg",
    monacoLang: "java",
  },
};

export function normalizeOutput(output) {
  if (!output) return "";
  return output
    .trim()
    .split("\n")
    .map((line) =>
      line
        .trim()
        .replace(/\[\s+/g, "[")
        .replace(/\s+\]/g, "]")
        .replace(/\s*,\s*/g, ",")
    )
    .filter((line) => line.length > 0)
    .join("\n");
}

export function checkIfTestsPassed(actualOutput, expectedOutput) {
  if (!actualOutput || !expectedOutput) return false;
  return normalizeOutput(actualOutput) === normalizeOutput(expectedOutput);
}

export function getDailyChallenge(problemsList = null) {
  const sourceList = Array.isArray(problemsList) && problemsList.length > 0 ? problemsList : Object.values(PROBLEMS);
  const curated = sourceList.filter((p) => p.source === "curated-100");
  const list = curated.length > 0 ? curated : sourceList;
  const dateKey = new Date().toISOString().slice(0, 10);
  let hash = 0;
  for (let i = 0; i < dateKey.length; i++) {
    hash = (hash * 31 + dateKey.charCodeAt(i)) >>> 0;
  }
  return {
    date: dateKey,
    problem: list[hash % list.length],
  };
}
