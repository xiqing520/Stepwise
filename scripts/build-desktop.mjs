import { build } from 'esbuild';
import { readFile, writeFile, mkdir, cp, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const output=path.join(root,'dist/desktop-app');
process.env.ELECTRON_BUILDER_CACHE=path.join(process.env.TEMP||process.env.TMP||root,'stepwise-eb-cache');
await mkdir(process.env.ELECTRON_BUILDER_CACHE,{recursive:true});
await mkdir(output,{recursive:true});
const runtime=await build({entryPoints:[path.join(root,'desktop-backend.mjs')],bundle:true,platform:'node',format:'cjs',minify:true,write:false,treeShaking:true,define:{'process.env.TAVILY_API_KEY':'undefined','process.env.SERPER_API_KEY':'undefined','process.env.BING_SEARCH_KEY':'undefined','process.env.SEARXNG_URL':'undefined'}});
await writeFile(path.join(root,'desktop-runtime.cjs'),runtime.outputFiles[0].text);
await cp(path.join(root,'desktop-main.cjs'),path.join(output,'desktop-main.cjs'));
await cp(path.join(root,'desktop-preload.cjs'),path.join(output,'desktop-preload.cjs'));
await cp(path.join(root,'desktop-runtime.cjs'),path.join(output,'desktop-runtime.cjs'));
// Copy a strict allowlist, never the project, .env, history, profiles or test data.
await mkdir(path.join(output,'public'),{recursive:true});
await cp(path.join(root,'public/index.html'),path.join(output,'public/index.html'));
await cp(path.join(root,'public/assets'),path.join(output,'public/assets'),{recursive:true});
await cp(path.join(root,'public/vendor'),path.join(output,'public/vendor'),{recursive:true});
await mkdir(path.join(output,'public/js'),{recursive:true});
await build({entryPoints:[path.join(root,'public/js/app.js')],bundle:true,platform:'browser',format:'esm',target:'es2022',minify:true,outfile:path.join(output,'public/js/app.js'),legalComments:'eof'});
await build({entryPoints:[path.join(root,'public/styles.css')],bundle:true,minify:true,outfile:path.join(output,'public/styles.css')});
const original=JSON.parse(await readFile(path.join(root,'package.json'),'utf8'));
await writeFile(path.join(output,'package.json'),JSON.stringify({name:'stepwise-desktop',productName:'拾阶',version:original.version,description:'拾阶 · 九科学习工作台',main:'desktop-main.cjs',author:'Stepwise',license:'MIT'},null,2));
// Scan only generated application files. It is safe to print paths, never matching values.
const banned=/(?:\.env(?:\.|$)|\.log$|\.map$|backup|playwright|chrome-run|MEMORY\.md|SOUL\.md)/i;
let fileCount=0;
async function audit(dir){for(const f of await readdir(dir,{withFileTypes:true})){const file=path.join(dir,f.name),relative=path.relative(output,file);if(banned.test(relative))throw new Error(`Excluded file present: ${relative}`);if(f.isDirectory())await audit(file);else{fileCount++;if(/\.(?:js|cjs|html|json)$/.test(file)){const text=await readFile(file,'utf8');if(/(?:sk-[A-Za-z0-9]{25,}|Bearer\s+[A-Za-z0-9_\-.]{40,})/.test(text))throw new Error(`Potential secret in ${relative}`);}}}}
await audit(output);
console.log(`Desktop staging passed: ${fileCount} allowlisted files; no private config copied.`);
if(!process.argv.includes('--stage-only')){
  const builder=await import('electron-builder');
  const version=JSON.parse(await readFile(path.join(root,'node_modules/electron/package.json'),'utf8')).version;
  const files=['desktop-main.cjs','desktop-preload.cjs','desktop-runtime.cjs','public/**/*','package.json'];
  const buildDir=path.join(root,`dist/stepwise-v${original.version}-build`);
  const config={appId:'cn.stepwise.learning',productName:'拾阶',electronVersion:version,electronDist:path.join(root,'node_modules/electron/dist'),directories:{app:output,output:buildDir},asar:true,npmRebuild:false,artifactName:`Stepwise-v${original.version}-win-x64.\${ext}`,files,win:{target:[{target:'zip',arch:['x64']}],executableName:'Stepwise',signAndEditExecutable:false},toolsets:undefined};
  const artifacts=await builder.build({projectDir:output,targets:builder.Platform.WINDOWS.createTarget(['zip'],builder.Arch.x64),config,publish:'never'});
  console.log(`Desktop package: ${artifacts.filter(f=>f.endsWith('.exe')).join(', ')}`);
}
