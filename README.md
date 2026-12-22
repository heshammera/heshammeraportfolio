# Hesham Mera • Portfolio

[English](https://hesham-mera-portfolio.vercel.app/) · [عربي](https://hesham-mera-portfolio.vercel.app/ar) · [Projects](https://hesham-mera-portfolio.vercel.app/projects) · [Studio](https://hesham-mera-portfolio.vercel.app/admin)

**لأي مطور أو موديل جديد** ابدأ بقراءة [تعليمات العمل](AGENTS.md) ثم [سجل التنفيذ والخطوات المتبقية](docs/HANDOFF.md) و[دليل الإدارة والنشر](docs/OPERATIONS.md). هذه الملفات توضح المطلوب دون الحاجة إلى سجل المحادثة.

## التشغيل

استخدم Node 24 و npm. يعمل المعرض بدون حساب قاعدة بيانات.

```sh
npm ci
npm run dev
```

افتح http://localhost:3000 . يتم تجهيز صور WebP قبل بدء الخادم، وقد يستغرق ذلك بعض الوقت. لتجربة محرر محلي انسخ .env.example إلى .env.local وحدد LOCAL_EDITOR=1 وكلمة مرور محلية عشوائية طويلة. اترك DATABASE_URL فارغًا للتجربة المحلية دون قاعدة بيانات.

## Verification

```sh
npm test
npm run build
npm run check
npm start
```

From another terminal, install Chromium with `npx playwright install chromium` and run `node tools/smoke.mjs`. Override CHROME_PATH if using an existing browser executable. See the operations guide for disposable database checks.

## Architecture

Next.js App Router with TypeScript, CSS, local fonts, Sharp and PostgreSQL. Route files delegate to app/site.tsx. Interactions live in app/interactive.tsx. app/model.ts validates data, app/store.ts selects the active store, and app/admin provides the editor. The English root has an Arabic mirror under /ar. Use the GitHub archive branch [archive/original-80956e1](https://github.com/heshammera/heshammeraportfolio/tree/archive/original-80956e1) to inspect the previous static site. Main is the active deployment branch.
