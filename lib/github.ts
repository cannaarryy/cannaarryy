import raw from '../data/contributions.json';import {z} from 'zod';import {sampleDays} from './skyline';
const schema=z.object({source:z.literal('github'),updatedAt:z.string(),days:z.array(z.object({date:z.string(),count:z.number().int().nonnegative()})).min(300).max(378)});
export async function getGitHub(){const data=schema.safeParse(raw);if(data.success)return data.data;return {source:'sample' as const,updatedAt:null,days:sampleDays()};}
