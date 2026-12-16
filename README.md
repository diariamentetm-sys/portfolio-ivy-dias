# Ivy Dias — Portfolio

Personal portfolio for Ivy Dias de Campos (CX Strategy · Service Design · User Research).

## Stack

- React 18 + Vite + TypeScript + Tailwind CSS
- i18n: English (default) + Portuguese
- Admin panel at `/admin`
- Supabase for editable site content and custom projects
- Deploy target: Vercel

## Local development

```bash
npm install
cp .env.example .env
# fill VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
npm run dev
```

## Admin

- URL: `/admin`
- Default password: `ivy-admin` (override with `VITE_ADMIN_PASSWORD`)

## Scripts

- `npm run dev` — development server
- `npm run build` — production build
- `npm run preview` — preview build
- `npm run cashlog:dev` — design system Cashlog (isolado do CSS do portfólio)
- `npm run cashlog:build` — gera o workshop em `public/embeds/cashlog/ds`

## Depoimentos do mural

Os recados chegam por e-mail via FormSubmit. O mini post-it pendente só aparece no quadro do visitante, até recarregar ou sair da página. Para aprovar, adicione `id`, `name` e `quote` (e `role`, se quiser) em `src/v2/data/approvedTestimonials.ts` e publique. O mural e o cursor com o nome são atualizados juntos nas duas versões do site. O e-mail do visitante não deve entrar nesse arquivo.

## Cashlog Raízen

O protótipo navegável continua em `public/embeds/cashlog` (iframe do case).
O design system fica em `src/embeds/cashlog` — Tailwind e tokens próprios, fora do bundle visual do portfólio.
