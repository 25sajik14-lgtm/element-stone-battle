# 원소스톤: 물질 조합 배틀

중학교 2학년 과학 수업용 React + TypeScript + Tailwind 웹 카드게임입니다.

## 로컬 실행

```bash
npm install
npm run dev
```

브라우저에서 표시된 주소를 열면 됩니다. 보통 `http://127.0.0.1:5173/` 또는 `http://localhost:5173/`입니다.

## 배포 파일 만들기

```bash
npm run build
```

완성된 웹앱 파일은 `dist` 폴더에 생성됩니다. 이 폴더를 정적 호스팅 서비스에 올리면 학생들에게 URL로 공유할 수 있습니다.

## GitHub Pages로 학생에게 공유하기

1. GitHub에 새 저장소를 만듭니다.
2. 이 프로젝트 전체를 저장소에 올립니다.
3. GitHub 저장소의 `Settings > Pages`로 이동합니다.
4. `Source`를 `GitHub Actions`로 선택합니다.
5. `main` 브랜치에 푸시하면 `.github/workflows/deploy.yml`이 자동으로 `npm run build`를 실행하고 `dist`를 배포합니다.
6. 배포가 끝나면 `https://계정명.github.io/저장소명/` 형태의 주소를 학생들에게 공유하면 됩니다.

## 다른 쉬운 배포 방법

Vercel, Netlify, Cloudflare Pages에서도 바로 배포할 수 있습니다.

- Build command: `npm run build`
- Output directory: `dist`
- Framework preset: `Vite` 또는 `React`

## 수업 공유 팁

배포된 URL을 QR 코드로 만들어 칠판이나 수업 자료에 넣으면 태블릿 PC에서 바로 접속하기 쉽습니다.
