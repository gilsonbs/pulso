// Executar no checkout limpo do Sites, antes de empacotar. Não acessa a rede.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {realpathSync,statSync} from 'node:fs';

const [expected,bundle] = process.argv.slice(2);
assert.match(expected||'',/^[0-9a-f]{40}$/);
const git=(...args)=>execFileSync('git',args,{encoding:'utf8'}).trim();
assert.equal(git('status','--porcelain'),'','Há alterações locais.');
const current=git('rev-parse','HEAD');
if(current===expected) {
  console.log('O código do Sites já corresponde ao commit solicitado.');
} else {
  if(bundle) {
    const file=realpathSync(bundle);
    assert.ok(statSync(file).isFile());
    assert.equal(git('bundle','list-heads',file,'HEAD'),expected+' HEAD');
    git('bundle','verify',file);
    git('fetch','--no-tags','--no-recurse-submodules',file,'HEAD');
    assert.equal(git('rev-parse','FETCH_HEAD'),expected);
  }
  git('merge-base','--is-ancestor',current,expected);
  const diff=git('diff','--name-only',current,expected,'--','.openai','drizzle');
  assert.equal(diff,'','Mudanças de hospedagem e migrações requerem revisão antes da publicação automática.');
  git('merge','--ff-only',expected);
}
assert.equal(git('rev-parse','HEAD'),expected);
assert.equal(git('status','--porcelain'),'');
console.log('Código conferido',expected);
