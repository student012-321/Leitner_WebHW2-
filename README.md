# جعبه لایتنر

اپلیکیشن فلش‌کارت با روش لایتنر (React + TypeScript). همه‌چیز در LocalStorage ذخیره می‌شود و Backend ندارد.

```
pnpm install
pnpm dev
pnpm build      # شامل typecheck
```

## ساختار
- `src/logic/` منطق لایتنر، جلسه و کارت جای خالی (بدون وابستگی به React)
- `src/storage.ts` خواندن، اعتبارسنجی و ذخیرهٔ داده و ورود JSON
- `src/pages/` صفحه‌ها، `src/useCountdown.ts` زمان‌سنج حالت زمان‌دار

## وضعیت
Undo/Redo در جلسهٔ عادی پیاده‌سازی شده (`src/logic/history.ts`) و آزمون نوشتاری (`src/logic/quiz.ts`) پیاده‌سازی شده‌اند.
