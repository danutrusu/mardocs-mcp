import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Client} from '@modelcontextprotocol/client';
import {InMemoryTransport} from '@modelcontextprotocol/server';
import {StdioClientTransport} from '@modelcontextprotocol/client/stdio';
import {createServer} from '../src/server.js';
async function connect(options){
 const server=createServer(options),client=new Client({name:'test',version:'1.0.0'});
 const [a,b]=InMemoryTransport.createLinkedPair();await server.connect(a);await client.connect(b);
 return{client,close:async()=>{await client.close();await server.close();}};
}
test('MCP protocol advertises schema, validates input and generates URL with all options',async()=>{
 let calls=0;
 const c=await connect({apiKey:'fixture-secret',fetchImpl:async(url,options)=>{
  calls++;assert.equal(url,'https://mardocs.co/api/v1/render');assert.equal(options.headers.Authorization,'Bearer fixture-secret');assert.equal(options.redirect,'error');
  const body=JSON.parse(options.body);assert.equal(body.response,'url');assert.equal(body.cover.title,'A report');assert.equal(body.toc,true);assert.equal(body.theme,'creative');assert.equal(body.layout,true);
  return Response.json({url:'https://mardocs.co/d/example.pdf',page_count:3,bytes:20000,warnings:[]});
 }});
 try{
  const list=await c.client.listTools();assert.equal(list.tools[0].name,'render_pdf');assert.ok(list.tools[0].inputSchema.properties.html);
  for(const args of [{},{markdown:'text',html:'<p>text</p>'},{markdown:'text',response:'binary'},{markdown:'text',theme:'unknown'}]){
   const result=await c.client.callTool({name:'render_pdf',arguments:args});assert.equal(result.isError,true);
  }
  assert.equal(calls,0);
  const result=await c.client.callTool({name:'render_pdf',arguments:{markdown:'# Hello',theme:'creative',cover:{title:'A report'},toc:true,layout:true}});
  assert.equal(result.isError,undefined);assert.equal(result.structuredContent.page_count,3);assert.equal(calls,1);
 }finally{await c.close();}
});
test('missing keys and API errors are actionable without leaking keys or retrying',async()=>{
 for(const mode of ['missing','rate','network']){
  let calls=0;const c=await connect({apiKey:mode==='missing'?'':'secret-never-print',fetchImpl:async()=>{calls++;if(mode==='network')throw Error('secret-never-print');return Response.json({error:{code:'RATE_LIMITED',message:'Slow down'}},{status:429,headers:{'retry-after':'60'}});}});
  try{const result=await c.client.callTool({name:'render_pdf',arguments:{html:'<h1>Hello</h1>'}});assert.equal(result.isError,true);assert.ok(!JSON.stringify(result).includes('secret-never-print'));assert.equal(calls,mode==='missing'?0:1);if(mode==='rate')assert.equal(JSON.parse(result.content[0].text).retry_after,'60');}finally{await c.close();}
 }
});
test('npx entry point speaks stdio without stdout log pollution',async()=>{
 const client=new Client({name:'stdio-test',version:'1.0.0'}),transport=new StdioClientTransport({command:process.execPath,args:['src/cli.js'],env:{...process.env,MARDOCS_API_KEY:''}});
 try{await client.connect(transport);assert.equal((await client.listTools()).tools[0].name,'render_pdf');const result=await client.callTool({name:'render_pdf',arguments:{markdown:'# Hello'}});assert.equal(result.isError,true);}finally{await client.close();}
});
