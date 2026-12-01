export type Day={date:string;count:number};export function sampleDays():Day[]{return Array.from({length:364},(_,i)=>({date:'sample-'+(i+1),count:((i*73+19)%31<12)?0:(i*17+7)%12+1}));}
export function heightFor(count:number){return 0.12+Math.log1p(Math.max(0,count))*0.72;}
