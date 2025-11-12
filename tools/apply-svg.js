#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

// Usage: node tools/apply-svg.js /path/to/website-edited.svg
// This script copies the provided SVG to simple-website/assets/website.svg
// and makes a git commit if run inside a git repo (optional).

const dest = path.resolve(__dirname, '..', 'simple-website', 'assets', 'website.svg');

if(process.argv.length < 3){
  console.error('Usage: node tools/apply-svg.js /path/to/website-edited.svg');
  process.exit(2);
}
const src = path.resolve(process.argv[2]);

if(!fs.existsSync(src)){
  console.error('Source file not found:', src);
  process.exit(3);
}

try{
  const data = fs.readFileSync(src, 'utf8');
  fs.writeFileSync(dest, data, 'utf8');
  console.log('Updated', dest);
  // optional git commit if git available
  try{
    const { execSync } = require('child_process');
    execSync(`git add "${dest}"`);
    execSync(`git commit -m "Update website.svg from edited version"`);
    console.log('Committed changes to git.');
  }catch(e){
    // ignore git errors
  }
}catch(err){
  console.error('Error:', err);
  process.exit(1);
}
