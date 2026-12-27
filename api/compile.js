import {compile,validProgram} from '../server/compiler.mjs'
import {limiter} from '../server/service.mjs'
const limit=limiter(90,60000)
export default async function handler(req,res){
  res.setHeader('Cache-Control','no-store')
  if(req.method!=='POST'||req.headers.origin!=='https://'+req.headers.host||
     req.headers['x-careerhub']!=='1')return res.status(403).end()
  if(!validProgram(req.body))return res.status(400).end()
  if(!limit('compile'))return res.status(429).end()
  try{res.json(await compile(req.body))}catch{res.status(503).end()}
}
