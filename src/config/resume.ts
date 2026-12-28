import { leaves } from './journal';
import { PORTFOLIO_OWNER as owner } from './portfolio';

export const projects=leaves.filter(page=>page.project);
export const profile=leaves.slice(1).filter(page=>!page.project);
const resume=[owner.name,owner.role,owner.email,...profile.flatMap(p=>[p.title,...p.paragraphs])].join('\n\n');
export const resumeUrl='data:text/plain;charset=utf-8,'+encodeURIComponent(resume);
