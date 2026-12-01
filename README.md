# daylog

회사 업무 효율을 높이려고 만든 데스크톱 앱입니다.

매일 데일리 보고서를 쓰거나 하루 작업량을 파악할 때, 그날 한 일을 다시 떠올려 정리하는 데 시간이 꽤 들었습니다.
daylog는 하루 동안 남은 작업 기록을 모아 두었다가 퇴근 5분 전에 보고서로 정리해 보여 줍니다.

## 기능

- 오늘 보고서: Claude Code 대화와 git 커밋을 모아 프로젝트별로 정리
- AI 정리: 대화 나열이 아니라 어떤 작업을 했는지 요약, 복사해서 바로 데일리 보고에 사용
- 퇴근 5분 전 알림 (트레이 상주)
- study: 하루에 하나씩 개발 지식
- 알고리즘: 하루 한 문제, TypeScript로 풀고 바로 채점

## 실행

```bash
npm install
npm run dev
```

AI 정리는 PC에 설치된 Claude Code(`claude`)를 사용합니다.

## 기술

Electron, React, TypeScript, Vite, Vitest, [Dotori UI](https://github.com/dev-kwanghyun/dotori-ui)
