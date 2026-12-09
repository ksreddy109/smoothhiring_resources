/** Producer-only SDK transport. Root's fixed-role STS broker keeps its basic CLI call. */
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {pipeline} from 'node:stream/promises';
import {S3Client,GetObjectCommand,PutObjectCommand} from '@aws-sdk/client-s3';
import {CodePipelineClient,GetPipelineCommand,GetPipelineExecutionCommand,ListPipelineExecutionsCommand,StartPipelineExecutionCommand} from '@aws-sdk/client-codepipeline';
import {STSClient,GetCallerIdentityCommand} from '@aws-sdk/client-sts';
const BUCKET='smoothhiring-codepipeline-artifacts-507071832009';
const PIPELINE='smoothhiring-website-production';
const ROLE='arn:aws:iam::507071832009:role/cms-production-snapshot-producer';
const DIRECTORY='/run/smoothhiring-cms-producer';
function requireValue(ok,reason){if(!ok)throw Error(reason);}
export function parseSession(text,metadata,now=Date.now()/1000){
 requireValue(metadata.version==='cms-producer-session.v1'&&metadata.roleArn===ROLE&&metadata.expiresAt>now+30,'SCOPED_SESSION_EXPIRED');
 const lines=text.trim().split(/\r?\n/);requireValue(lines.shift()==='[cms-production-producer]','SCOPED_PROFILE_REQUIRED');
 const fields={};for(const line of lines){const m=/^(aws_access_key_id|aws_secret_access_key|aws_session_token)=([^\r\n]+)$/.exec(line);requireValue(m&&!Object.hasOwn(fields,m[1]),'INVALID_SESSION_FILE');fields[m[1]]=m[2];}
 requireValue(/^ASIA[A-Z0-9]{16}$/.test(fields.aws_access_key_id||'')&&(fields.aws_secret_access_key||'').length===40&&(fields.aws_session_token||'').length>=16,'SHORT_SESSION_REQUIRED');
 return {accessKeyId:fields.aws_access_key_id,secretAccessKey:fields.aws_secret_access_key,sessionToken:fields.aws_session_token,expiration:new Date(metadata.expiresAt*1000)};
}
export function translate(args){
 const [service,operation,...rest]=args,flags={},positional=[];
 for(let i=0;i<rest.length;i++){const key=rest[i];if(key.startsWith('--')){requireValue(i+1<rest.length&&!rest[i+1].startsWith('--')&&!Object.hasOwn(flags,key),'INVALID_SDK_ARGUMENT');flags[key]=rest[++i];}else positional.push(key);}
 const allowed=(names,count=0)=>requireValue(Object.keys(flags).every(k=>names.includes(k))&&positional.length===count,'UNSUPPORTED_SDK_ARGUMENT');
 const exactPipeline=()=>requireValue(flags['--name']===PIPELINE||flags['--pipeline-name']===PIPELINE,'WRONG_PIPELINE');
 if(service==='sts'&&operation==='get-caller-identity'){allowed([]);return {service,Command:GetCallerIdentityCommand,input:{}};}
 if(service==='codepipeline'){
  if(operation==='get-pipeline'){allowed(['--name']);exactPipeline();return {service,Command:GetPipelineCommand,input:{name:PIPELINE}};}
  if(operation==='get-pipeline-execution'){allowed(['--pipeline-name','--pipeline-execution-id']);exactPipeline();requireValue(flags['--pipeline-execution-id'],'EXECUTION_REQUIRED');return {service,Command:GetPipelineExecutionCommand,input:{pipelineName:PIPELINE,pipelineExecutionId:flags['--pipeline-execution-id']}};}
  if(operation==='list-pipeline-executions'){allowed(['--pipeline-name','--max-results']);exactPipeline();requireValue(flags['--max-results']==='20','BOUNDED_EXECUTION_LIST_REQUIRED');return {service,Command:ListPipelineExecutionsCommand,input:{pipelineName:PIPELINE,maxResults:20}};}
  if(operation==='start-pipeline-execution'){
   allowed(['--cli-input-json']);const input=JSON.parse(flags['--cli-input-json']);requireValue(input.name===PIPELINE&&/^[a-f0-9]{64}$/.test(input.clientRequestToken||'')&&Object.keys(input).every(k=>['name','clientRequestToken','sourceRevisions'].includes(k)),'PINNED_START_REQUIRED');
   requireValue(input.sourceRevisions?.length===2&&input.sourceRevisions.some(x=>x.revisionType==='COMMIT_ID'&&/^[a-f0-9]{40}$/.test(x.revisionValue||''))&&input.sourceRevisions.some(x=>x.revisionType==='S3_OBJECT_VERSION_ID'&&/^[A-Za-z0-9._-]+$/.test(x.revisionValue||'')),'TWO_SOURCE_PINS_REQUIRED');return {service,Command:StartPipelineExecutionCommand,input};
  }
 }
 if(service==='s3api'){
  requireValue(flags['--bucket']===BUCKET&&/^(production-website-(snapshots|readers)\/|production-website-state\/(current|approved-source)\.json$)/.test(flags['--key']||'')&&!flags['--key'].split('/').includes('..'),'SCOPED_OBJECT_REQUIRED');
  if(operation==='get-object'){allowed(['--bucket','--key','--version-id'],1);return {service,Command:GetObjectCommand,input:{Bucket:BUCKET,Key:flags['--key'],...(flags['--version-id']?{VersionId:flags['--version-id']}:{})},outputFile:positional[0]};}
  if(operation==='put-object'){
   allowed(['--bucket','--key','--body','--if-none-match','--content-type','--server-side-encryption']);requireValue(flags['--server-side-encryption']==='AES256'&&flags['--body']&&['application/json','application/zip'].includes(flags['--content-type']),'SCOPED_UPLOAD_REQUIRED');
   const immutable=flags['--key'].startsWith('production-website-snapshots/native/');requireValue((immutable&&flags['--if-none-match']==='*')||(!immutable&&flags['--key']==='production-website-snapshots/pipeline-input/current.zip'&&!flags['--if-none-match']),'IMMUTABLE_UPLOAD_REQUIRED');
   return {service,Command:PutObjectCommand,input:{Bucket:BUCKET,Key:flags['--key'],ServerSideEncryption:'AES256',ContentType:flags['--content-type'],...(immutable?{IfNoneMatch:'*'}:{})},bodyFile:flags['--body']};
  }
 }
 throw Error('UNSUPPORTED_SDK_OPERATION');
}
export async function execute(args,clients){
 const request=translate(args);if(request.bodyFile){const stat=fs.statSync(request.bodyFile);requireValue(stat.isFile()&&stat.size<=64_000_000,'BOUNDED_OBJECT_REQUIRED');request.input.Body=fs.createReadStream(request.bodyFile);request.input.ContentLength=stat.size;}
 const result=await clients[request.service].send(new request.Command(request.input));
 if(request.outputFile){requireValue(result.Body,'OBJECT_BODY_REQUIRED');await pipeline(result.Body,fs.createWriteStream(request.outputFile,{mode:0o600}));delete result.Body;}
 delete result.$metadata;return result;
}
export async function main(args){
 requireValue(process.env.AWS_EC2_METADATA_DISABLED==='true','IMDS_DISABLED_REQUIRED');
 const credentials=async()=>parseSession(fs.readFileSync(path.join(DIRECTORY,'credentials'),'utf8'),JSON.parse(fs.readFileSync(path.join(DIRECTORY,'expiration.json'),'utf8')));
 const config={region:'us-east-1',credentials,maxAttempts:3,requestHandler:{connectionTimeout:5000,requestTimeout:30000}};
 const clients={s3api:new S3Client(config),codepipeline:new CodePipelineClient(config),sts:new STSClient(config)};
 try{return await execute(args,clients);}finally{for(const client of Object.values(clients))client.destroy();}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 try{console.log(JSON.stringify(await main(process.argv.slice(2))));}
 catch(error){console.error(JSON.stringify({state:'SDK_OPERATION_FAILED',errorType:error.name||'Error',httpStatus:error.$metadata?.httpStatusCode??null}));process.exitCode=1;}
}
