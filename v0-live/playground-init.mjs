import {mountPlayground} from './playground/playground.mjs?v=scroll-fix';
import {connectV5Handoff} from './playground/v5-handoff.mjs?v=scroll-fix';
const section=document.querySelector('#services');
const playground=mountPlayground(section);
connectV5Handoff(document.querySelector('#big-statement'),section,playground);
