import { readFile, mkdir, writeFile, cp } from 'node:fs/promises';
const assets = {};
for (const [path, type] of Object.entries({
  '/':'text/html; charset=utf-8', '/app.js':'text/javascript; charset=utf-8',
  '/exercicios.js':'text/javascript; charset=utf-8', '/modelo.js':'text/javascript; charset=utf-8', '/musculos.js':'text/javascript; charset=utf-8', '/movimento.js':'text/javascript; charset=utf-8',
  '/data.js':'text/javascript; charset=utf-8', '/planos.js':'text/javascript; charset=utf-8', '/cloud.js':'text/javascript; charset=utf-8',
  '/alimentos.js':'text/javascript; charset=utf-8', '/catalogo.js':'text/javascript; charset=utf-8',
  '/LICENSE-TACO.txt':'text/plain; charset=utf-8',
  '/styles.css':'text/css; charset=utf-8', '/assets/treino.webp':'image/webp',
  '/manifest.webmanifest':'application/manifest+json; charset=utf-8', '/sw.js':'text/javascript; charset=utf-8',
  '/assets/icon-192.png':'image/png', '/assets/icon-512.png':'image/png', '/assets/apple-touch-icon.png':'image/png'
})) {
  assets[path] = {type, data:(await readFile(path === '/' ? 'index.html' : path.slice(1))).toString('base64')};
}
const api = (await readFile('worker/api.mjs','utf8')).replace('export async function api', 'async function api');
const worker = `${api}
const assets = ${JSON.stringify(assets)};
export default {
  async fetch(request, env) {
    const path = new URL(request.url).pathname;
    if (path.startsWith('/api/')) {
      try { return await api(request, env); }
      catch { return respond({error:'Não foi possível sincronizar agora. Tente novamente.'},503); }
    }
    const asset = assets[path === '/index.html' ? '/' : path];
    if (!asset) return new Response('Página não encontrada', {status:404});
    if (!['GET','HEAD'].includes(request.method)) return new Response(null,{status:405});
    const bytes = Uint8Array.from(atob(asset.data), c => c.charCodeAt(0));
    return new Response(request.method === 'HEAD' ? null : bytes, {headers:{
      'Content-Type':asset.type, 'Cache-Control':'no-cache',
      'X-Content-Type-Options':'nosniff', 'Referrer-Policy':'same-origin'
    }});
  }
};`;
await mkdir('dist/server',{recursive:true});
await mkdir('dist/.openai',{recursive:true});
await writeFile('dist/server/index.js',worker);
await cp('.openai/hosting.json','dist/.openai/hosting.json');
await cp('drizzle','dist/drizzle',{recursive:true});
console.log('Build pronto em dist.');
