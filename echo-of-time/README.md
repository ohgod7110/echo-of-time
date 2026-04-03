# 시간의 메아리 — 비주얼 노벨 파이프라인

API 키를 안전하게 숨긴 상태로 Netlify에 배포할 수 있는 비주얼 노벨 제작 파이프라인입니다.

## 파일 구조

```
echo-of-time/
├── index.html                    ← 메인 게임 파일 (전체 앱)
├── netlify.toml                  ← Netlify 설정
├── netlify/
│   └── functions/
│       └── claude-proxy.js       ← API 키 보호 프록시 (핵심)
├── .env.example                  ← 환경변수 예시 (참고용)
├── .gitignore                    ← API 키 유출 방지
└── README.md
```

## 보안 구조

```
브라우저 (학생)
    │  API 키 없음, 프록시 주소만 알고 있음
    ▼
/api/claude (Netlify Function — 서버)
    │  API 키는 여기 환경변수에만 존재
    ▼
api.anthropic.com (Claude API)
```

## Netlify 배포 방법

### 1단계 — GitHub에 코드 올리기

```bash
git init
git add .
git commit -m "첫 커밋"
git remote add origin https://github.com/[아이디]/echo-of-time.git
git push -u origin main
```

### 2단계 — Netlify 배포

1. [netlify.com](https://netlify.com) 로그인
2. **New site** → **Import from Git** → 저장소 선택
3. 빌드 설정 변경 없이 **Deploy** 클릭

### 3단계 — API 키 환경변수 설정 (필수!)

Netlify 대시보드 → **Site settings** → **Environment variables** → **Add variable**

| Key | Value |
|-----|-------|
| `ANTHROPIC_API_KEY` | `sk-ant-xxxxxxxx` (실제 키 입력) |

4. **Deploys** 탭 → **Trigger deploy** → 재배포

### 4단계 — 확인

배포된 사이트 접속 후 오른쪽 상단 **API 상태**가 초록색이면 완료입니다.

---

## 로컬 개발 (선택사항)

Netlify CLI를 사용하면 로컬에서도 Functions를 테스트할 수 있습니다.

```bash
# Netlify CLI 설치
npm install -g netlify-cli

# .env.local 파일 생성
cp .env.example .env.local
# .env.local 파일을 열어 실제 API 키 입력

# 로컬 서버 실행 (http://localhost:8888)
netlify dev
```

---

## 주의사항

- `.env.local` 파일은 절대 GitHub에 올리지 마세요 (`.gitignore`에 포함됨)
- API 키를 `index.html`이나 소스 코드에 직접 입력하지 마세요
- Netlify 환경변수는 서버에서만 접근 가능하며, 브라우저에 노출되지 않습니다
