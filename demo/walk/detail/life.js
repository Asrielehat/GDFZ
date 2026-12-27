import {field} from './life-field.js';
import {residences} from './life-dorm.js';
import {canteen} from './life-canteen.js';
import {gymnasium} from './life-gym.js';
import {auditorium} from './life-hall.js';

export function buildLife(k){
  k.group('athletics');
  field(k);
  k.group('residences');
  residences(k);
  k.group('canteen');
  canteen(k);
  k.group('gymnasium');
  gymnasium(k);
  k.group('hall');
  auditorium(k);
}
