import {ask,validBody,limiter} from '../server/service.mjs'
const limit=limiter(20,60000)
export default async function handler(req,res){
  res.setHeader('Cache-Control','no-store')
  if(req.method!=='POST'||req.headers.origin!=='https://'+req.headers.host||
     req.headers['x-careerhub']!=='1')return res.status(403).end()
  if(!validBody(req.body)||!['interview','assess','suggest','clarify'].includes(req.body.task))return res.status(400).end()
  if(!limit('interview'))return res.status(429).end()
  if(!process.env.OPENROUTER_API_KEY)return res.status(503).end()
  try{res.json(await ask({...req.body,freeOnly:true}))}catch{res.status(503).end()}
}
