# SkillKit website

The private Next.js implementation and runtime catalog for [SkillKit](https://skilllkit.vercel.app/). The application lives in `site/` and builds the supplied Vite Playbook in `site/motion-playbook-source/`. The shared registry, skills, and catalog power the site and its agent tools.

```sh
npm ci
npm --prefix site ci
npm --prefix site/motion-playbook-source ci
npm --prefix site run build
npm --prefix site run dev
```

Vercel builds from `site` with repository-root access for catalog and skill files. Its install command installs all three locked packages. Set `SKILLKIT_SITE_URL` to the public site origin for canonical URLs and the sitemap. Update the catalog snapshot from the [public SkillKit repository](https://github.com/abrar225/SkillKit) when publishing shared catalog or routing changes.

[Website and catalog checks](site/README.md)
