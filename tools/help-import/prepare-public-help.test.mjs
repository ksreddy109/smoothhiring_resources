import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {preparePublicHelp,bindGroupRedirects,toCmsDocuments} from './prepare-public-help.mjs';

const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const group = space => ({route:space,title:space,is_group:true,children:[]});
function fixture() {
  const navigation = Object.fromEntries(['help','hrms','lms'].map(space => [space,{data:{space:{slug:space},navigation:[group(space)]}}]));
  navigation.help.data.navigation[0].children.push({route:'help/topic',title:'Topic',is_group:false,children:[]});
  return {schema:'smoothhiring.help-public-export.v1',navigation,pages:[{route:'/help/topic',space:'help',title:'Topic',html:'<h1 id="a">Topic</h1><video><source src="/files/v.mp4"></video>',markdown:'# Topic\n\n![demo](/files/v.mp4)',sourceSHA256:'a'.repeat(64)}]};
}
const prepare = data => {const bytes=Buffer.from(JSON.stringify(data));return preparePublicHelp(bytes,digest(bytes))};

test('keeps content, media references and navigation parent unchanged', () => {
  const f=fixture(), result=prepare(f);
  assert.equal(result.pages[0].sourceHtml,f.pages[0].html);
  assert.equal(result.pages[0].markdown,f.pages[0].markdown);
  assert.equal(result.pages[0].parent,'/help');
  assert.equal(result.groups.length,3);
});

test('rejects modified bytes, duplicate routes and incomplete navigation', () => {
  const f=fixture(), bytes=Buffer.from(JSON.stringify(f));
  assert.throws(()=>preparePublicHelp(bytes,'0'.repeat(64)),/hash mismatch/);
  f.pages.push({...f.pages[0]});
  assert.throws(()=>prepare(f),/Duplicate/);
  f.pages=[];
  assert.throws(()=>prepare(f),/missing from the export/);
});

test('binds group redirects only to captured published article paths', () => {
  const result=prepare(fixture());
  const rows=result.groups.map(group=>({route:group.route,status:200,responseSHA256:'b'.repeat(64),data:{redirect:'help/topic',status_code:301}}));
  const bytes=Buffer.from(JSON.stringify(rows));
  const bound=bindGroupRedirects(result,bytes,digest(bytes));
  assert.equal(bound.groups[0].redirect,'/help/topic');
  const docs=toCmsDocuments(bound);assert.equal(docs.length,4);assert.ok(docs.every(doc=>doc._status==='draft'));assert.equal(docs.at(-1).sourceHtml,fixture().pages[0].html);
  rows[0].data.redirect='help/not-published';
  const bad=Buffer.from(JSON.stringify(rows));
  assert.throws(()=>bindGroupRedirects(result,bad,digest(bad)),/Unverified/);
});
