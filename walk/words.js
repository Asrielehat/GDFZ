const phrases = [
  '傻逼','傻比','傻b','煞笔','傻叉','傻吊','蠢货','白痴','脑残','智障',
  '妈的','他妈','她妈','尼玛','你妈','草泥马','卧槽','我操','我草','妈逼',
  '你妈逼','妈卖批','狗日','狗逼','贱人','婊子','混蛋','王八蛋','滚蛋','去死',
  '鸡巴','阴茎','阴道','做爱','约炮','色情','操你','艹你','草你','日你','干你娘',
  '操你妈','草你妈','妈了个逼','去死吧','滚蛋吧','狗东西','杂种',
  'shabi','cnm','nmsl','wocao','nimabi','caonima',
  '台独','港独','藏独','疆独','东突','法轮','法轮功','六四','六四事件',
  '天安门事件','反共','颠覆国家','分裂国家','颜色革命','新疆独立','西藏独立',
  '台湾独立','香港独立','一中一台','两个中国','台独分子','港独分子'
];
const words = [
  'fuck','shit','bitch','asshole','bastard','dick','pussy','cunt','nigger','faggot'
];

function fold(str){
  return String(str || '').normalize('NFKC').toLowerCase().replace(/[\s\p{P}\p{S}_]+/gu, '');
}

export function blocked(str){
  const raw = String(str || '').normalize('NFKC').toLowerCase();
  const text = fold(raw);
  if(!text) return false;
  if(phrases.some(word => text.includes(fold(word)))) return true;
  const spaced = raw.replace(/[\p{P}\p{S}_]+/gu, ' ');
  return words.some(word => new RegExp('(?:^|[^a-z])' + word + '(?:[^a-z]|$)').test(spaced));
}
