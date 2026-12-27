import {entrance} from './core-gate.js';
import {plaza} from './core-plaza.js';
import {administration} from './core-admin.js';
import {library} from './core-library.js';
import {teaching} from './core-academic.js';

export function buildCore(k){
  k.group('正门');entrance(k);
  k.group('圆广场');plaza(k);
  k.group('行政楼');administration(k);
  k.group('图书馆');library(k);
  teaching(k);
}
