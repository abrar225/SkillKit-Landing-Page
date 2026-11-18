# SkillKit website

Private website source and the catalog snapshot it consumes. The Next.js application is in `site/`; `registry/` and `skills/` provide the content and provenance used by its pages and API.

```sh
npm ci
cd site
npm ci
npm run typecheck
npm run build
npm run dev
```

For Vercel, configure the project root directory as `site` and enable access to files outside the root directory. Refresh the catalog snapshot from the public SkillKit repository when updating content.
