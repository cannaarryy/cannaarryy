export function parseCalendar(html){
const attr=(tag,name)=>{const m=tag.match(new RegExp('(?:^|\\s)'+name+'\\s*=\\s*["\\\']([^"\\\']*)["\\\']','i'));return m?.[1]};
const tips=new Map();for(const m of html.matchAll(/<tool-tip\b([^>]*)>([\s\S]*?)<\/tool-tip>/gi)){const id=attr(m[1],'for');const text=m[2].replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();const c=text.match(/^(No|[\d,]+)\s+contributions?\b/i);if(id&&c)tips.set(id,c[1].toLowerCase()==='no'?0:Number(c[1].replace(/,/g,'')));}
const dates=new Map();for(const m of html.matchAll(/<td\b([^>]*)>/gi)){const tag=m[1],date=attr(tag,'data-date'),id=attr(tag,'id');if(!date||!/^\d{4}-\d{2}-\d{2}$/.test(date))continue;const count=attr(tag,'data-count');const n=count!==undefined?Number(count):tips.get(id);if(Number.isInteger(n)&&n>=0)dates.set(date,n);}
const days=[...dates].sort(([a],[b])=>a.localeCompare(b)).map(([date,contributionCount])=>({date,contributionCount}));if(days.length<300||days.length>378)throw new Error('Incomplete or unexpected public calendar ('+days.length+' days)');
const weeks=[];for(const d of days){if(!weeks.length||new Date(d.date+'T00:00:00Z').getUTCDay()===0)weeks.push({contributionDays:[]});weeks.at(-1).contributionDays.push(d)}return weeks;
}
