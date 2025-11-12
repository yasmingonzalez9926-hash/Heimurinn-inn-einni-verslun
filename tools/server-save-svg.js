#!/usr/bin/env node
const http = require('http');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// server-save-svg: simple local HTTP endpoint to persist an SVG to the repo
// POST /save-svg with JSON { svg: '<svg ...>...</svg>' }
// Optional env vars:
//  - SAVE_SVG_PORT (or PORT) to change port
//  - SVG_TOKEN to enable a simple header token check (header: X-SVG-TOKEN)

const PORT = process.env.SAVE_SVG_PORT ? parseInt(process.env.SAVE_SVG_PORT, 10) : (process.env.PORT ? parseInt(process.env.PORT,10) : 3030);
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
    // CORS preflight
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
      // optional token check
      if(SVG_TOKEN){
        const token = req.headers['x-svg-token'];
        if(!token || token !== SVG_TOKEN){
          return sendJSON(res, 403, { ok:false, error: 'Invalid or missing token' });
        }
      }

      let obj;
      try{ obj = JSON.parse(body); }catch(e){
        return sendJSON(res, 400, { ok:false, error: 'Invalid JSON body' });
      }

      if(!obj || typeof obj.svg !== 'string'){
        return sendJSON(res, 400, { ok:false, error: 'Missing svg property in JSON body' });
      }

      const svgText = obj.svg;
      if(svgText.trim().length < 10 || !svgText.includes('<svg')){
        return sendJSON(res, 400, { ok:false, error: 'Invalid SVG content' });
      }

      try{
        // backup
        if(fs.existsSync(DEST)){
          const bak = DEST + '.' + Date.now() + '.bak';
          fs.copyFileSync(DEST, bak);
        }
        fs.writeFileSync(DEST, svgText, 'utf8');

        // try git add & commit (ignore errors)
        try{
          if(fs.existsSync(path.resolve(__dirname, '..', '.git'))){
            execSync(`git add "${DEST}"`);
            execSync(`git commit -m "Update website.svg via local editor"`);
          }
        }catch(e){ /* ignore git errors */ }

        return sendJSON(res, 200, { ok:true, path: DEST });
      }catch(err){
        return sendJSON(res, 500, { ok:false, error: String(err) });
      }
    });
    return;
  }

  sendJSON(res, 404, { ok:false, error: 'Not found' });
});

server.listen(PORT, () => {
  console.log(`server-save-svg listening on http://localhost:${PORT}/save-svg`);
  console.log(`dest: ${DEST}`);
  if(SVG_TOKEN) console.log('Token protection enabled');
});
