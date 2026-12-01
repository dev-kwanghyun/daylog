import type { Problem } from './algo'

export const PROBLEMS: Problem[] = [
  {
    id: 'two-sum',
    title: '두 수의 합',
    difficulty: '쉬움',
    tags: ['해시'],
    description: `정수 배열 nums와 target이 주어진다. 더해서 target이 되는 두 수의 인덱스를 [i, j] (i < j)로 돌려준다.

답은 항상 정확히 하나 있고, 같은 원소를 두 번 쓸 수 없다.`,
    constraints: ['O(n²) 대신 O(n)으로 풀어 보기'],
    fnName: 'twoSum',
    starter: `function twoSum(nums: number[], target: number): number[] {

}`,
    solution: `function twoSum(nums: number[], target: number): number[] {
  const seen = new Map<number, number>()
  for (let i = 0; i < nums.length; i++) {
    const j = seen.get(target - nums[i])
    if (j !== undefined) return [j, i]
    seen.set(nums[i], i)
  }
  return []
}`,
    tests: [
      { args: [[2, 7, 11, 15], 9], expected: [0, 1] },
      { args: [[3, 2, 4], 6], expected: [1, 2] },
      { args: [[3, 3], 6], expected: [0, 1] },
      { args: [[1, 5, 3, 8], 11], expected: [2, 3] },
      { args: [[-1, -2, -3, -4, -5], -8], expected: [2, 4] },
    ],
  },
  {
    id: 'valid-parentheses',
    title: '올바른 괄호',
    difficulty: '쉬움',
    tags: ['스택'],
    description: `'(', ')', '{', '}', '[', ']'로만 이루어진 문자열 s가 올바른 괄호인지 판단한다.

여는 괄호는 같은 종류의 닫는 괄호로, 올바른 순서로 닫혀야 한다. 빈 문자열은 올바르다.`,
    fnName: 'isValid',
    starter: `function isValid(s: string): boolean {

}`,
    solution: `function isValid(s: string): boolean {
  const pair: Record<string, string> = { ')': '(', ']': '[', '}': '{' }
  const stack: string[] = []
  for (const c of s) {
    if (c in pair) {
      if (stack.pop() !== pair[c]) return false
    } else stack.push(c)
  }
  return stack.length === 0
}`,
    tests: [
      { args: ['()'], expected: true },
      { args: ['()[]{}'], expected: true },
      { args: ['(]'], expected: false },
      { args: ['([)]'], expected: false },
      { args: ['{[]}'], expected: true },
      { args: [''], expected: true },
      { args: ['(('], expected: false },
      { args: [']'], expected: false },
    ],
  },
  {
    id: 'max-subarray',
    title: '최대 부분 배열 합',
    difficulty: '보통',
    tags: ['DP', '카데인'],
    description: `정수 배열 nums에서 연속된 부분 배열(원소 1개 이상) 중 합이 가장 큰 것의 합을 돌려준다.`,
    constraints: ['O(n) 한 번 훑기로 풀어 보기'],
    fnName: 'maxSubArray',
    starter: `function maxSubArray(nums: number[]): number {

}`,
    solution: `function maxSubArray(nums: number[]): number {
  let best = nums[0]
  let cur = 0
  for (const n of nums) {
    cur = Math.max(n, cur + n)
    best = Math.max(best, cur)
  }
  return best
}`,
    tests: [
      { args: [[-2, 1, -3, 4, -1, 2, 1, -5, 4]], expected: 6 },
      { args: [[1]], expected: 1 },
      { args: [[5, 4, -1, 7, 8]], expected: 23 },
      { args: [[-3, -1, -2]], expected: -1 },
    ],
  },
  {
    id: 'valid-anagram',
    title: '애너그램 판별',
    difficulty: '쉬움',
    tags: ['해시', '문자열'],
    description: `두 문자열 s, t가 서로 글자 순서만 바꾼 관계(애너그램)인지 판단한다.`,
    fnName: 'isAnagram',
    starter: `function isAnagram(s: string, t: string): boolean {

}`,
    solution: `function isAnagram(s: string, t: string): boolean {
  if (s.length !== t.length) return false
  const count = new Map<string, number>()
  for (const c of s) count.set(c, (count.get(c) ?? 0) + 1)
  for (const c of t) {
    const n = count.get(c) ?? 0
    if (n === 0) return false
    count.set(c, n - 1)
  }
  return true
}`,
    tests: [
      { args: ['anagram', 'nagaram'], expected: true },
      { args: ['rat', 'car'], expected: false },
      { args: ['', ''], expected: true },
      { args: ['a', 'ab'], expected: false },
      { args: ['listen', 'silent'], expected: true },
    ],
  },
  {
    id: 'flatten',
    title: 'Array.prototype.flat 직접 만들기',
    difficulty: '보통',
    tags: ['재귀', '프론트엔드'],
    description: `중첩 배열 arr를 depth 단계만큼 펼친 새 배열을 돌려준다. Array.prototype.flat과 같은 동작이다.

flat을 쓰지 않고 구현한다. depth가 0이면 얕은 복사본을 돌려준다.`,
    fnName: 'flatten',
    starter: `function flatten(arr: unknown[], depth: number): unknown[] {

}`,
    solution: `function flatten(arr: unknown[], depth: number): unknown[] {
  const out: unknown[] = []
  for (const item of arr) {
    if (Array.isArray(item) && depth > 0) out.push(...flatten(item, depth - 1))
    else out.push(item)
  }
  return out
}`,
    tests: [
      { args: [[1, [2, [3, [4]]]], 1], expected: [1, 2, [3, [4]]] },
      { args: [[1, [2, [3, [4]]]], 2], expected: [1, 2, 3, [4]] },
      { args: [[1, [2, [3, [4]]]], 10], expected: [1, 2, 3, 4] },
      { args: [[[], [[]]], 1], expected: [[]] },
      { args: [[1, 2], 0], expected: [1, 2] },
    ],
  },
  {
    id: 'longest-substring',
    title: '중복 없는 가장 긴 부분 문자열',
    difficulty: '보통',
    tags: ['슬라이딩 윈도우'],
    description: `문자열 s에서 같은 글자가 두 번 나오지 않는 가장 긴 연속 부분 문자열의 길이를 돌려준다.`,
    fnName: 'lengthOfLongestSubstring',
    starter: `function lengthOfLongestSubstring(s: string): number {

}`,
    solution: `function lengthOfLongestSubstring(s: string): number {
  const last = new Map<string, number>()
  let start = 0
  let best = 0
  for (let i = 0; i < s.length; i++) {
    const prev = last.get(s[i])
    if (prev !== undefined && prev >= start) start = prev + 1
    last.set(s[i], i)
    best = Math.max(best, i - start + 1)
  }
  return best
}`,
    tests: [
      { args: ['abcabcbb'], expected: 3 },
      { args: ['bbbbb'], expected: 1 },
      { args: ['pwwkew'], expected: 3 },
      { args: [''], expected: 0 },
      { args: [' '], expected: 1 },
      { args: ['dvdf'], expected: 3 },
      { args: ['abba'], expected: 2 },
    ],
  },
  {
    id: 'binary-search',
    title: '이진 탐색',
    difficulty: '쉬움',
    tags: ['이진 탐색'],
    description: `오름차순으로 정렬된 정수 배열 nums에서 target의 인덱스를 돌려준다. 없으면 -1.`,
    constraints: ['O(log n)'],
    fnName: 'search',
    starter: `function search(nums: number[], target: number): number {

}`,
    solution: `function search(nums: number[], target: number): number {
  let lo = 0
  let hi = nums.length - 1
  while (lo <= hi) {
    const mid = (lo + hi) >> 1
    if (nums[mid] === target) return mid
    if (nums[mid] < target) lo = mid + 1
    else hi = mid - 1
  }
  return -1
}`,
    tests: [
      { args: [[-1, 0, 3, 5, 9, 12], 9], expected: 4 },
      { args: [[-1, 0, 3, 5, 9, 12], 2], expected: -1 },
      { args: [[5], 5], expected: 0 },
      { args: [[], 1], expected: -1 },
      { args: [[1, 3, 5, 7, 9, 11], 1], expected: 0 },
      { args: [[1, 3, 5, 7, 9, 11], 11], expected: 5 },
    ],
  },
  {
    id: 'merge-intervals',
    title: '구간 합치기',
    difficulty: '보통',
    tags: ['정렬'],
    description: `[시작, 끝] 구간들의 배열 intervals가 주어진다. 겹치는 구간을 모두 합친 결과를 시작점 오름차순으로 돌려준다.

끝과 시작이 같은 구간([1,4], [4,5])도 겹친 것으로 본다.`,
    fnName: 'merge',
    starter: `function merge(intervals: number[][]): number[][] {

}`,
    solution: `function merge(intervals: number[][]): number[][] {
  const sorted = [...intervals].sort((a, b) => a[0] - b[0])
  const out: number[][] = []
  for (const [s, e] of sorted) {
    const last = out[out.length - 1]
    if (last && s <= last[1]) last[1] = Math.max(last[1], e)
    else out.push([s, e])
  }
  return out
}`,
    tests: [
      { args: [[[1, 3], [2, 6], [8, 10], [15, 18]]], expected: [[1, 6], [8, 10], [15, 18]] },
      { args: [[[1, 4], [4, 5]]], expected: [[1, 5]] },
      { args: [[[1, 4], [0, 4]]], expected: [[0, 4]] },
      { args: [[[1, 4], [2, 3]]], expected: [[1, 4]] },
      { args: [[[5, 6]]], expected: [[5, 6]] },
    ],
  },
  {
    id: 'valid-palindrome',
    title: '회문 판별',
    difficulty: '쉬움',
    tags: ['투 포인터', '문자열'],
    description: `문자열 s에서 영문자와 숫자만 남기고 대소문자를 무시했을 때 앞뒤가 같은지 판단한다.`,
    fnName: 'isPalindrome',
    starter: `function isPalindrome(s: string): boolean {

}`,
    solution: `function isPalindrome(s: string): boolean {
  const t = s.toLowerCase().replace(/[^a-z0-9]/g, '')
  let i = 0
  let j = t.length - 1
  while (i < j) if (t[i++] !== t[j--]) return false
  return true
}`,
    tests: [
      { args: ['A man, a plan, a canal: Panama'], expected: true },
      { args: ['race a car'], expected: false },
      { args: [' '], expected: true },
      { args: ['0P'], expected: false },
    ],
  },
  {
    id: 'top-k-frequent',
    title: '가장 많이 나온 k개',
    difficulty: '보통',
    tags: ['해시', '버킷 정렬'],
    description: `정수 배열 nums에서 가장 자주 나온 원소 k개를 돌려준다. 순서는 상관없고, 답은 하나로 정해진다.`,
    constraints: ['O(n log n)보다 빠르게 풀어 보기'],
    fnName: 'topKFrequent',
    starter: `function topKFrequent(nums: number[], k: number): number[] {

}`,
    solution: `function topKFrequent(nums: number[], k: number): number[] {
  const count = new Map<number, number>()
  for (const n of nums) count.set(n, (count.get(n) ?? 0) + 1)
  const buckets: number[][] = Array.from({ length: nums.length + 1 }, () => [])
  for (const [n, c] of count) buckets[c].push(n)
  const out: number[] = []
  for (let c = buckets.length - 1; c > 0 && out.length < k; c--) out.push(...buckets[c])
  return out.slice(0, k)
}`,
    compare: 'unordered',
    tests: [
      { args: [[1, 1, 1, 2, 2, 3], 2], expected: [1, 2] },
      { args: [[1], 1], expected: [1] },
      { args: [[4, 4, 4, 6, 6, 5, 5, 5, 5], 2], expected: [5, 4] },
      { args: [[-1, -1, 2], 1], expected: [-1] },
    ],
  },
  {
    id: 'climbing-stairs',
    title: '계단 오르기',
    difficulty: '쉬움',
    tags: ['DP'],
    description: `한 번에 1칸 또는 2칸씩 오를 수 있을 때, n칸 계단을 오르는 방법의 수를 돌려준다.`,
    fnName: 'climbStairs',
    starter: `function climbStairs(n: number): number {

}`,
    solution: `function climbStairs(n: number): number {
  let a = 1
  let b = 1
  for (let i = 2; i <= n; i++) [a, b] = [b, a + b]
  return b
}`,
    tests: [
      { args: [1], expected: 1 },
      { args: [2], expected: 2 },
      { args: [3], expected: 3 },
      { args: [5], expected: 8 },
      { args: [10], expected: 89 },
    ],
  },
  {
    id: 'group-anagrams',
    title: '애너그램끼리 묶기',
    difficulty: '보통',
    tags: ['해시', '문자열'],
    description: `문자열 배열 strs를 애너그램끼리 묶어 돌려준다. 묶음의 순서와 묶음 안의 순서는 상관없다.`,
    fnName: 'groupAnagrams',
    starter: `function groupAnagrams(strs: string[]): string[][] {

}`,
    solution: `function groupAnagrams(strs: string[]): string[][] {
  const groups = new Map<string, string[]>()
  for (const s of strs) {
    const key = [...s].sort().join('')
    groups.set(key, [...(groups.get(key) ?? []), s])
  }
  return [...groups.values()]
}`,
    compare: 'groups',
    tests: [
      { args: [['eat', 'tea', 'tan', 'ate', 'nat', 'bat']], expected: [['bat'], ['nat', 'tan'], ['ate', 'eat', 'tea']] },
      { args: [['']], expected: [['']] },
      { args: [['a']], expected: [['a']] },
      { args: [['ab', 'ba', 'abc', 'cab', 'x']], expected: [['ab', 'ba'], ['abc', 'cab'], ['x']] },
    ],
  },
  {
    id: 'reverse-words',
    title: '단어 순서 뒤집기',
    difficulty: '쉬움',
    tags: ['문자열'],
    description: `문자열 s의 단어 순서를 뒤집어 돌려준다. 앞뒤 공백은 없애고, 단어 사이는 공백 하나로 맞춘다.`,
    fnName: 'reverseWords',
    starter: `function reverseWords(s: string): string {

}`,
    solution: `function reverseWords(s: string): string {
  return s.trim().split(/\\s+/).reverse().join(' ')
}`,
    tests: [
      { args: ['the sky is blue'], expected: 'blue is sky the' },
      { args: ['  hello world  '], expected: 'world hello' },
      { args: ['a good   example'], expected: 'example good a' },
      { args: ['one'], expected: 'one' },
    ],
  },
  {
    id: 'number-of-islands',
    title: '섬의 개수',
    difficulty: '보통',
    tags: ['DFS', 'BFS', '그래프'],
    description: `'1'(땅)과 '0'(물)로 된 2차원 격자 grid에서 섬의 개수를 돌려준다.

상하좌우로 이어진 땅은 하나의 섬이다. 대각선은 이어진 것으로 보지 않는다.`,
    fnName: 'numIslands',
    starter: `function numIslands(grid: string[][]): number {

}`,
    solution: `function numIslands(grid: string[][]): number {
  const rows = grid.length
  const cols = grid[0]?.length ?? 0
  const seen = grid.map((r) => r.map(() => false))
  let count = 0
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c] !== '1' || seen[r][c]) continue
      count++
      const stack = [[r, c]]
      seen[r][c] = true
      while (stack.length) {
        const [y, x] = stack.pop()!
        for (const [dy, dx] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const ny = y + dy
          const nx = x + dx
          if (ny < 0 || nx < 0 || ny >= rows || nx >= cols) continue
          if (grid[ny][nx] !== '1' || seen[ny][nx]) continue
          seen[ny][nx] = true
          stack.push([ny, nx])
        }
      }
    }
  }
  return count
}`,
    tests: [
      {
        args: [
          [
            ['1', '1', '1', '1', '0'],
            ['1', '1', '0', '1', '0'],
            ['1', '1', '0', '0', '0'],
            ['0', '0', '0', '0', '0'],
          ],
        ],
        expected: 1,
      },
      {
        args: [
          [
            ['1', '1', '0', '0', '0'],
            ['1', '1', '0', '0', '0'],
            ['0', '0', '1', '0', '0'],
            ['0', '0', '0', '1', '1'],
          ],
        ],
        expected: 3,
      },
      { args: [[['0']]], expected: 0 },
      {
        args: [
          [
            ['1', '0', '1'],
            ['0', '1', '0'],
            ['1', '0', '1'],
          ],
        ],
        expected: 5,
      },
    ],
  },
  {
    id: 'merge-sorted',
    title: '정렬된 두 배열 합치기',
    difficulty: '쉬움',
    tags: ['투 포인터'],
    description: `오름차순으로 정렬된 두 배열 a, b를 합쳐 오름차순 배열로 돌려준다.`,
    constraints: ['sort를 쓰지 않고 O(n + m)으로'],
    fnName: 'mergeSorted',
    starter: `function mergeSorted(a: number[], b: number[]): number[] {

}`,
    solution: `function mergeSorted(a: number[], b: number[]): number[] {
  const out: number[] = []
  let i = 0
  let j = 0
  while (i < a.length && j < b.length) out.push(a[i] <= b[j] ? a[i++] : b[j++])
  return out.concat(a.slice(i), b.slice(j))
}`,
    tests: [
      { args: [[1, 3, 5], [2, 4, 6]], expected: [1, 2, 3, 4, 5, 6] },
      { args: [[], [1]], expected: [1] },
      { args: [[1, 2, 3], []], expected: [1, 2, 3] },
      { args: [[1, 1, 2], [1, 3]], expected: [1, 1, 1, 2, 3] },
      { args: [[-5, 0], [-3, 10]], expected: [-5, -3, 0, 10] },
    ],
  },
  {
    id: 'coin-change',
    title: '동전 교환',
    difficulty: '보통',
    tags: ['DP'],
    description: `동전 종류 coins와 금액 amount가 주어진다. amount를 만드는 데 필요한 최소 동전 개수를 돌려준다. 만들 수 없으면 -1.

각 동전은 몇 개든 쓸 수 있다.`,
    fnName: 'coinChange',
    starter: `function coinChange(coins: number[], amount: number): number {

}`,
    solution: `function coinChange(coins: number[], amount: number): number {
  const dp = new Array(amount + 1).fill(Infinity)
  dp[0] = 0
  for (let a = 1; a <= amount; a++) {
    for (const c of coins) if (c <= a) dp[a] = Math.min(dp[a], dp[a - c] + 1)
  }
  return dp[amount] === Infinity ? -1 : dp[amount]
}`,
    tests: [
      { args: [[1, 2, 5], 11], expected: 3 },
      { args: [[2], 3], expected: -1 },
      { args: [[1], 0], expected: 0 },
      { args: [[1, 3, 4], 6], expected: 2 },
      { args: [[2, 5, 10, 1], 27], expected: 4 },
    ],
  },
  {
    id: 'lodash-get',
    title: 'lodash.get 직접 만들기',
    difficulty: '보통',
    tags: ['문자열', '프론트엔드'],
    description: `객체 obj에서 경로 path에 있는 값을 꺼낸다. 경로가 중간에 끊기면 defaultValue를 돌려준다.

경로는 'a.b[0].c'와 'a.b.0.c' 두 형식을 모두 받는다. 값이 0, '', false처럼 falsy여도 그대로 돌려준다.`,
    fnName: 'get',
    starter: `function get(obj: unknown, path: string, defaultValue: unknown): unknown {

}`,
    solution: `function get(obj: unknown, path: string, defaultValue: unknown): unknown {
  const keys = path.replace(/\\[(\\w+)\\]/g, '.$1').split('.').filter(Boolean)
  let cur: any = obj
  for (const key of keys) {
    if (cur === null || cur === undefined) return defaultValue
    cur = cur[key]
  }
  return cur === undefined ? defaultValue : cur
}`,
    tests: [
      { args: [{ a: { b: [{ c: 3 }] } }, 'a.b[0].c', 'none'], expected: 3 },
      { args: [{ a: { b: [{ c: 3 }] } }, 'a.b.0.c', 'none'], expected: 3 },
      { args: [{ a: { b: [{ c: 3 }] } }, 'a.x.y', 'none'], expected: 'none' },
      { args: [{ a: { b: 0 } }, 'a.b', 5], expected: 0 },
      { args: [{ a: null }, 'a.b', 7], expected: 7 },
    ],
  },
  {
    id: 'product-except-self',
    title: '자기 자신을 뺀 곱',
    difficulty: '보통',
    tags: ['누적 곱'],
    description: `정수 배열 nums에 대해, i번째 값이 nums[i]를 뺀 나머지 모든 원소의 곱인 배열을 돌려준다.`,
    constraints: ['나눗셈 없이 O(n)으로'],
    fnName: 'productExceptSelf',
    starter: `function productExceptSelf(nums: number[]): number[] {

}`,
    solution: `function productExceptSelf(nums: number[]): number[] {
  const out = new Array(nums.length).fill(1)
  let left = 1
  for (let i = 0; i < nums.length; i++) {
    out[i] = left
    left *= nums[i]
  }
  let right = 1
  for (let i = nums.length - 1; i >= 0; i--) {
    out[i] *= right
    right *= nums[i]
  }
  return out
}`,
    tests: [
      { args: [[1, 2, 3, 4]], expected: [24, 12, 8, 6] },
      { args: [[-1, 1, 0, -3, 3]], expected: [0, 0, 9, 0, 0] },
      { args: [[2, 3]], expected: [3, 2] },
    ],
  },
  {
    id: 'lru-cache',
    title: 'LRU 캐시',
    difficulty: '보통',
    tags: ['설계', 'Map'],
    description: `용량 capacity인 LRU 캐시를 만들고, 명령 목록 ops를 차례로 실행한 결과를 돌려준다.

명령은 ['put', key, value] 또는 ['get', key]다. put의 결과는 null, get의 결과는 값이고 없으면 -1이다.

용량이 넘치면 가장 오래 쓰지 않은 키를 지운다. get과 put 모두 "썼다"로 친다.`,
    constraints: ['get, put 모두 O(1)'],
    fnName: 'runLRU',
    starter: `function runLRU(capacity: number, ops: [string, number, number?][]): (number | null)[] {

}`,
    solution: `function runLRU(capacity: number, ops: [string, number, number?][]): (number | null)[] {
  const cache = new Map<number, number>()
  return ops.map(([op, key, value]) => {
    if (op === 'get') {
      if (!cache.has(key)) return -1
      const v = cache.get(key)!
      cache.delete(key)
      cache.set(key, v)
      return v
    }
    cache.delete(key)
    cache.set(key, value!)
    if (cache.size > capacity) cache.delete(cache.keys().next().value!)
    return null
  })
}`,
    tests: [
      {
        args: [2, [['put', 1, 1], ['put', 2, 2], ['get', 1], ['put', 3, 3], ['get', 2], ['put', 4, 4], ['get', 1], ['get', 3], ['get', 4]]],
        expected: [null, null, 1, null, -1, null, -1, 3, 4],
      },
      { args: [1, [['put', 2, 1], ['get', 2], ['put', 3, 2], ['get', 2], ['get', 3]]], expected: [null, 1, null, -1, 2] },
      {
        args: [2, [['put', 2, 1], ['put', 1, 1], ['put', 2, 3], ['put', 4, 1], ['get', 1], ['get', 2]]],
        expected: [null, null, null, null, -1, 3],
      },
    ],
  },
  {
    id: 'trapping-rain-water',
    title: '빗물 가두기',
    difficulty: '어려움',
    tags: ['투 포인터'],
    description: `너비 1인 막대들의 높이 height가 주어진다. 비가 온 뒤 막대 사이에 고이는 물의 양을 돌려준다.`,
    constraints: ['추가 배열 없이 O(n)으로 풀어 보기'],
    fnName: 'trap',
    starter: `function trap(height: number[]): number {

}`,
    solution: `function trap(height: number[]): number {
  let l = 0
  let r = height.length - 1
  let leftMax = 0
  let rightMax = 0
  let water = 0
  while (l < r) {
    if (height[l] < height[r]) {
      leftMax = Math.max(leftMax, height[l])
      water += leftMax - height[l++]
    } else {
      rightMax = Math.max(rightMax, height[r])
      water += rightMax - height[r--]
    }
  }
  return water
}`,
    tests: [
      { args: [[0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]], expected: 6 },
      { args: [[4, 2, 0, 3, 2, 5]], expected: 9 },
      { args: [[]], expected: 0 },
      { args: [[3]], expected: 0 },
      { args: [[5, 4, 1, 2]], expected: 1 },
    ],
  },
  {
    id: 'edit-distance',
    title: '편집 거리',
    difficulty: '어려움',
    tags: ['DP', '문자열'],
    description: `문자열 a를 b로 바꾸는 데 필요한 최소 연산 수를 돌려준다. 연산은 글자 하나 삽입, 삭제, 바꾸기 세 가지다.`,
    fnName: 'minDistance',
    starter: `function minDistance(a: string, b: string): number {

}`,
    solution: `function minDistance(a: string, b: string): number {
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j)
  for (let i = 1; i <= a.length; i++) {
    const cur = [i]
    for (let j = 1; j <= b.length; j++) {
      cur[j] = a[i - 1] === b[j - 1] ? prev[j - 1] : 1 + Math.min(prev[j - 1], prev[j], cur[j - 1])
    }
    prev = cur
  }
  return prev[b.length]
}`,
    tests: [
      { args: ['horse', 'ros'], expected: 3 },
      { args: ['intention', 'execution'], expected: 5 },
      { args: ['', 'abc'], expected: 3 },
      { args: ['abc', 'abc'], expected: 0 },
      { args: ['kitten', 'sitting'], expected: 3 },
    ],
  },
]
