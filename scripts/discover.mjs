// Only use course roots on the official Harvard host. Never fetch arbitrary links from HTML.
export function courseRoots(html) {
  const slugs = new Set(['ai','r','cybersecurity','business','scratch'])
  const links = html.matchAll(/<a\b[^>]*?\bhref\s*=\s*["']([^"']{1,160})["']/gi)
  for (const [,href] of links) {
    if (slugs.size>=16) break
    const match = href.match(/^(?:https:\/\/cs50\.harvard\.edu)?\/([a-z][a-z0-9-]{0,30})\/(?:20\d\d\/)?$/i)
    if (match && !/^(python|sql|web|x|faqs|college|extension|summer|events|staff|edx|about)$/i.test(match[1]))
      slugs.add(match[1].toLowerCase())
  }
  return [...slugs]
}

export function verifiedCourse(slug,html,now,feeFor) {
  if (feeFor('cs50',html)!=='Free certificate') return []
  const raw = html.match(/<title[^>]*>([^<]{1,250})<\/title>/i)?.[1] || ''
  const title = raw.replace(/(?:frequently asked questions|faqs?)\s*[-–|:]*/ig,'')
    .replace(/&(?:#8217|#x2019|rsquo);/ig,'’').replace(/&amp;/g,'&').trim()
  if (!/CS50/i.test(title)) return []
  const url='https://cs50.harvard.edu/'+slug+'/'
  return ['courses','certificates'].map(kind=>({
    kind,id:'harvard-'+kind+'-'+slug,source:'harvard',org:'Harvard CS50',title,
    tags:['CS50',slug],url,evidence:url+'faqs/',at:now,rule:'cs50',exam:'Coursework',
    fee:'Free certificate',portal:false,
    about:'Check the course requirements for the free CS50 certificate. An optional verified edX credential may cost extra.'
  }))
}

export function markArrivals(rows,previous,now) {
  const old=new Map(previous.map(r=>[r.id,r]))
  for(const r of rows) {
    const prior=old.get(r.id)
    const relevant=['internships','jobs','certificates','courses','scholarships','hackathons'].includes(r.kind)
    if (!relevant || r.portal && !r.rule) continue
    if (prior?.firstSeen) r.firstSeen=prior.firstSeen
    else if (!prior && previous.length) r.firstSeen=now
    if (r.fee==='Free certificate' && prior && prior.fee!=='Free certificate' && prior.fee)
      r.firstSeen=now
  }
  return rows
}
