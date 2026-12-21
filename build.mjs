import {build} from 'esbuild'
import {readFileSync as read, writeFileSync, mkdirSync, cpSync} from 'node:fs'
import {header, footer, home, band, collection, legal, studio} from './src/layout.mjs'

const pages = JSON.parse(read('src/pages.json'))
const domain = (process.env.SITE_URL || 'https://timkusenko.github.io/glissando-harp-house').replace(/\/$/,'')
const base=new URL(domain).pathname.replace(/\/$/,'')
const save = (path, data) => writeFileSync('dist/' + path, data)
mkdirSync('dist/fonts', {recursive:true})
cpSync('public','dist',{recursive:true})
for (const [family, name] of [['@fontsource/cormorant-garamond','cormorant-garamond'],['@fontsource-variable/dm-sans','dm-sans']]) {
  const dir = 'node_modules/' + family
  cpSync(dir+'/LICENSE','dist/fonts/'+name+'-LICENSE.txt')
  for(const style of name==='dm-sans'?['wght-normal']:['500-normal','500-italic']) {
    cpSync(`${dir}/files/${name}-latin-${style}.woff2`, `dist/fonts/${style}.woff2`)
  }
}
await build({entryPoints:['src/main.ts','src/style.css'], bundle:true, splitting:true, format:'esm',
  outdir:'dist', minify:true, external:['/images/*','/fonts/*'], target:'es2022', logLevel:'info'})
save('style.css',read('dist/style.css','utf8').replaceAll('url(/','url('+base+'/'))
save('.nojekyll','')
const escape = s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;')
const schema = {'@context':'https://schema.org','@type':'MusicStore',name:'Glissando – Fachzentrum für Harfe',
 url:domain,telephone:'+499172669211',foundingDate:'1987',image:domain+'/images/ausstellung.webp',
 address:{'@type':'PostalAddress',streetAddress:'Heidecker Straße 4',postalCode:'91187',addressLocality:'Röttenbach',addressCountry:'DE'}}
const urls=[]
for(const [id,meta] of Object.entries({...pages,404:{title:'Seite nicht gefunden',description:'Zur Startseite von Glissando'}})) {
 const root=id==='home', missing=id==='404'
 const path=root?'/':'/'+id+'/'
 const url=domain+path
 if (!missing) urls.push(url)
 const title=escape(meta.title)+' | Glissando – Fachzentrum für Harfe'
 const description=escape(meta.description)
 let body=missing?'<section class="page-intro"><h1>Seite nicht gefunden</h1><a class="button" href="/">Zur Startseite</a></section>':
   root?home:legal[id] || read('src/pages/'+id+'.html','utf8').replace('<div id="modelle"></div>', collection)
 if(id==='harfen')body=body.replace('<section class="detail-grid">', studio+'<section class="detail-grid">')
 if(!missing && !legal[id] && !['kontakt','shop'].includes(id)) body+=band
 const html=`<!doctype html>
<html lang="de"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title><meta name="description" content="${description}">
<meta name="theme-color" content="#0b1816">
${missing?'<meta name="robots" content="noindex">':`<link rel="canonical" href="${url}">`}
<meta property="og:url" content="${url}"><meta property="og:type" content="website">
<meta property="og:title" content="${title}"><meta property="og:description" content="${description}">
<meta property="og:image" content="${domain}/images/klang.webp"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/harfe.svg"><link rel="preload" href="/fonts/500-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/style.css"><script type="module" src="/main.js"></script>
${root?`<script type="application/ld+json">${JSON.stringify(schema)}</script>`:''}</head>
<body class="${id}"><a class="skip" href="#inhalt">Zum Inhalt</a>${header}
<main id="inhalt">${body}</main>${footer}</body></html>`
 if(!missing)mkdirSync('dist'+path,{recursive:true})
 save(missing?'404.html':path.slice(1)+'index.html', html.replace(/href="\/([a-z-]+)"/g,'href="/$1/"').replace(/(href|src|srcset)="\//g,'$1="'+base+'/').replace(', /images/',', '+base+'/images/'))
}
save('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls.map(u=>'<url><loc>'+u+'</loc></url>').join('')+'</urlset>')
save('robots.txt','User-agent: *\nAllow: /\nSitemap: '+domain+'/sitemap.xml\n')
// GitHub Pages verwaltet die Cache-Header.
