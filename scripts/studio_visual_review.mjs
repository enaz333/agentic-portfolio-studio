// Review device-specific layout warnings in the current local source.
import {visualReviewQueue} from '../sites/personal/src/portfolio/lib/alignment.mjs';
import {model} from '../sites/personal/src/portfolio/lib/model.mjs';
import {loadLocal} from './build_portfolio.mjs';

console.log(JSON.stringify(visualReviewQueue(model(await loadLocal())), null, 2));
