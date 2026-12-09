import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import test from 'node:test'
import { normalizeLexicalState, lexicalStateHooks } from './lexical-state.ts'
const require = createRequire(import.meta.url)
const { createEditor } = createRequire(require.resolve('@payloadcms/richtext-lexical'))('lexical')
const blank = () => ({ root: { type: 'root', version: 1, children: [], format: '', indent: 0, direction: null } })
test('installed Lexical rejects the legacy empty root', () => {
 const editor = createEditor({ onError: (error: Error) => { throw error } })
 assert.throws(() => editor.setEditorState(editor.parseEditorState(blank())), /empty|38/)
})
test('plain empty roots become the supported optional null', () => assert.equal(normalizeLexicalState(blank()), null))
test('normalization never mutates imported source', () => {
 const input=blank(),original=structuredClone(input);normalizeLexicalState(input);assert.deepEqual(input,original)
})
test('existing nulls and valid blank paragraphs stay unchanged', () => {
 for(const input of [null,undefined,{root:{...blank().root,children:[{type:'paragraph',version:1,children:[]}]}}])assert.equal(normalizeLexicalState(input),input)
})
test('nonempty text, links and source anchors stay untouched', () => {
 const input={root:{...blank().root,children:[{type:'paragraph',version:1,$:{shWebsite:{id:'original-anchor'}},children:[{type:'text',text:'Keep this content'},{type:'link',fields:{url:'/pricing'},children:[{type:'text',text:'Pricing'}]}]}]}};assert.equal(normalizeLexicalState(input),input)
})
test('metadata-bearing empty roots keep metadata in a valid native state', () => {
 const input={root:{...blank().root,$:{shWebsite:{id:'original-anchor'}}}},output=normalizeLexicalState(input);assert.deepEqual(output.root.$,input.root.$)
 const editor=createEditor({onError:(error:Error)=>{throw error}});assert.doesNotThrow(()=>editor.setEditorState(editor.parseEditorState(output)))
})
test('reads, validated writes and draft writes share the same boundary', () => {
 for(const hooks of Object.values(lexicalStateHooks()))assert.equal(hooks[0]({value:blank()} as any),null)
})
