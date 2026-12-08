import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
const exec = promisify(execFile);
const model = 'gemini-3.5-flash-lite';
const schema = `Return only valid JSON: {"summary":"one short paragraph","commitments":[{"title":"short action","person":"full name or empty","type":"mine or waiting","due":"human date or empty","note":"supporting detail"}]}. Extract promises, requests, tasks and meaningful dates. Do not invent commitments. Return an empty array if none are explicit.`;
async function gemini(parts) {
 const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {method:'POST',headers:{'x-goog-api-key':process.env.GOOGLE_API_KEY,'Content-Type':'application/json'},body:JSON.stringify({contents:[{parts}],generationConfig:{responseMimeType:'application/json',temperature:0.1},signal:AbortSignal.timeout(90000)})});
 const data = await r.json();
 if (!r.ok) throw new Error(data.error?.message || 'AI service unavailable');
 const text = data.candidates?.[0]?.content?.parts?.map(p=>p.text||'').join('') || '';
 return JSON.parse(text.replace(/^```json\s*|\s*```$/g,''));
}
export async function analyze({text='',attachments=[]}) {
 const parts = [{text:`${schema}\n\nAnalyze this personal note. Summarize handwriting or visual content before extracting commitments. Preserve the original meaning.\n\nUser text: ${text}`}];
 for(const a of attachments) parts.push({inline_data:{mime_type:a.type,data:a.data}});
 return gemini(parts);
}
export async function transcribe({data,type}) {
 const input=`/tmp/aura-relay-${process.pid}-${Date.now()}`;
 const output=input+'.wav';
 const {writeFile,unlink}=await import('node:fs/promises');
 await writeFile(input,Buffer.from(data,'base64'));
 try {
  await exec('ffmpeg',['-y','-loglevel','error','-i',input,'-ar','16000','-ac','1',output],{timeout:120000});
  const {stdout}=await exec('/mnt/bigdata/projects/voice/whisper.cpp/build/bin/whisper-cli',['-m','/mnt/bigdata/projects/voice/whisper.cpp/models/ggml-small.bin','-f',output,'-nt'],{timeout:180000,maxBuffer:1024*1024*10});
  return stdout.trim();
 } finally { await Promise.all([unlink(input).catch(()=>{}),unlink(output).catch(()=>{})]); }
}
