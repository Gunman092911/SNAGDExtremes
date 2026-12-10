import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const failures=[];
function walk(directory,suffix,output=[]){
  for(const entry of fs.readdirSync(directory,{withFileTypes:true})){
    const absolute=path.join(directory,entry.name);
    if(entry.isDirectory())walk(absolute,suffix,output);
    else if(entry.isFile()&&entry.name.endsWith(suffix))output.push(absolute);
  }
  return output;
}
function checkLocalReference(fromFile,specifier,label){
  const clean=specifier.split(/[?#]/,1)[0];
  const resolved=new URL(clean,pathToFileURL(fromFile));
  if(resolved.protocol!=='file:')return;
  if(!fs.existsSync(fileURLToPath(resolved)))failures.push(label+' points to missing file: '+specifier);
}
function cssSyntaxBalance(file){
  const source=fs.readFileSync(file,'utf8');
  let depth=0,state='code',quote='',escaped=false;
  for(let i=0;i<source.length;i++){
    const ch=source[i],next=source[i+1];
    if(state==='comment'){if(ch==='*'&&next==='/'){state='code';i++;}continue;}
    if(state==='string'){
      if(escaped){escaped=false;continue;}
      if(ch==="\\"){escaped=true;continue;}
      if(ch===quote)state='code';
      continue;
    }
    if(ch==='/'&&next==='*'){state='comment';i++;continue;}
    if(ch==='"'||ch==="'"){state='string';quote=ch;continue;}
    if(ch==='{')depth++;
    if(ch==='}'&&--depth<0)failures.push(path.relative(root,file)+' has an unmatched closing brace.');
  }
  if(state==='comment')failures.push(path.relative(root,file)+' has an unclosed comment.');
  if(state==='string')failures.push(path.relative(root,file)+' has an unclosed string.');
  if(depth!==0)failures.push(path.relative(root,file)+' has unbalanced CSS braces.');
}
const jsFiles=walk(path.join(root,'js'),'.js');
for(const file of jsFiles){
  const source=fs.readFileSync(file,'utf8');
  const checked=spawnSync(process.execPath,['--check','--input-type=module'],{input:source,encoding:'utf8'});
  if(checked.status!==0)failures.push(path.relative(root,file)+': '+(checked.stderr||checked.stdout).trim());
  const imports=/(?:\bfrom\s*|\bimport\s*\()\s*(['"])(\.[^'"]+)\1/g;
  for(const match of source.matchAll(imports))checkLocalReference(file,match[2],path.relative(root,file));
}
const routeFile=path.join(root,'js','routes.js');
const routeSource=fs.readFileSync(routeFile,'utf8');
const lazyRoutes=[...routeSource.matchAll(/lazy\((['"])(\.\/pages\/[^'"]+)\1\)/g)];
for(const match of lazyRoutes)checkLocalReference(routeFile,match[2],'Route');
if(lazyRoutes.length<10)failures.push('Expected lazy-loaded page routes in js/routes.js.');
const indexPath=path.join(root,'index.html');
const html=fs.readFileSync(indexPath,'utf8');
for(const match of html.matchAll(/\b(?:src|href)=["'](\.\/[^"']+)["']/g))checkLocalReference(indexPath,match[1],'index.html');
const cssFiles=walk(path.join(root,'css'),'.css');
for(const file of cssFiles)cssSyntaxBalance(file);
if(!fs.existsSync(path.join(root,'_headers')))failures.push('Missing Cloudflare Pages _headers file.');
if(!html.includes('design-system.css'))failures.push('index.html does not load css/design-system.css.');
if(failures.length){console.error('UI validation failed:');for(const failure of failures)console.error(' - '+failure);process.exit(1);}
console.log('UI validation passed: '+jsFiles.length+' JavaScript modules, '+cssFiles.length+' stylesheets, local asset references and lazy routes checked.');
