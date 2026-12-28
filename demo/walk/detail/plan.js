import base from '../../.work/layout.json' with {type:'json'};
import {makeKit} from './kit.js';
import {buildCore} from './core.js';
import {buildLife} from './life.js';
import {buildGrounds} from './grounds.js';
import {residential} from './residential.js';
import {eastArts} from './east-arts.js';
import {eastGarden} from './east-garden.js';
import {scienceParks} from './science-parks.js';

const {api:k,finish}=makeKit(base);
// Each district is built once, without WebGL or DOM dependencies.
buildCore(k);
buildLife(k);
const trees=buildGrounds(k,base.boundary);
residential(k,trees);
scienceParks(k,trees);
eastArts(k);
eastGarden(k,trees);
export const plan=finish();
plan.trees=trees;
export const {layout,lifts}=plan;
