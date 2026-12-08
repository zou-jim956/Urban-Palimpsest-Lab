import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.dirname(fileURLToPath(import.meta.url));
const dist=path.join(root,'dist');
fs.mkdirSync(dist,{recursive:true});
for(const dir of ['media','pdf']){const source=path.join(root,dir);if(fs.existsSync(source))fs.cpSync(source,path.join(dist,dir),{recursive:true});}
const imageVariants=JSON.parse(fs.readFileSync(path.join(root,'image-variants.json'),'utf8'));
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const englishUI=Object.entries(JSON.parse(fs.readFileSync(path.join(root,'english-ui.json'),'utf8'))).sort((a,b)=>b[0].length-a[0].length);
const translateUI=value=>englishUI.reduce((text,[zh,en])=>text.replaceAll(zh,en),value);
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
 for(const language of ['zh','en']){
 const data=JSON.parse(fs.readFileSync(path.join(root,'content',name+'.json'),'utf8'));
 if(language==='en')Object.assign(data,JSON.parse(fs.readFileSync(path.join(root,'content/en',name+'.json'),'utf8')));
 let output=fs.readFileSync(path.join(root,'templates',name+'.html'),'utf8');
 if(name==='publications')output=output.replace('</style>',fs.readFileSync(path.join(root,'category-heading.css'),'utf8')+'</style>');
 if(name==='contact'){
  output=output.replace('</style>',fs.readFileSync(path.join(root,'contact-layout.css'),'utf8')+'</style>');
  output=output.replace('</body>','<script>'+fs.readFileSync(path.join(root,'contact-form.js'),'utf8')+'</script></body>');
 }
 if(language==='en')output=translateUI(output).replace('lang="zh-CN"','lang="en"');
 output=output.replace(/\{\{((?:text|image|link|alt)_\d+)\}\}/g,(_,key)=>{
  if(!(key in data))throw Error(`缺少字段 ${name} ${key}`);
  let value=data[key];if(key.startsWith('image_')&&value.startsWith('/media/'))value=value.slice(1);
  return esc(value);
 });
 let imageIndex=0;
 output=output.replace(/<img\b[^>]*>/g,tag=>{
  tag=tag.replace(/src="([^"]+)"/,(_,src)=>`src="${imageVariants[src]||src}"`);
  tag=tag.replace(/\s(?:loading|decoding|fetchpriority)="[^"]*"/g,'');
  const priority=imageIndex++===0;
  return tag.replace('<img','<img decoding="async" '+(priority?'loading="eager" fetchpriority="high"':'loading="lazy"'));
 });
 const currentPage=name.startsWith('studio-')?'teaching.html':name.startsWith('research-')?'projects.html':name+'.html';
 output=output.replace(/<nav>.*?<\/nav>/s,nav=>nav.replace(/<a\b[^>]*>/g,tag=>{
  tag=tag.replace(/\sclass="active"/g,'').replace(/\saria-current="[^"]*"/g,'');
  return tag.includes(`href="${currentPage}"`)?tag.replace('>',' class="active" aria-current="page">'):tag;
 }));
 output=output.replace('</head>','<style>'+navigationStyle+'</style></head>');
 if(name==='index')output=output.replace('</head>','<style>body>header .brand,body>header nav a,body>header nav a:visited{color:#111}body>header{position:sticky;top:0;z-index:100;background:#fff}</style></head>');

 if(language==='en'){
  output=output.replace(/(href|src)="(?!https?:|mailto:|tel:|data:|#|\/)([^"]+)"/g,(_,attr,url)=>`${attr}="${/^[^/]+\.html(?:[?#]|$)/.test(url)?url:'../'+url}"`);
 }
 const zhUrl=language==='en'?'../'+name+'.html':name+'.html';
 const enUrl=language==='en'?name+'.html':'en/'+name+'.html';
 const switcher=`<span class="language-switch" role="group" aria-label="Language"><a href="${zhUrl}" lang="zh-CN" hreflang="zh-CN" ${language==='zh'?'aria-current="true"':''}>中文</a><span aria-hidden="true"> / </span><a href="${enUrl}" lang="en" hreflang="en" ${language==='en'?'aria-current="true"':''}>EN</a></span>`;
 output=output.replace('</nav>',switcher+'</nav>');
 output=output.replace('</head>',`<link rel="alternate" hreflang="zh-CN" href="${zhUrl}"><link rel="alternate" hreflang="en" href="${enUrl}"><style>.language-switch{display:inline-flex;gap:5px;align-items:center;white-space:nowrap}.language-switch a[aria-current="true"]{border-bottom:1px solid currentColor}html[lang="en"] body>header{height:auto;min-height:100px;flex-wrap:wrap;padding-top:20px;padding-bottom:20px}html[lang="en"] body>header nav{gap:14px}html[lang="en"] .footer-address{white-space:normal}html[lang="en"] h1,html[lang="en"] h2,html[lang="en"] h3{overflow-wrap:break-word}</style></head>`);
 const destination=language==='en'?path.join(dist,'en'):dist;
 fs.mkdirSync(destination,{recursive:true});
 fs.writeFileSync(path.join(destination,name+'.html'),output);
 }

}
console.log('Built 34 pages (Chinese + English)');
