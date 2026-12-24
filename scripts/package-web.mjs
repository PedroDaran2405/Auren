import { cp, mkdir, readFile, readdir, writeFile, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { runtimeNotices } from './third-party-notices.mjs';
const target = new URL('../wordpress/auren-app-bridge/web/',import.meta.url);
await rm(target,{recursive:true,force:true});
await mkdir(target,{recursive:true});
await cp(new URL('../apps/mobile/dist/',import.meta.url),target,{recursive:true});
await writeFile(new URL('THIRD_PARTY_NOTICES.txt',target),await runtimeNotices(fileURLToPath(new URL('../',import.meta.url))));
// The site already serves these pictures from its media library; the deployment tool only writes text files.
const js=new URL('_expo/static/js/web/',target),media='/wp-content/uploads/2026/12/';
for(const name of await readdir(js)){
  const file=new URL(name,js),code=await readFile(file,'utf8');
  await writeFile(file,code.replace(/\/wp-content\/plugins\/auren-app-bridge\/web\/assets\/assets\/arte\/([a-z-]+)\.[a-f0-9]{32}\.webp/g,`${media}auren-video-$1.webp`).replace(/\/wp-content\/plugins\/auren-app-bridge\/web\/assets\/assets\/auren-bull-original\.[a-f0-9]{32}\.png/g,`${media}auren-app-toro.png`));
}
await rm(new URL('assets/assets/',target),{recursive:true,force:true});
const index=new URL('index.html',target);
let html=await readFile(index,'utf8');
html=html.replace('<html lang="en">','<html lang="es">').replace('initial-scale=1, shrink-to-fit=no','initial-scale=1, viewport-fit=cover').replace('</head>','<meta name="robots" content="noindex,nofollow"></head>');
await writeFile(index,html);
// Apache inside the local container runs under its own UID; generated assets are public files.
const { execFileSync } = await import('node:child_process');
execFileSync('chmod',['-R','a+rX',target.pathname]);
console.log('Export web empaquetado en el plugin. No se ha desplegado.');
