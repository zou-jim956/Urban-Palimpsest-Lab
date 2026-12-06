import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.dirname(fileURLToPath(import.meta.url));
const dist=path.join(root,'dist');
fs.mkdirSync(dist,{recursive:true});
for(const dir of ['media','pdf']){const source=path.join(root,dir);if(fs.existsSync(source))fs.cpSync(source,path.join(dist,dir),{recursive:true});}
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const navigationStyle=`
/* Use one lining numeral face without changing Chinese or Latin letterforms. */
@font-face{font-family:LabNumerals;src:local("Times New Roman");font-style:normal;font-weight:400;unicode-range:U+0030-0039}
@font-face{font-family:LabNumerals;src:local("Times New Roman Bold");font-style:normal;font-weight:700;unicode-range:U+0030-0039}
body{font-family:LabNumerals,Georgia,"Songti SC",SimSun,serif;font-variant-numeric:lining-nums tabular-nums}
input,textarea,select,button{font-family:inherit;font-variant-numeric:lining-nums tabular-nums}
html{scrollbar-gutter:stable}
.footer-address{white-space:nowrap}
body>header{position:sticky;top:0;z-index:100;background:#fff;height:100px;min-height:100px;display:flex;align-items:center;justify-content:space-between;padding:0 3.5%;gap:24px}
body>header .brand{display:block;margin:0;color:#111;font-size:22px;font-weight:400;line-height:1.5;text-decoration:none;white-space:nowrap}
body>header nav{display:flex;align-items:center;gap:20px;flex-wrap:wrap;margin:0}
body>header nav a{display:inline-block;margin:0;padding:6px 0;border:0;border-bottom:1px solid transparent;color:#111;font-size:15px;font-weight:400;line-height:1.5;text-decoration:none;white-space:nowrap}
body>header nav a:visited{color:#111}
body>header nav a:hover,body>header nav a[aria-current="page"]{border-bottom-color:currentColor}
body>header nav a:focus-visible{outline:1px solid currentColor;outline-offset:4px}
@media(max-width:700px){body>header{height:auto;min-height:0;display:block;padding:24px 20px}body>header .brand{margin:0 0 18px}body>header nav{margin:0;gap:14px}}
`;
for(const name of ['index','team','publications','projects','teaching','contact','lectures','commercial','research-types-forms','research-streets','research-squares','studio-place','studio-structure','studio-envelope','studio-program','studio-materiality','studio-project']){
 const data=JSON.parse(fs.readFileSync(path.join(root,'content',name+'.json'),'utf8'));
 let output=fs.readFileSync(path.join(root,'templates',name+'.html'),'utf8');
 if(name==='publications')output=output.replace('</style>',fs.readFileSync(path.join(root,'category-heading.css'),'utf8')+'</style>');
 if(name==='contact'){
  output=output.replace('</style>',fs.readFileSync(path.join(root,'contact-layout.css'),'utf8')+'</style>');
  output=output.replace('</body>','<script>'+fs.readFileSync(path.join(root,'contact-form.js'),'utf8')+'</script></body>');
 }
 output=output.replace(/\{\{((?:text|image|link|alt)_\d+)\}\}/g,(_,key)=>{
  if(!(key in data))throw Error(`缺少字段 ${name} ${key}`);
  let value=data[key];if(key.startsWith('image_')&&value.startsWith('/media/'))value=value.slice(1);
  return esc(value);
 });
 const currentPage=name.startsWith('studio-')?'teaching.html':name.startsWith('research-')?'projects.html':name+'.html';
 output=output.replace(/<nav>.*?<\/nav>/s,nav=>nav.replace(/<a\b[^>]*>/g,tag=>{
  tag=tag.replace(/\sclass="active"/g,'').replace(/\saria-current="[^"]*"/g,'');
  return tag.includes(`href="${currentPage}"`)?tag.replace('>',' class="active" aria-current="page">'):tag;
 }));
 output=output.replace('</head>','<style>'+navigationStyle+'</style></head>');
 if(name==='index')output=output.replace('</head>','<style>body>header .brand,body>header nav a,body>header nav a:visited{color:#111}body>header{position:sticky;top:0;z-index:100;background:#fff}</style></head>');
 fs.writeFileSync(path.join(dist,name+'.html'),output);
}
console.log('Built 17 pages');
