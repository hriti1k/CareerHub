const bridge="onmessage = event => {\n  if (event.source !== parent || !event.ports[0]) return\n  const port = event.ports[0]\n  const url = URL.createObjectURL(new Blob([event.data], {type:'text/javascript'}))\n  const worker = new Worker(url)\n  function done(result) {\n    worker.terminate()\n    URL.revokeObjectURL(url)\n    port.postMessage(result)\n    port.close()\n  }\n  worker.onmessage = e => done({output:String(e.data).slice(0,4096)})\n  worker.onerror = e => {\n    e.preventDefault()\n    done({error:e.message,line:e.lineno-1})\n  }\n  setTimeout(()=>done({error:'Time limit exceeded (2 seconds). Check loops and recursion.'}),2000)\n}"

// The iframe has an opaque origin. Only this static bridge is allowed by the CSP hash.
// Learner code is passed through a MessageChannel to a disposable, network-disabled worker.
export function workerSource(code,input){
  const env=`const __out=[], require=name=>{if(name!=='fs')throw Error('Only fs.readFileSync(0) is available');return {readFileSync:()=>${JSON.stringify(input)}}},console={log:(...args)=>{if(__out.length>100)throw Error('Too much output');__out.push(args.join(' '))}},process={stdout:{write:x=>console.log(x)}};\n`
  return env+code+'\n;postMessage(__out.join("\\n").slice(0,4096))'
}
function localRun(code,input){
  return new Promise(resolve=>{
    const frame=document.createElement('iframe')
    frame.hidden=true
    frame.setAttribute('sandbox','allow-scripts')
    const channel=new MessageChannel()
    const timer=setTimeout(()=>end({error:'Browser sandbox did not respond. Reload and retry.'}),5000)
    function end(result){
      clearTimeout(timer)
      frame.remove()
      channel.port1.close()
      resolve(result)
    }
    channel.port1.onmessage=e=>end(e.data)
    frame.onload=()=>frame.contentWindow.postMessage(workerSource(code,input),'*',[channel.port2])
    frame.srcdoc=`<!doctype html><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'sha256-LopzfrzxUOcxxKH+CGyPWl1VBVwoxNdCHzFj52SolL0='; worker-src blob:; connect-src 'none'"><script>${bridge}</script>`
    document.body.append(frame)
  })
}
export function diagnosticLine(message){
  const match=message.match(/(?:\.(?:java|cpp|cc|c|js|py)|<stdin>|<source>|<source code>):(\d+)|\bline\s+(\d+)/i)
  return match?Number(match[1]||match[2]):0
}
export async function evaluateCase(code,input,language){
  if(language===0)return localRun(code,input)
  const response=await fetch('/api/compile',{method:'POST',headers:{'Content-Type':'application/json','X-CareerHub':'1'},
    body:JSON.stringify({code,input,language}),signal:AbortSignal.timeout(27000)})
  if(!response.ok)throw Error(response.status===429?'Compiler rate limited. Please retry in a minute.':'Compiler service unavailable. Retry later or switch to local JavaScript.')
  const result=await response.json()
  if(result.error)result.line=diagnosticLine(result.error)
  return result
}
