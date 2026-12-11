import {McpServer} from '@modelcontextprotocol/server';
import {z} from 'zod';
import schema from './render-schema.json' with {type:'json'};

// Fixed destination: the caller cannot redirect an API key to an arbitrary host.
export function createServer({apiKey=process.env.MARDOCS_API_KEY,fetchImpl=fetch}={}){
 const server=new McpServer({name:'mardocs',version:'0.1.0'});
 const inputSchema=z.fromJSONSchema(schema).superRefine((input,ctx)=>{
  if(Number(!!input.markdown)+Number(!!input.html)!==1)ctx.addIssue({code:'custom',message:'Supply exactly one of markdown or html.'});
 });
 server.registerTool('render_pdf',{
  title:'Generate a PDF',description:'Generate a branded PDF from Markdown or sanitized HTML. Markdown supports chart JSON fences, Mermaid, math and callouts. Optional cover and table of contents. Returns a download URL that expires in 24 hours. Successful renders count toward your plan. Do not retry failed or timed-out renders automatically.',
  inputSchema,annotations:{readOnlyHint:false,destructiveHint:false,idempotentHint:false,openWorldHint:true},
 },async input=>{
  if(!apiKey)return{isError:true,content:[{type:'text',text:'Set MARDOCS_API_KEY in this MCP server’s environment. Create a key at https://mardocs.co/dashboard#keys.'}]};
  try{
   const response=await fetchImpl('https://mardocs.co/api/v1/render',{method:'POST',redirect:'error',headers:{Authorization:`Bearer ${apiKey}`,'Content-Type':'application/json'},body:JSON.stringify({...input,response:'url'}),signal:AbortSignal.timeout(60000)});
   const result=await response.json();
   if(!response.ok)return{isError:true,content:[{type:'text',text:JSON.stringify({error:result.error,status:response.status,retry_after:response.headers.get('retry-after')})}]};
   return{content:[{type:'text',text:JSON.stringify(result)}],structuredContent:result};
  }catch{return{isError:true,content:[{type:'text',text:'Unable to reach mardocs or the request timed out. Check request activity before retrying; the PDF may have been generated.'}]};}
 });
 return server;
}
