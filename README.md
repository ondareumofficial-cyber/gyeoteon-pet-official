# 곁에온 시니어펫

ONGYEOT GROUP (온곁그룹) 소속, 노령 반려동물의 퇴원 후 방문 돌봄 공식 사이트입니다.

수술이나 치료를 마치고 제휴 동물병원에서 퇴원한 노령견·노령묘에게 집으로 찾아가 투약 보조, 식이·음수 확인, 배변·컨디션 기록을 남깁니다. 제휴 병원의 응대는 [온다름 AI 실장](https://ondareum.kr)과 이어집니다.

## 개발

```bash
npm install
npm test
npm run lint
npm run build
npm run dev
```

Next.js 16.5.1 App Router, TypeScript, Tailwind CSS. Vercel 기본 설정으로 배포할 수 있습니다.

## 문의 시트

신청 폼은 온다름과 같은 Google Apps Script 웹 앱으로 전달됩니다. 기본 주소는 `lib/sheet.ts`의 `SHEET_WEBAPP_URL_DEFAULT`이며, `ondareum-agency`의 `lib/inquiry-payload.ts`에서 확인한 값입니다.

다른 배포 스크립트를 쓰려면 `NEXT_PUBLIC_SHEET_WEBAPP_URL`에 `https://script.google.com/...` 주소를 넣습니다. 요청은 `Content-Type: text/plain;charset=utf-8` JSON 본문이고, 타입은 `gyeoteon_pet_inquiry`입니다. `inquiryKind`가 `guardian`(보호자 돌봄 신청)과 `clinic`(동물병원 제휴 문의)을 나눕니다.

## 공식 메일

[ongyeot.official@gmail.com](mailto:ongyeot.official@gmail.com)
