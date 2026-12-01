export type StudyCategory = '브라우저' | 'React' | 'TypeScript' | 'CSS' | '네트워크' | '보안' | 'CS' | '설계' | '도구'

export interface StudyItem {
  id: string
  category: StudyCategory
  title: string
  summary: string
  points: string[]
  code?: string
  keywords: string[]
}

export const STUDY_ITEMS: StudyItem[] = [
  {
    id: 'rendering-pipeline',
    category: '브라우저',
    title: '브라우저 렌더링 파이프라인',
    summary: 'HTML과 CSS가 화면 픽셀이 되기까지는 DOM → CSSOM → 렌더 트리 → 레이아웃 → 페인트 → 합성 순서를 거친다. 어느 단계를 다시 타게 만드느냐가 성능을 가른다.',
    points: [
      'width, top 같은 기하 속성을 바꾸면 레이아웃부터 다시 한다. 가장 비싸다.',
      'color, background는 레이아웃 없이 페인트만 다시 한다.',
      'transform, opacity는 합성 단계만 다시 해서 애니메이션에 가장 싸다.',
      '스타일을 쓴 직후 offsetHeight 같은 값을 읽으면 브라우저가 레이아웃을 강제로 바로 계산한다(강제 동기 레이아웃).',
    ],
    code: `// 나쁨: 반복마다 쓰기 → 읽기라 매번 레이아웃
items.forEach((el) => {
  el.style.width = box.offsetWidth + 'px'
})

// 좋음: 읽기를 먼저 모으고, 쓰기는 한 번에
const w = box.offsetWidth
items.forEach((el) => { el.style.width = w + 'px' })`,
    keywords: ['critical rendering path', 'layout thrashing', 'compositor-only properties'],
  },
  {
    id: 'event-loop',
    category: '브라우저',
    title: '이벤트 루프와 마이크로태스크',
    summary: '태스크 하나가 끝나면 마이크로태스크 큐를 끝까지 비운 뒤에야 렌더링 기회가 온다. Promise 콜백이 setTimeout보다 먼저 도는 이유다.',
    points: [
      '태스크: setTimeout, 이벤트 핸들러, MessageChannel.',
      '마이크로태스크: Promise.then, queueMicrotask, MutationObserver.',
      '마이크로태스크가 계속 새 마이크로태스크를 만들면 화면이 멈춘다.',
      'requestAnimationFrame 콜백은 다음 페인트 직전에 돈다.',
    ],
    code: `console.log(1)
setTimeout(() => console.log(2))
Promise.resolve().then(() => console.log(3))
console.log(4)
// 1 4 3 2`,
    keywords: ['event loop', 'microtask queue', 'Jake Archibald In The Loop'],
  },
  {
    id: 'react-render-commit',
    category: 'React',
    title: 'React의 렌더 단계와 커밋 단계',
    summary: '렌더는 "무엇을 그릴지 계산", 커밋은 "DOM에 반영"이다. 렌더는 여러 번 돌거나 버려질 수 있어서 순수해야 한다.',
    points: [
      'StrictMode가 개발 중 컴포넌트를 두 번 렌더하는 건 순수하지 않은 코드를 찾으려는 것이다.',
      'useLayoutEffect는 DOM 반영 직후, 페인트 전에 동기로 돈다. 크기 측정 후 위치 보정에 쓴다.',
      'useEffect는 페인트 뒤에 돈다. 대부분의 부수 효과는 여기.',
      '렌더 중에 ref.current를 읽거나 쓰지 않는다.',
    ],
    keywords: ['react render and commit', 'useLayoutEffect vs useEffect', 'keeping components pure'],
  },
  {
    id: 'react-key',
    category: 'React',
    title: 'key는 컴포넌트의 신분증',
    summary: 'React는 key로 "같은 컴포넌트인가"를 판단한다. 순서가 바뀌는 목록에 index를 key로 쓰면 state가 엉뚱한 줄에 붙는다.',
    points: [
      '추가·삭제·정렬이 있는 목록은 데이터의 고유 id를 key로 쓴다.',
      'key가 바뀌면 React는 이전 컴포넌트를 버리고 새로 마운트한다.',
      '이걸 이용해 "다른 사용자로 바뀌면 폼 state 초기화"를 effect 없이 할 수 있다.',
    ],
    code: `// userId가 바뀌면 Profile 안의 state가 모두 초기화된다
<Profile key={userId} userId={userId} />`,
    keywords: ['react reconciliation key', 'resetting state with a key'],
  },
  {
    id: 'memo-when',
    category: 'React',
    title: 'useMemo·useCallback은 언제 쓰나',
    summary: '메모이제이션은 공짜가 아니다. "참조가 같아야 이득을 보는 곳"이나 "정말 비싼 계산"에만 쓴다.',
    points: [
      'React.memo로 감싼 자식에 넘기는 객체·함수, 또는 다른 훅의 의존성 배열에 들어가는 값일 때 의미가 있다.',
      '단순 계산을 useMemo로 감싸면 비교 비용과 코드 복잡도만 는다.',
      'React Compiler를 켜면 대부분 자동으로 메모이제이션된다.',
      '느리다고 느끼면 먼저 React DevTools Profiler로 실제 원인을 잰다.',
    ],
    keywords: ['when to useMemo', 'React Compiler', 'React Profiler'],
  },
  {
    id: 'stale-closure',
    category: 'React',
    title: '훅 안의 오래된 클로저',
    summary: '컴포넌트 함수는 렌더마다 새로 실행되고, 각 렌더의 함수는 그 렌더의 state를 기억한다. 오래 살아있는 콜백은 옛날 값을 본다.',
    points: [
      'setInterval 안에서 count를 읽으면 처음 렌더의 count에 갇힌다.',
      '이전 값으로 계산할 때는 함수형 업데이트 setCount((c) => c + 1)를 쓴다.',
      '최신 값을 읽기만 하면 될 때는 ref에 담아 둔다.',
    ],
    code: `useEffect(() => {
  const id = setInterval(() => {
    setCount((c) => c + 1) // count를 직접 읽지 않는다
  }, 1000)
  return () => clearInterval(id)
}, [])`,
    keywords: ['stale closure react hooks', 'functional state update'],
  },
  {
    id: 'ts-conditional-infer',
    category: 'TypeScript',
    title: '조건부 타입과 infer',
    summary: 'T extends U ? X : Y 로 타입에 if문을 쓰고, infer로 타입의 일부를 꺼낼 수 있다.',
    points: [
      '유니온을 넣으면 각 멤버에 따로 적용된다(분배 조건부 타입).',
      '분배를 막으려면 [T] extends [U] 처럼 감싼다.',
      'ReturnType, Awaited 같은 내장 유틸리티가 이렇게 만들어져 있다.',
    ],
    code: `type ElementOf<T> = T extends readonly (infer U)[] ? U : never
type A = ElementOf<string[]>          // string

type Unwrap<T> = T extends Promise<infer V> ? Unwrap<V> : T
type B = Unwrap<Promise<Promise<number>>> // number`,
    keywords: ['typescript conditional types', 'infer keyword', 'distributive conditional types'],
  },
  {
    id: 'ts-satisfies',
    category: 'TypeScript',
    title: 'satisfies: 검사는 하되 타입은 넓히지 않기',
    summary: '": 타입" 주석은 값을 그 타입으로 넓혀서 구체적인 정보를 잃는다. satisfies는 맞는지만 확인하고 추론된 좁은 타입을 유지한다.',
    points: [
      '설정 객체, 라우트 테이블처럼 "형태는 맞추되 키 이름은 살리고 싶을 때" 좋다.',
      'as const와 같이 쓰면 리터럴 타입까지 유지된다.',
    ],
    code: `const routes = {
  home: '/',
  study: '/study',
} satisfies Record<string, \`/\${string}\`>

routes.study // 타입: string, 키 자동완성 유지
// routes.nope  // 에러: 없는 키`,
    keywords: ['typescript satisfies operator'],
  },
  {
    id: 'discriminated-union',
    category: 'TypeScript',
    title: '판별 유니온과 never로 빠짐없이 처리하기',
    summary: '공통 필드(type, status)로 갈라지는 유니온을 만들면 switch에서 타입이 자동으로 좁혀진다. default에서 never를 받으면 새 케이스를 빼먹을 때 컴파일 에러가 난다.',
    points: [
      '{ loading: boolean; error?: string; data?: T } 보다 상태별 유니온이 불가능한 조합을 막는다.',
      '케이스를 추가했는데 처리를 안 하면 never 대입에서 에러가 난다.',
    ],
    code: `type State =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'done'; data: string[] }

function view(s: State) {
  switch (s.status) {
    case 'loading': return '불러오는 중'
    case 'error': return s.message
    case 'done': return s.data.join(', ')
    default: {
      const never: never = s
      return never
    }
  }
}`,
    keywords: ['discriminated union', 'exhaustiveness checking never'],
  },
  {
    id: 'stacking-context',
    category: 'CSS',
    title: 'z-index가 안 먹는 이유: 쌓임 맥락',
    summary: 'z-index는 같은 쌓임 맥락 안에서만 비교된다. 부모가 새 쌓임 맥락을 만들면 자식은 z-index 9999여도 부모 밖으로 못 나간다.',
    points: [
      '쌓임 맥락을 만드는 것: position + z-index, opacity < 1, transform, filter, isolation: isolate 등.',
      '모달·툴팁이 가려지면 조상 중 transform이나 opacity가 있는지 먼저 본다.',
      '그래서 모달은 보통 portal로 body 바로 아래에 그린다.',
    ],
    keywords: ['css stacking context', 'isolation isolate', 'react portal'],
  },
  {
    id: 'web-vitals',
    category: '브라우저',
    title: 'Core Web Vitals: LCP, INP, CLS',
    summary: '구글이 사용자 경험 지표로 쓰는 세 가지. 좋음 기준은 LCP 2.5초 이하, INP 200ms 이하, CLS 0.1 이하.',
    points: [
      'LCP: 가장 큰 콘텐츠가 그려진 시점. 히어로 이미지 preload, 서버 응답 속도가 관건.',
      'INP: 클릭·입력 후 다음 화면이 그려지기까지. 긴 태스크를 쪼개는 게 핵심. 2024년에 FID를 대체했다.',
      'CLS: 레이아웃이 밀리는 정도. 이미지에 width/height를 주고, 늦게 뜨는 배너 자리를 미리 잡는다.',
      '실제 사용자 데이터(필드)와 Lighthouse(랩) 수치는 다를 수 있다.',
    ],
    keywords: ['core web vitals', 'INP optimize', 'web-vitals library'],
  },
  {
    id: 'http-cache',
    category: '네트워크',
    title: 'HTTP 캐시: no-cache와 no-store는 다르다',
    summary: 'no-cache는 "저장은 하되 쓰기 전에 서버에 확인", no-store는 "아예 저장하지 마"다.',
    points: [
      'Cache-Control: max-age=31536000, immutable — 파일명에 해시가 붙은 JS/CSS에 쓴다.',
      'index.html은 no-cache로 두고, 새 배포 때 새 해시 파일을 가리키게 한다.',
      'ETag / If-None-Match로 확인해서 안 바뀌었으면 304와 빈 본문만 온다.',
    ],
    keywords: ['cache-control no-cache vs no-store', 'etag 304', 'cache busting'],
  },
  {
    id: 'cors',
    category: '네트워크',
    title: 'CORS는 브라우저가 막는 것',
    summary: '서버는 응답을 정상으로 보냈고, 브라우저가 응답 헤더를 보고 JS에 넘겨줄지 결정한다. 그래서 Postman에서는 되는데 브라우저에서만 안 된다.',
    points: [
      '커스텀 헤더나 application/json 본문이 있으면 먼저 OPTIONS 사전 요청(preflight)이 간다.',
      '쿠키를 보내려면(credentials) Access-Control-Allow-Origin에 * 대신 정확한 출처를 써야 한다.',
      '개발 중에는 Vite proxy로 같은 출처처럼 우회할 수 있다.',
    ],
    keywords: ['CORS preflight', 'Access-Control-Allow-Credentials', 'vite server proxy'],
  },
  {
    id: 'xss-csp',
    category: '보안',
    title: 'XSS와 CSP',
    summary: 'React는 텍스트를 자동으로 이스케이프하지만 구멍이 몇 군데 있다. CSP는 뚫렸을 때 피해를 줄이는 두 번째 방어선이다.',
    points: [
      'dangerouslySetInnerHTML에 사용자 입력을 넣을 땐 DOMPurify 같은 걸로 정제한다.',
      '<a href={userUrl}> 에 javascript: URL이 들어올 수 있다. 프로토콜을 검사한다.',
      "CSP default-src 'self'면 외부 스크립트와 인라인 스크립트가 막힌다. daylog의 index.html에도 들어가 있다.",
    ],
    keywords: ['react xss', 'content security policy', 'DOMPurify'],
  },
  {
    id: 'token-storage',
    category: '보안',
    title: '로그인 토큰은 어디에 둘까',
    summary: 'localStorage는 XSS가 나면 그대로 읽힌다. HttpOnly 쿠키는 JS에서 못 읽지만 CSRF를 신경 써야 한다.',
    points: [
      'HttpOnly: JS 접근 차단. Secure: HTTPS에서만 전송.',
      'SameSite=Lax는 다른 사이트에서 오는 POST에 쿠키를 안 붙여 CSRF를 크게 줄인다. 크롬은 지정 안 하면 Lax로 본다.',
      '흔한 절충: 액세스 토큰은 메모리, 리프레시 토큰은 HttpOnly 쿠키.',
    ],
    keywords: ['httponly cookie vs localstorage', 'samesite cookie', 'refresh token rotation'],
  },
  {
    id: 'debounce-throttle',
    category: '브라우저',
    title: '디바운스와 스로틀',
    summary: '디바운스는 "멈추고 나서 한 번", 스로틀은 "정해진 간격마다 최대 한 번".',
    points: [
      '검색어 자동완성 → 디바운스. 입력이 멈추면 요청.',
      '스크롤 위치 추적, 리사이즈 → 스로틀 또는 requestAnimationFrame.',
      'React에서는 컴포넌트가 다시 렌더돼도 같은 디바운스 함수를 쓰도록 ref나 useMemo로 유지한다.',
    ],
    code: `function debounce<A extends unknown[]>(fn: (...a: A) => void, ms: number) {
  let t: ReturnType<typeof setTimeout>
  return (...args: A) => {
    clearTimeout(t)
    t = setTimeout(() => fn(...args), ms)
  }
}`,
    keywords: ['debounce vs throttle', 'useDeferredValue'],
  },
  {
    id: 'virtual-scroll',
    category: '브라우저',
    title: '가상 스크롤(windowing)',
    summary: '만 줄짜리 목록도 화면에 보이는 수십 줄만 DOM에 그린다. 채팅, 로그, 대용량 테이블의 기본기.',
    points: [
      '줄 높이가 고정이면 시작 줄 = Math.floor(scrollTop / rowHeight).',
      '전체 높이만큼의 빈 컨테이너로 스크롤바를 유지하고, 보이는 줄만 translateY로 배치한다.',
      '위아래로 몇 줄(overscan)을 더 그려 빠르게 스크롤할 때 빈칸을 막는다.',
      '높이가 제각각이면 측정 후 캐시한다. TanStack Virtual, react-window가 대표적이다.',
    ],
    keywords: ['virtual scrolling', 'TanStack Virtual', 'react-window'],
  },
  {
    id: 'web-worker',
    category: '브라우저',
    title: 'Web Worker로 메인 스레드 비우기',
    summary: '무거운 계산을 메인 스레드에서 하면 클릭도 스크롤도 멈춘다. Worker로 옮기면 UI는 계속 반응한다.',
    points: [
      'Worker는 DOM에 접근할 수 없다. 데이터만 주고받는다.',
      'postMessage는 구조화된 복제로 데이터를 복사한다. 큰 ArrayBuffer는 transfer로 넘기면 복사 없이 소유권만 옮긴다.',
      'Vite에서는 new Worker(new URL("./worker.ts", import.meta.url), { type: "module" }).',
    ],
    keywords: ['web worker', 'transferable objects', 'comlink'],
  },
  {
    id: 'big-o-set',
    category: 'CS',
    title: '반복문 안의 includes는 O(n²)',
    summary: '배열 includes, indexOf, find는 매번 처음부터 훑는다. 반복문 안에서 쓰면 데이터가 늘수록 제곱으로 느려진다.',
    points: [
      '찾기용 Set이나 Map을 한 번 만들면 조회가 평균 O(1)이다.',
      '1,000 × 1,000이면 백만 번, Set을 쓰면 2천 번 정도.',
      '정렬은 O(n log n). 정렬된 상태라면 이진 탐색으로 O(log n).',
    ],
    code: `// O(n·m)
const common = a.filter((x) => b.includes(x))

// O(n + m)
const bSet = new Set(b)
const common2 = a.filter((x) => bSet.has(x))`,
    keywords: ['time complexity javascript', 'Set has vs Array includes'],
  },
  {
    id: 'binary-search',
    category: 'CS',
    title: '이진 탐색과 경계 실수',
    summary: '정렬된 배열에서 절반씩 버리며 찾는다. 원리는 쉬운데 경계(<, <=, mid±1)에서 무한 루프가 잘 난다.',
    points: [
      '닫힌 구간 [lo, hi]면 while (lo <= hi), lo = mid + 1, hi = mid - 1.',
      '"조건을 처음 만족하는 위치"를 찾는 lower bound 형태가 실무에서 더 자주 쓰인다.',
      '가상 스크롤에서 줄 높이가 제각각일 때 스크롤 위치에 해당하는 줄을 찾는 데 쓴다.',
    ],
    code: `function lowerBound(arr: number[], target: number) {
  let lo = 0, hi = arr.length
  while (lo < hi) {
    const mid = (lo + hi) >> 1
    if (arr[mid] < target) lo = mid + 1
    else hi = mid
  }
  return lo // target 이상이 처음 나오는 위치
}`,
    keywords: ['binary search lower bound', 'off-by-one'],
  },
  {
    id: 'map-vs-object',
    category: 'CS',
    title: 'Map과 객체는 언제 다르게 쓰나',
    summary: '자주 추가·삭제하는 키-값 저장소는 Map, 형태가 정해진 레코드는 객체.',
    points: [
      'Map은 아무 값이나 키로 쓸 수 있고(객체, DOM 노드 등), 넣은 순서를 지키며, size가 있다.',
      '객체 키는 문자열·심볼뿐이고, 숫자 같은 키는 순서가 바뀐다.',
      '객체를 사전처럼 쓰면 "constructor", "__proto__" 같은 키에서 사고가 난다.',
      'Map은 JSON.stringify가 바로 안 된다. Object.fromEntries로 바꾼다.',
    ],
    keywords: ['javascript Map vs Object', 'WeakMap'],
  },
  {
    id: 'promise-combinators',
    category: 'CS',
    title: 'Promise.all, allSettled, race, any',
    summary: '여러 비동기를 같이 돌릴 때 "하나라도 실패하면 어떻게 할지"에 따라 고른다.',
    points: [
      'all: 하나라도 실패하면 즉시 실패. 전부 필요한 데이터일 때.',
      'allSettled: 성공·실패를 모두 기다려 결과 배열로 준다. daylog 수집기가 이걸 써서 하나가 실패해도 보고서가 나온다.',
      'race: 가장 먼저 끝난 것(실패 포함). 타임아웃 구현에 쓴다.',
      'any: 가장 먼저 성공한 것. 미러 서버 중 빠른 곳 고르기.',
    ],
    keywords: ['Promise.allSettled', 'promise concurrency limit'],
  },
  {
    id: 'abort-controller',
    category: '네트워크',
    title: 'AbortController로 요청 취소하기',
    summary: '검색어를 빠르게 바꾸면 이전 요청 응답이 늦게 와서 최신 결과를 덮어쓴다. 이전 요청을 취소하면 경쟁 상태가 사라진다.',
    points: [
      'fetch(url, { signal })로 넘기고 controller.abort()로 취소한다.',
      'useEffect 정리 함수에서 abort하면 의존성이 바뀌거나 언마운트될 때 자동 취소된다.',
      '취소되면 AbortError가 나니 에러 처리에서 구분한다.',
      'AbortSignal.timeout(5000)으로 타임아웃도 간단히 만든다.',
    ],
    code: `useEffect(() => {
  const controller = new AbortController()
  fetch(\`/api/search?q=\${q}\`, { signal: controller.signal })
    .then((r) => r.json())
    .then(setResults)
    .catch((e) => { if (e.name !== 'AbortError') throw e })
  return () => controller.abort()
}, [q])`,
    keywords: ['AbortController fetch', 'race condition useEffect'],
  },
  {
    id: 'testing-behavior',
    category: '설계',
    title: '구현이 아니라 동작을 테스트하기',
    summary: '내부 state나 함수 호출 횟수를 검사하는 테스트는 리팩터링할 때마다 깨진다. 사용자가 보는 결과를 검사한다.',
    points: [
      'Testing Library는 getByRole("button", { name: "저장" })처럼 사용자가 인식하는 방식으로 찾는다. 접근성도 같이 확인된다.',
      '단위 테스트는 순수 함수(계산, 파싱)에 집중하고, 컴포넌트는 통합 테스트로 묶는다.',
      'daylog의 수집기도 파일 파싱을 순수 함수로 떼어 내서 테스트하기 쉽게 만들었다.',
    ],
    keywords: ['testing library guiding principles', 'testing trophy'],
  },
  {
    id: 'dependency-injection',
    category: '설계',
    title: '의존성은 밖에서 넣어 주기',
    summary: '함수 안에서 직접 API 클라이언트나 파일 경로를 만들면 테스트할 때 바꿔 끼울 수 없다. 인자로 받으면 된다.',
    points: [
      '기본값을 주면 쓰는 쪽은 편하고, 테스트에서만 다른 걸 넣을 수 있다.',
      'daylog의 collectClaudeCode(day, root = ~/.claude/projects)가 이 방식이라 테스트에서 임시 폴더를 넣는다.',
      'React에서는 Context나 props로 같은 일을 한다.',
    ],
    keywords: ['dependency injection javascript', 'ports and adapters'],
  },
  {
    id: 'state-kinds',
    category: '설계',
    title: '상태는 종류별로 나눠 둔다',
    summary: '모든 걸 전역 store 하나에 넣으면 복잡해진다. 상태는 성격에 따라 둘 곳이 다르다.',
    points: [
      '서버 상태(목록, 상세): TanStack Query 같은 캐시 라이브러리. 로딩·재요청·캐시 무효화를 맡긴다.',
      'URL 상태(필터, 페이지, 탭): 쿼리스트링. 새로고침과 링크 공유가 된다.',
      '폼 상태: 폼 라이브러리나 지역 state.',
      '진짜 전역 클라이언트 상태(테마, 로그인 사용자)는 생각보다 적다.',
    ],
    keywords: ['server state vs client state', 'URL as state'],
  },
  {
    id: 'git-reflog',
    category: '도구',
    title: 'git reflog: 날린 커밋 살리기',
    summary: 'reset --hard나 rebase로 커밋이 사라진 것 같아도 대부분 reflog에 남아 있다.',
    points: [
      'git reflog로 HEAD가 지나온 기록을 본다.',
      'git reset --hard HEAD@{2} 처럼 원하는 시점으로 돌아간다.',
      'merge는 기록을 그대로 남기고, rebase는 커밋을 새로 만들어 줄을 세운다. 이미 push한 공유 브랜치는 rebase하지 않는다.',
    ],
    keywords: ['git reflog', 'merge vs rebase'],
  },
  {
    id: 'semantic-a11y',
    category: '브라우저',
    title: '접근성은 시맨틱 HTML부터',
    summary: 'div에 onClick을 달면 키보드로 못 누르고 스크린 리더는 버튼인 줄 모른다. 맞는 태그를 쓰면 대부분 공짜로 해결된다.',
    points: [
      '누르는 건 button, 이동하는 건 a.',
      '아이콘만 있는 버튼에는 aria-label을 준다.',
      ':focus-visible로 키보드 포커스를 눈에 보이게 한다.',
      '접었다 펴는 UI는 details/summary로 만들면 키보드와 스크린 리더 지원이 따라온다. daylog의 프로젝트 묶음이 이렇다.',
    ],
    keywords: ['semantic html accessibility', 'focus-visible', 'WAI-ARIA authoring practices'],
  },
  {
    id: 'bundle-splitting',
    category: '도구',
    title: '코드 스플리팅과 트리 셰이킹',
    summary: '첫 화면에 필요 없는 코드는 나중에 받고, 안 쓰는 코드는 번들에서 뺀다.',
    points: [
      'import()나 React.lazy로 라우트·모달 단위로 쪼갠다.',
      '트리 셰이킹은 ESM이어야 하고, 라이브러리 package.json의 sideEffects 표시가 중요하다. Dotori UI도 CSS만 sideEffects로 표시했다.',
      'rollup-plugin-visualizer 같은 도구로 번들에서 뭐가 큰지 먼저 본다.',
    ],
    keywords: ['code splitting react lazy', 'tree shaking sideEffects', 'bundle analyzer'],
  },
]
