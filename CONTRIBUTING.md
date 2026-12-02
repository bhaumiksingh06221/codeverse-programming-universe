# Contributing to CODEVERSE

1. Keep frontend (`client/`) and backend (`server/`) responsibilities separate.
2. Never execute untrusted user code directly on the application server.
3. Validate all API inputs with `zod` and keep quiz grading server-side.
4. Run `npm run build` in both `server/` and `client/` before pushing.
