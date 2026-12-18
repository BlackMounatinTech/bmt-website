import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const code = readFileSync(new URL('../education/free-guide-7c42/guide-analytics.js', import.meta.url),'utf8');
function fixture({privacy=false,slug='index',focused=true}={}) {
 let now=0; const events=[], listeners={}, docListeners={}, videoListeners={}, intervals=[];
 const heading={textContent:'First step',getBoundingClientRect:()=>({top:100,bottom:140})};
 const main={querySelectorAll:()=>[heading],getBoundingClientRect:()=>({top:50,bottom:3000})};
 const form={addEventListener:(t,f)=>docListeners['form:'+t]=f};
 const video={paused:true,ended:false,duration:100,played:{length:1,start:()=>0,end:()=>10},addEventListener:(t,f)=>videoListeners[t]=f};
 const document={visibilityState:'visible',hasFocus:()=>focused,querySelector:s=>s==='main'?main:form,querySelectorAll:()=>[video],addEventListener:(t,f)=>docListeners[t]=f,documentElement:{scrollHeight:3000}};
 const context={window:{gtag:(...args)=>events.push(args)},navigator:{globalPrivacyControl:privacy},location:{pathname:`/education/free-guide-7c42/${slug}.html`,origin:'https://blackmountaintech.ca',href:`https://blackmountaintech.ca/education/free-guide-7c42/${slug}.html`},document,performance:{now:()=>now},innerHeight:1000,scrollY:0,URL,Map,Set,addEventListener:(t,f)=>listeners[t]=f,setInterval:(f,ms)=>intervals.push([f,ms])};
 vm.runInNewContext(code,context);
 return {events,document,context,listeners,docListeners,video,videoListeners,advance(seconds){for(let i=0;i<seconds;i++){now+=1000;intervals.find(x=>x[1]===1000)?.[0]();}},flush(){intervals.find(x=>x[1]===15000)?.[0]();}};
}
const f=fixture();assert.equal(f.events.filter(e=>e[1]==='guide_chapter_view').length,1);
f.advance(10);f.flush();assert.equal(f.events.find(e=>e[1]==='guide_active_time')[2].active_seconds,10);
const count=f.events.length;f.document.visibilityState='hidden';f.advance(10);f.flush();assert.equal(f.events.length,count,'hidden tabs must not accumulate time');
f.document.visibilityState='visible';f.advance(70);f.flush();const total=f.events.filter(e=>e[1]==='guide_active_time').reduce((n,e)=>n+e[2].active_seconds,0);assert.equal(total,50,'idle reading pauses after60 seconds since interaction');
f.videoListeners.timeupdate();assert.equal(f.events.some(e=>e[1]==='guide_video_25'),false,'currentTime/seek cannot replace played ranges');
f.video.played.end=()=>50;f.videoListeners.timeupdate();f.videoListeners.timeupdate();assert.equal(f.events.filter(e=>e[1]==='guide_video_50').length,1);
f.docListeners['form:focusin']();f.docListeners['form:focusin']();assert.equal(f.events.filter(e=>e[1]==='guide_form_start').length,1);
f.docListeners['bmt:guide_interest']({detail:{status:'error',email:'private@example.com'}});assert.equal(f.events.some(e=>e[1]==='guide_opt_in_success'),false);
f.docListeners['bmt:guide_interest']({detail:{status:'success',email:'private@example.com'}});assert.equal(f.events.filter(e=>e[1]==='guide_opt_in_success').length,1);assert(!JSON.stringify(f.events).includes('private@example.com'));
assert.equal(fixture({privacy:true}).events.length,0);assert.equal(fixture({focused:false}).events.filter(e=>e[1]==='guide_active_time').length,0);
assert.equal(fixture({slug:'next-steps'}).events.filter(e=>e[1]==='guide_next_steps_reached').length,1);
const success=readFileSync(new URL('../education/free-guide-7c42/interest.js',import.meta.url),'utf8');assert(success.indexOf("if(!response.ok||!data.ok)throw")<success.indexOf("status:'success'"));
for(const name of ['index','starting-your-business','getting-your-first-customer','meeting-your-first-customer','quoting-your-first-job','completing-your-first-job','outro','next-steps']){const html=readFileSync(new URL(`../education/free-guide-7c42/${name}.html`,import.meta.url),'utf8');assert.equal((html.match(/src="\/analytics.js"/g)||[]).length,1);assert.equal((html.match(/src="guide-analytics.js"/g)||[]).length,1);}
console.log('PASS guide events, idle/hidden timing, video seeking, opt-in outcomes, privacy, and all eight page tags');
