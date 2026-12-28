// Restore the v1 protocol in a disposable loopback test folder. The archive
// is self-contained through the reverse of the optional relay patch.
import {existsSync,mkdirSync,copyFileSync,writeFileSync,readFileSync} from 'node:fs';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {execFileSync,spawnSync} from 'node:child_process';
export const base='71896c3';
export function prepareV1(folder){
  for(const sub of ['walk','server'])mkdirSync(join(folder,sub),{recursive:true});
  const files=['walk/profile.js','walk/protocol.js','walk/words.js','walk/admin.js','server/campus.mjs'];
  const local=['-c','safe.directory='+process.cwd().replaceAll('\\','/')];
  const read=file=>readFileSync(file,'utf8').replaceAll('\r\n','\n');
  const history=!process.argv.includes('--from-patch')&&existsSync('.git')&&
    spawnSync('git',[...local,'cat-file','-e',base+'^{commit}'],{windowsHide:true}).status===0;
  if(history){
    for(const file of files){
      const bytes=execFileSync('git',[...local,'show',base+':'+file],{windowsHide:true});
      writeFileSync(join(folder,file),bytes);
    }
  }else{
    for(const file of files)writeFileSync(join(folder,file),read(file));
    const opts={cwd:folder,windowsHide:true};
    execFileSync('git',['init','--quiet'],opts);
    const input=read('optional/portrait-relay.patch');
    execFileSync('git',['apply','--reverse','--include=walk/profile.js','--include=walk/protocol.js',
      '--include=server/campus.mjs','-'],{...opts,input});
  }
  const digest=createHash('sha256');
  for(const file of files)digest.update(file+'\0'+read(join(folder,file))+'\0');
  assert.equal(digest.digest('hex'),'d70638904a75ce77ced813661da9e50776d2764a0b3b30e3e547626bcd3733eb','v1 source integrity');
  console.log('Verified original v1 sources from',history?'local Git':'local patch');
  writeFileSync(join(folder,'package.json'),'{"type":"module"}');
  copyFileSync('GDFZ_walk.html',join(folder,'GDFZ_walk.html'));
  return history;
}
