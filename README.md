# 테트리스 (교육용)

HTML, CSS, JavaScript만 사용하는 브라우저 테트리스 게임입니다.  
빌드 도구와 외부 라이브러리 없이 `index.html` 하나로 실행할 수 있습니다.

## 실행 방법

### 로컬

1. 이 프로젝트 폴더를 연다.
2. `index.html`을 더블 클릭하거나 브라우저로 드래그한다.
3. **시작** 버튼을 눌러 게임을 시작한다.

VS Code / Cursor에서는 **Live Server** 확장으로 `index.html`을 열어도 됩니다.

### 온라인 (GitHub Pages)

배포 후 아래 주소에서 플레이할 수 있습니다.

**https://nugaba.github.io/tetris-cursor/**

## 조작법

**시작** 버튼을 누른 후 키보드로 조작합니다.

| 키 | 동작 |
|---|---|
| ← (ArrowLeft) | 왼쪽 이동 |
| → (ArrowRight) | 오른쪽 이동 |
| ↓ (ArrowDown) | 한 칸 빠르게 내리기 (soft drop) |
| ↑ (ArrowUp) | 회전 |
| Space | hard drop (즉시 낙하) |

- 벽이나 고정 블록과 충돌하면 이동·회전은 적용되지 않습니다.
- **재시작** 버튼으로 보드·점수·상태를 초기화할 수 있습니다.

## 구현 기능

- 10×20 게임 보드 (CSS Grid)
- 7종 테트로미노 (I, O, T, S, Z, J, L)
- 블록 자동 낙하
- 키보드 조작 (이동, 회전, soft drop, hard drop)
- 충돌 판정 (`canMove`) 및 블록 고정
- 라인 삭제 및 점수 증가
- 게임 오버 및 재시작
- 시작 / 재시작 버튼

### 점수 규칙

| 한 번에 삭제한 줄 | 점수 |
|---|---|
| 1줄 | 100 |
| 2줄 | 300 |
| 3줄 | 500 |
| 4줄 | 800 |

### 게임 오버

- 새 블록을 스폰할 공간이 없으면 게임 오버가 됩니다.
- 게임 오버 후 **재시작** 버튼을 눌러 다시 플레이합니다.

## 파일 구조

```
tetris-cursor/
├── index.html          # 게임 화면
├── style.css           # 스타일
├── script.js           # 게임 로직
├── README.md           # 이 파일
├── .gitignore
└── .cursor/commands/   # Cursor 품질 점검 Command
```

## 품질 점검 방법

Cursor 채팅에서 아래 Command를 실행해 단계별로 점검합니다.

| 단계 | Command | 확인 내용 |
|---|---|---|
| 0 | `/review-structure` | 파일 구조, 역할 분리 |
| 1 | `/code-review` | HTML/CSS/JS 코드 품질 |
| 2 | `/review-game-logic` | 낙하, 충돌, 회전 로직 |
| 3 | `/qa-playtest` | 사용자 시나리오 테스트 |
| 4 | `/bug-hunt` | 잠재 버그 탐색 |
| 4 | `/refactor-safe` | 기능 유지 리팩토링 |
| 5 | `/release-check` | 배포 전 최종 점검 |

점검 결과는 `docs/quality/` 폴더에 단계별로 기록하는 것을 권장합니다.

## GitHub Pages 배포 방법

### 1. GitHub 저장소 생성

1. [https://github.com/new](https://github.com/new) 에서 저장소 이름 `tetris-cursor` 생성
2. Public으로 설정

### 2. 로컬에서 push

```bash
cd /c/dev/tetris-cursor

git add index.html style.css script.js README.md .gitignore
git commit -m "Prepare Tetris game for GitHub Pages deployment"
git branch -M main
git remote add origin https://github.com/nugaba/tetris-cursor.git
git push -u origin main
```

`remote`가 이미 등록되어 있다면:

```bash
git remote set-url origin https://github.com/nugaba/tetris-cursor.git
```

### 3. GitHub Pages 활성화

1. 저장소 **Settings** → **Pages**
2. **Source**: Deploy from a branch
3. **Branch**: `main` / `/ (root)`
4. **Save**

### 4. 배포 확인

- 몇 분 후 **https://nugaba.github.io/tetris-cursor/** 접속
- **시작** 클릭 후 블록 낙하·키보드 조작 확인
- 브라우저 개발자 도구(F12) → Console에 에러 없는지 확인

## 저장소

- GitHub: [https://github.com/nugaba/tetris-cursor](https://github.com/nugaba/tetris-cursor)
