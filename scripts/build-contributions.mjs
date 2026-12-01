import {writeFileSync,mkdirSync,renameSync,readFileSync} from 'node:fs';
import {parseCalendar} from './parse-calendar.mjs';
let weeks;
const token=process.env.GITHUB_TOKEN;
try{
const response=await fetch('https://github.com/users/cannaarryy/contributions',{headers:{'User-Agent':'Mozilla/5.0 (compatible; CanaryPortfolio/1.0)','Accept':'text/html','Accept-Language':'en-US,en;q=0.9'},signal:AbortSignal.timeout(15000)});
if(!response.ok)throw new Error('Public calendar HTTP '+response.status);
weeks=parseCalendar(await response.text());
console.log('Read public GitHub calendar: '+weeks.length+' weeks');
}catch(error){
console.warn('Public calendar unavailable:',error.message);
if(!token)throw error;
const query='query {user(login:"cannaarryy"){contributionsCollection{contributionCalendar{weeks{contributionDays{date contributionCount}}}}}}';
const res=await fetch('https://api.github.com/graphql',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({query}),signal:AbortSignal.timeout(15000)});
const result=await res.json();if(!res.ok||result.errors?.length)throw new Error('GitHub API unavailable');
weeks=result.data?.user?.contributionsCollection?.contributionCalendar?.weeks;
}
if(!Array.isArray(weeks)||weeks.length<1||weeks.length>54||weeks.some(w=>!Array.isArray(w.contributionDays)||w.contributionDays.length>7||w.contributionDays.some(d=>!Number.isInteger(d.contributionCount)||d.contributionCount<0||!/^\d{4}-\d{2}-\d{2}$/.test(d.date))))throw new Error('Invalid contribution data');
const days=weeks.flatMap((w,x)=>w.contributionDays.map(d=>({...d,x,y:new Date(d.date+'T00:00:00Z').getUTCDay()})));
const sum=days.reduce((a,d)=>a+d.contributionCount,0);const max=Math.max(1,...days.map(d=>d.contributionCount));mkdirSync('generated',{recursive:true});
function save(name,svg){const path='generated/'+name;writeFileSync(path+'.tmp',svg);renameSync(path+'.tmp',path)}
for(const light of [false,true]){const theme=light?'light':'dark',bg=light?'#f5f8fa':'#0b141b',text=light?'#244454':'#d7e8ef',edge=light?'#ccd5df':'#30434e',base=light?'#dce8e7':'#162b34';const c=['#2c726c','#4bbba5','#7ce1c9'];
const blocks=days.slice().sort((a,b)=>(a.x+a.y)-(b.x+b.y)).map(d=>{const x=120+d.x*18-d.y*9,y=150+d.x*1.6+d.y*9,h=4+Math.log1p(d.contributionCount)/Math.log1p(max)*75;const fill=d.contributionCount===0?base:c[Math.min(2,Math.floor(d.contributionCount/max*3))];return '<g><title>'+d.date+' — '+d.contributionCount+'</title><path d="M'+x+' '+(y-h)+' l9 -5 9 5 -9 5z" fill="'+fill+'"/><path d="M'+x+' '+(y-h)+' l9 5 v'+h+' l-9 -5z" fill="'+fill+'" opacity=".65"/><path d="M'+(x+9)+' '+(y-h+5)+' l9 -5 v'+h+' l-9 5z" fill="'+fill+'" opacity=".42"/></g>'}).join('');
const head='<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="330" viewBox="0 0 1200 330"><rect x="1" y="1" width="1198" height="328" rx="16" fill="'+bg+'" stroke="'+edge+'"/><g fill="'+text+'" font-family="system-ui,sans-serif"><text x="34" y="40" font-size="21">CONTRIBUTION SKYLINE · '+sum+' contributions</text><text x="34" y="65" font-size="13">GitHub calendar · '+days[0].date+' — '+days.at(-1).date+'</text></g>';
save('contributions-'+theme+'.svg',head+blocks+'</svg>');
const cells=days.map(d=>'<rect x="'+(35+d.x*21)+'" y="'+(69+d.y*21)+'" width="16" height="16" rx="3" fill="'+(d.contributionCount?c[Math.min(2,Math.floor(d.contributionCount/max*3))]:base)+'"><title>'+d.date+' — '+d.contributionCount+'</title></rect>').join('');
const route=Array.from({length:weeks.length},(_,x)=>Array.from({length:7},(_,i)=>[43+x*21,77+(x%2?6-i:i)*21])).flat().map((p,i)=>(i?'L':'M')+p.join(' ')).join(' ');
save('snake-'+theme+'.svg','<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="244" viewBox="0 0 1200 244"><rect x="1" y="1" width="1198" height="242" rx="16" fill="'+bg+'" stroke="'+edge+'"/><text x="35" y="39" fill="'+text+'" font-family="system-ui,sans-serif" font-size="20">CONTRIBUTION TRAIL</text>'+cells+'<path d="'+route+'" fill="none" stroke="#f0b976" stroke-width="5" stroke-linecap="round" stroke-dasharray="42 12000"><animate attributeName="stroke-dashoffset" from="0" to="-8500" dur="25s" repeatCount="indefinite"/></path></svg>');}

mkdirSync('data',{recursive:true});writeFileSync('data/contributions.json.tmp',JSON.stringify({source:'github',updatedAt:new Date().toISOString(),days:days.map(d=>({date:d.date,count:d.contributionCount}))},null,2)+'\n');renameSync('data/contributions.json.tmp','data/contributions.json');
for(const [file,lang] of [['README.md','es'],['README.en.md','en']]){
const current=readFileSync(file,'utf8');
const block='<picture>\n  <source media="(prefers-color-scheme: light)" srcset="generated/contributions-light.svg">\n  <img src="generated/contributions-dark.svg" width="100%" alt="GitHub contribution skyline">\n</picture>\n\n<picture>\n  <source media="(prefers-color-scheme: light)" srcset="generated/snake-light.svg">\n  <img src="generated/snake-dark.svg" width="100%" alt="Animated GitHub contribution trail">\n</picture>\n\n'+(lang==='es'?'[Calendario original de GitHub](https://github.com/cannaarryy#contribution-activity)':'[Original GitHub calendar](https://github.com/cannaarryy#contribution-activity)');
const next=current.replace(/<!-- CONTRIBUTIONS_START -->[\s\S]*?<!-- CONTRIBUTIONS_END -->/,'<!-- CONTRIBUTIONS_START -->\n'+block+'\n<!-- CONTRIBUTIONS_END -->');writeFileSync(file,next);
}
