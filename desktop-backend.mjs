import http from 'node:http';
import path from 'node:path';
import { readFile, stat } from 'node:fs/promises';
import { randomBytes, timingSafeEqual } from 'node:crypto';
import { runSearch } from './server/search.mjs';
import { buildLocalAnswer } from './server/agent.mjs';

// Desktop-only backend. No .env loading, remote model client or developer credentials.
const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.jpg':'image/jpeg','.png':'image/png','.json':'application/json; charset=utf-8'};
const CSP="default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self'; font-src 'self' data:; object-src 'none'; base-uri 'none'; form-action 'self'";
const headers={'X-Content-Type-Options':'nosniff','Content-Security-Policy':CSP,'Cache-Control':'no-store','Referrer-Policy':'no-referrer'};
async function bodyOf(req){let size=0;const chunks=[];for await(const chunk of req){size+=chunk.length;if(size>800000)throw new Error('请求内容过长');chunks.push(chunk);}return JSON.parse(Buffer.concat(chunks).toString('utf8')||'{}');}
function json(res,status,data){res.writeHead(status,{...headers,'Content-Type':'application/json; charset=utf-8'});res.end(JSON.stringify(data));}
const sse=(res,event,data)=>{if(!res.destroyed)res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);};
export async function startDesktopBackend(publicRoot){
  const token=randomBytes(32).toString('hex');
  const server=http.createServer(async(req,res)=>{
    const supplied=Buffer.from(String(req.headers['x-stepwise-session']||'')),expected=Buffer.from(token);
    if(supplied.length!==expected.length||!timingSafeEqual(supplied,expected))return json(res,403,{error:'请求未授权'});
    try{
      const url=new URL(req.url,'http://127.0.0.1');
      if(url.pathname==='/api/health'&&req.method==='GET')return json(res,200,{ok:true,app:'拾阶',desktop:true,capabilities:{search:true,localTutor:true,remoteTutor:false}});
      if(url.pathname==='/api/search'&&req.method==='POST'){
        const b=await bodyOf(req),query=String(b.query||'').trim().slice(0,240);if(!query)return json(res,400,{error:'请输入检索内容'});
        const provider=['jina','wikipedia','local'].includes(b.provider)?b.provider:'public';
        const result=await runSearch({query,limit:Math.max(1,Math.min(Number(b.limit)||5,8)),provider});
        const {errors:_errors,...safe}=result;
        return json(res,200,{...safe,query});
      }
      if(url.pathname==='/api/chat'&&req.method==='POST'){
        const b=await bodyOf(req),messages=Array.isArray(b.messages)?b.messages.slice(-12):[];
        if(!messages.length)return json(res,400,{error:'缺少对话内容'});
        res.writeHead(200,{...headers,'Content-Type':'text/event-stream; charset=utf-8'});
        let sources=[],search=null;
        if(b.web!==false){sse(res,'status',{stage:'searching',message:'正在检索公开资料…'});const query=String([...messages].reverse().find(m=>m.role==='user')?.content||'').slice(0,240);search=await runSearch({query,limit:4,provider:'public'});sources=search.results;}
        sse(res,'meta',{sources,search:search?{provider:search.provider,degraded:search.degraded,note:search.note}:null});
        sse(res,'notice',{message:'本地学习辅导：依据内置课程与检索资料整理，不连接远程回答服务。'});
        const answer=buildLocalAnswer({messages,context:b.context&&typeof b.context==='object'?b.context:{},sources});
        for(const text of answer.match(/[\s\S]{1,80}/g)||[]){if(res.destroyed)break;sse(res,'delta',{text});}
        sse(res,'done',{ok:true});return res.end();
      }
      if(url.pathname.startsWith('/api/'))return json(res,404,{error:'接口不存在'});
      if(!['GET','HEAD'].includes(req.method))return json(res,405,{error:'请求方法不支持'});
      const file=path.resolve(publicRoot,'.'+decodeURIComponent(url.pathname==='/'?'/index.html':url.pathname));
      if(!file.startsWith(publicRoot+path.sep))return json(res,403,{error:'禁止访问'});
      const info=await stat(file);if(!info.isFile())return json(res,404,{error:'文件不存在'});
      const content=await readFile(file);res.writeHead(200,{...headers,'Content-Type':MIME[path.extname(file)]||'application/octet-stream'});res.end(req.method==='HEAD'?undefined:content);
    }catch{if(!res.headersSent)json(res,500,{error:'请求未完成，请重试'});else res.end();}
  });
  await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve);});
  return {origin:`http://127.0.0.1:${server.address().port}`,token,close:()=>new Promise(resolve=>{server.closeAllConnections();server.close(resolve);})};
}
