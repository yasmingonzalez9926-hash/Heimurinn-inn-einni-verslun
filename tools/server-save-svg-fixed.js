#!/usr/bin/env node
const http = require('http');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// server-save-svg-fixed: a clean copy of the server to accept POST /save-svg
const PORT = process.env.SAVE_SVG_PORT ? parseInt(process.env.SAVE_SVG_PORT,10) : (process.env.PORT ? parseInt(process.env.PORT,10) : 3030);
const SVG_TOKEN = process.env.SVG_TOKEN || null;
const DEST = path.resolve(__dirname, '..', 'simple-website', 'assets', 'website.svg');

function sendJSON(res, code, obj){
  res.writeHead(code, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, X-SVG-TOKEN'
  });
  res.end(JSON.stringify(obj));
}

const server = http.createServer((req, res) => {
  if(req.method === 'OPTIONS'){
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, X-SVG-TOKEN'
    });
    return res.end();
  }

  if(req.method === 'POST' && req.url === '/save-svg'){
    let body = '';
    req.setEncoding('utf8');
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      if(SVG_TOKEN){
        const token = req.headers['x-svg-token'];
        if(!token || token !== SVG_TOKEN) return sendJSON(res, 403, { ok:false, error:'Invalid or missing token' });
      }
      let obj;
      try{ obj = JSON.parse(body); }catch(e){ return sendJSON(res, 400, { ok:false, error:'Invalid JSON body' }); }
      if(!obj || typeof obj.svg !== 'string') return sendJSON(res, 400, { ok:false, error:'Missing svg property' });
      const svgText = obj.svg;
      if(svgText.trim().length < 10 || !svgText.includes('<svg')) return sendJSON(res, 400, { ok:false, error:'Invalid svg content' });
      try{
        if(fs.existsSync(DEST)) fs.copyFileSync(DEST, DEST + '.' + Date.now() + '.bak');
        fs.writeFileSync(DEST, svgText, 'utf8');
        try{ if(fs.existsSync(path.resolve(__dirname,'..','.git'))){ execSync(`git add "${DEST}"`); execSync(`git commit -m "Update website.svg via local editor"`); } }catch(e){/*ignore*/}
        return sendJSON(res, 200, { ok:true, path: DEST });
      }catch(err){ return sendJSON(res, 500, { ok:false, error: String(err) }); }
    });
    return;
  }

  sendJSON(res, 404, { ok:false, error:'Not found' });
});

server.listen(PORT, ()=>{
  console.log(`server-save-svg-fixed listening on http://localhost:${PORT}/save-svg`);
  console.log(`dest: ${DEST}`);
  if(SVG_TOKEN) console.log('Token protection enabled');
});
