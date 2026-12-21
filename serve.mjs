import {createServer} from 'node:http'
import {extname} from 'node:path'
import {readFile} from 'node:fs/promises'
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.webp':'image/webp','.woff2':'font/woff2','.xml':'application/xml'}
createServer(async(req,res)=>{
  let path=new URL(req.url,'http://localhost').pathname
  path=path.replace(/^\/glissando-harp-house(?=\/|$)/,'') || '/'
  if(!extname(path))path=path.replace(/\/?$/,'/index.html')
  try {
    const body=await readFile('dist'+path)
    res.writeHead(200,{'Content-Type':mime[extname(path)]||'text/plain'}).end(body)
  } catch {
    res.writeHead(404,{'Content-Type':mime['.html']}).end(await readFile('dist/404.html'))
  }
}).listen(Number(process.env.PORT||4189),'127.0.0.1',()=>console.log('Glissando läuft lokal'))

