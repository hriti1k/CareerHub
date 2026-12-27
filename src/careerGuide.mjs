// A deterministic guide to built-in CareerHub tools. It does not search or call a provider.
const tools = [
  [
    'ats',
    /\b(?:ats|applicant tracking system|role match|job description match|(?:match|compare|check).{0,30}(?:resume|résumé|cv).{0,18}(?:job description|jd)|(?:resume|résumé|cv).{0,20}(?:against|match).{0,18}(?:job description|jd))\b|एटीएस|जॉब डिस्क्रिप्शन से मैच/iu,
    'Open ATS checker, add your resume and the full job description, then scan. Review missing skills and evidence; it is an estimate, not an employer ATS score.',
    'ATS checker में रेज़्यूमे और पूरी नौकरी का विवरण डालकर स्कैन करें। यह अनुमान है, नियोक्ता का स्कोर नहीं।',
    'ATS checker mein resume aur poori JD daalo, phir scan karo. Missing skills aur evidence dekho. Ye employer ka ATS score nahi hai.',
  ],
  [
    'builder',
    /\b(?:resume|résumé|cv)\s+(?:builder|maker|template|ban(?:a(?:o|na|ne|iye)?|ao|ane)|kaise ban)|\b(?:build|make|create|format|download)\b.{0,20}\b(?:resume|résumé|cv)\b|रिज़्यूमे बन|रेज़्यूमे बन|सीवी बन/iu,
    'In Resume builder, fill Education, Skills and Projects first. Preview the layout, then download the PDF or text version.',
    'Resume builder में शिक्षा, कौशल और प्रोजेक्ट भरें। प्रीव्यू देखकर PDF या टेक्स्ट डाउनलोड करें।',
    'Resume builder mein Education, Skills aur Projects bharo. Preview dekho aur PDF ya text download karo.',
  ],
  [
    'speaking',
    /\b(?:english speaking|spoken english|english conversation|pronunciation|word (?:builder|game)|sentence (?:builder|game)|speaking practice|english bol(?:na|ne|u|o)?|grammar practice)\b|अंग्रेज़ी बोल|इंग्लिश बोल/iu,
    'In English Speaking Practice, choose a topic, listen, then use Start hands-free if dictation is supported, or type an answer. Manual Dictate lets you edit the transcript before feedback. The tool does not score pronunciation.',
    'English Speaking Practice में विषय चुनें, प्रश्न सुनें और Start hands-free चुनें या जवाब टाइप करें। यह टेक्स्ट की व्याकरण जाँचता है, उच्चारण नहीं।',
    'English Speaking Practice mein topic chuno, sawal suno, phir Start hands-free chuno ya jawab type karo. Grammar text par check hoti hai, pronunciation par nahi.',
  ],
  [
    'roundDsa',
    /\b(?:practice dsa|dsa practice|dsa questions?|interview patterns|data structures practice|dsa ki practice)\b|डीएसए प्रैक्टिस/iu,
    'In Round One’s DSA Practice, pick a level or interview pattern, choose a language, and run the sample tests before submitting.',
    'Round One के DSA Practice में स्तर या पैटर्न चुनें और सबमिट से पहले टेस्ट चलाएँ।',
    'Round One ke DSA Practice mein level ya interview pattern chuno, phir submit se pehle tests run karo.',
  ],
  [
    'roundQuiz',
    /\btechnical quiz\b|टेक्निकल क्विज/iu,
    'In Round One’s Technical Quiz, choose a topic and try a short set. Read the explanation before moving on.',
    'Round One के Technical Quiz में विषय चुनें और जवाब के बाद व्याख्या पढ़ें।',
    'Round One ke Technical Quiz mein topic chuno, short set do aur har jawab ki explanation padho.',
  ],
  [
    'roundCoding',
    /\b(?:timed coding|coding round)\b|कोडिंग राउंड/iu,
    'Open Coding Round in Round One for timed programming practice. Run your code and check failed test cases before submitting.',
    'समयबद्ध प्रोग्रामिंग के लिए Round One में Coding Round खोलें। सबमिट से पहले टेस्ट चलाएँ।',
    'Timed programming ke liye Round One ka Coding Round kholo. Submit se pehle code run karo aur failed tests dekho.',
  ],
  [
    'roundMock',
    /\b(?:camera (?:interview|mock)|(?:video|virtual) (?:mock )?interview|(?:mock )?interview (?:with|on) (?:a )?camera|interview.{0,15}camera\s*(?:on|ke sath|ke saath)|round\s*(?:one|1).{0,20}mock interview)\b|कैमरा.{0,12}इंटरव्यू/iu,
    'Open Mock Interview in Round One. Choose a role and level; camera preview is optional, and you can type if you prefer.',
    'Round One के Mock Interview में भूमिका और स्तर चुनें। कैमरा वैकल्पिक है, जवाब टाइप भी कर सकते हैं।',
    'Round One ka Mock Interview kholo aur role aur level chuno. Camera optional hai, jawab type bhi kar sakte ho.',
  ],
  [
    'roundOne',
    /\bround\s*(?:one|1)\b|राउंड वन/iu,
    'Open Round One. Pick the section you need: DSA Practice, Coding Round, Technical Quiz, or Mock Interview with optional camera.',
    'Round One खोलें। वहाँ DSA Practice, Coding Round, Technical Quiz और वैकल्पिक कैमरे वाला Mock Interview है।',
    'Round One kholo. Usme DSA Practice, Coding Round, Technical Quiz aur optional camera wala Mock Interview hai.',
  ],
  [
    'interview',
    /\b(?:mock interview|interview practice|interview prep|interview preparation|interview (?:questions|tips|ki taiyari)|job interview|prepare for (?:an? )?interview|hr round|self introduction for interview|without (?:a )?camera)\b|इंटरव्यू की तैयारी|मॉक इंटरव्यू/iu,
    'In Interview Practice, choose a role and practise a typed or dictated answer without a camera. For a project, explain your contribution and one result.',
    'Interview Practice में भूमिका चुनें और बिना कैमरे के जवाब लिखें या बोलकर दर्ज करें। अपना योगदान और एक नतीजा बताएँ।',
    'Interview Practice mein role chuno aur bina camera answer type ya dictate karo. Project explain karte waqt apna contribution aur ek result batao.',
  ],
  [
    'quiz',
    /\b(?:placement prep(?:aration|are)?|placement mcqs?|placement quiz|aptitude|reasoning quiz|sql mcqs?|dbms mcqs?)\b|प्लेसमेंट प्रश्न|योग्यता प्रश्न/iu,
    'In Placement prep, choose a subject and level. Answer each question, read the reasoning, and revisit mistakes before changing topics.',
    'Placement prep में विषय और स्तर चुनें। जवाब के बाद कारण पढ़ें और गलत सवाल दोबारा करें।',
    'Placement prep mein subject aur level chuno. Answer ka reason padho aur galat sawal dobara karo.',
  ],
  [
    'applications',
    /\b(?:application tracker|track(?:ing)? (?:my )?(?:(?:internship|job) )?applications?|follow[ -]?up reminders?|applications? follow[ -]?up|application status|(?:(?:internship|job) )?applications? track)\b|आवेदन ट्रैक/iu,
    'In Application tracker, add a role, its stage and your next follow-up date. Use the tracker to review pending applications.',
    'Application tracker में भूमिका, आवेदन का चरण और अगली संपर्क तारीख दर्ज करें।',
    'Application tracker mein role, application stage aur next follow-up date save karo.',
  ],
  [
    'projects',
    /\b(?:project ideas?|projects? (?:suggest|ideas?|batao|banau|banaye|banana)|(?:suggest|build|make) (?:me )?(?:a |an |some )?(?:good |beginner )?projects?|portfolio project)\b|प्रोजेक्ट आइडिया|प्रोजेक्ट बन/iu,
    'In Project ideas, pick a technology and difficulty. Build the smallest complete version first and record the tradeoffs, tests and demo in your README.',
    'Project ideas में तकनीक और कठिनाई चुनें। पहले छोटा काम करने वाला संस्करण बनाएँ और README में टेस्ट व डेमो जोड़ें।',
    'Project ideas mein stack aur level chuno. Pehle chhota working version banao, phir README mein tests aur demo dalo.',
  ],
  [
    'certificates',
    /\b(?:certificates?|certification|skill badges?|certif(?:icate)? (?:kaise|batao))\b|प्रमाणपत्र|सर्टिफिकेट/iu,
    'Use Certificates to compare credentials. Verify eligibility, availability and any certificate fee on the issuer’s page before enrolling.',
    'Certificates में प्रमाणपत्रों की तुलना करें। पात्रता, उपलब्धता और फीस जारीकर्ता की वेबसाइट पर जाँचें।',
    'Certificates mein credentials compare karo. Eligibility, availability aur fee issuer ki site par confirm karo.',
  ],
  [
    'courses',
    /\b(?:courses?|free learning|course(?:s)? (?:batao|kaise))\b|मुफ़्त कोर्स|कोर्स/iu,
    'Use Free courses to find a learning path. Pick one course with exercises; check separately whether its certificate costs extra.',
    'Free courses में अभ्यास वाला कोर्स चुनें। प्रमाणपत्र की फीस अलग से जाँचें।',
    'Free courses mein exercises wala course chuno. Certificate ki fee alag se check karo.',
  ],
  [
    'scholarships',
    /\b(?:scholarships?|financial aid|education funding|fee waiver|scholarship kaise)\b|छात्रवृत्ति|स्कॉलरशिप/iu,
    'Open Scholarships. Compare your state, study year, eligibility and the deadline against the official listing before sharing documents.',
    'Scholarships खोलें और दस्तावेज़ देने से पहले राज्य, अध्ययन वर्ष, पात्रता और अंतिम तारीख आधिकारिक पेज पर मिलाएँ।',
    'Scholarships kholo. Documents dene se pehle state, study year, eligibility aur deadline official page par verify karo.',
  ],
  [
    'hackathons',
    /\b(?:hackathons?|coding contests?|coding competitions?)\b|हैकाथॉन/iu,
    'Open Hackathons and check the organizer’s registration date, team size and eligibility. Prepare a small demo you can finish on time.',
    'Hackathons में आयोजक की तारीख, टीम का आकार और पात्रता देखें। समय पर पूरा होने वाला छोटा डेमो चुनें।',
    'Hackathons mein organizer ki date, team size aur eligibility check karo. Time par ban sake aisa demo socho.',
  ],
  [
    'internships',
    /\b(?:internships?|intern\b|summer training|intern kaise)\b|इंटर्नशिप/iu,
    'Use Internships to shortlist roles by skills, location and graduation year. Check the employer’s posting and tailor a project bullet before applying.',
    'Internships में कौशल, स्थान और डिग्री वर्ष के अनुसार भूमिकाएँ चुनें। आवेदन से पहले नियोक्ता का पेज जाँचें।',
    'Internships mein skills, location aur graduation year se roles shortlist karo. Apply se pehle employer ka page check karo.',
  ],
  [
    'jobs',
    /\b(?:jobs?(?!\s+(?:descriptions?|interview))(?:\s+(?:openings?|search|listings?|batao|chahiye|apply))?|vacancies|off[ -]?campus roles?)\b|नौकरी|जॉब खोज/iu,
    'Open Jobs to compare listings. Verify current eligibility and the posting on the employer’s page before applying.',
    'Jobs में नौकरियाँ देखें। आवेदन से पहले पात्रता और पोस्ट नियोक्ता की वेबसाइट पर जाँचें।',
    'Jobs kholo. Apply karne se pehle eligibility aur listing employer ki site par check karo.',
  ],
  [
    'review',
    /\b(?:resume|résumé|cv)\s+(?:review|analy[sz](?:e|er|is)|feedback|check|sudharna)|\b(?:improve|review|analy[sz]e|fix|check)\b.{0,20}\b(?:resume|résumé|cv)\b|रेज़्यूमे जाँच/iu,
    'Open Resume analyser to check structure and project evidence without a job description. Use ATS checker separately when you want to compare against a role.',
    'बिना नौकरी के विवरण के रेज़्यूमे की संरचना और प्रोजेक्ट जाँचने के लिए Resume analyser खोलें।',
    'Bina JD ke structure aur project evidence check karne ke liye Resume analyser kholo. JD match karna ho to ATS checker use karo.',
  ],
  [
    'roadmap',
    /\b(?:roadmap|learning path|study plan|placement (?:plan(?:ning)?|roadmap)|four.week plan|kaise seekh)\b|पढ़ाई की योजना|रोडमैप/iu,
    'Open Career roadmap, choose your target role, and follow the four-week milestones. Pick one milestone you can demonstrate this week.',
    'Career roadmap में लक्ष्य चुनें और चार हफ्तों के लक्ष्य देखें। इस हफ्ते दिखा सकने वाला एक काम चुनें।',
    'Career roadmap mein target role chuno aur four-week milestones follow karo. Is week dikhane layak ek output banao.',
  ],
  [
    'saved',
    /\b(?:bookmarks?|saved (?:jobs|items|roles|resources|opportunities|list)|save kiye)\b|सेव किए/iu,
    'Open Saved to revisit listings you bookmarked in this browser.',
    'इस ब्राउज़र में बुकमार्क की गई लिस्टिंग देखने के लिए Saved खोलें।',
    'Is browser mein bookmark ki hui listings dekhne ke liye Saved kholo.',
  ],
  [
    'recent',
    /\b(?:recently viewed|recent (?:views|history|listings)|last viewed)\b|हाल में देखी/iu,
    'Open Recently viewed to see listings you opened in this browser.',
    'इस ब्राउज़र में हाल में खोली लिस्टिंग के लिए Recently viewed खोलें।',
    'Is browser mein recently kholi hui listings ke liye Recently viewed kholo.',
  ],
  [
    'settings',
    /\b(?:settings|backup|restore local data|clear local data|theme (?:change|settings)|change (?:the )?theme|privacy settings)\b|सेटिंग्स|बैकअप/iu,
    'Open Settings for theme, language and local data controls. Keep downloaded backups private.',
    'थीम, भाषा और स्थानीय डेटा के लिए Settings खोलें। डाउनलोड किया बैकअप निजी रखें।',
    'Theme, language aur local data ke liye Settings kholo. Downloaded backup private rakho.',
  ],
  [
    'explore',
    /\b(?:explore resources|search (?:all )?(?:resources|opportunities|listings)|find opportunities)\b|अवसर खोज/iu,
    'Open Explore to search public listings across categories. Verify the source, dates and fee on the original listing.',
    'श्रेणियों में सार्वजनिक लिस्टिंग खोजने के लिए Explore खोलें। स्रोत, तारीख और फीस मूल पेज पर देखें।',
    'Categories mein public listings search karne ke liye Explore kholo. Source, date aur fee original page par verify karo.',
  ],
  [
    'tools',
    /\b(?:all (?:career )?tools|available tools|what can you do|show (?:me )?(?:the )?tools|kya kya tools)\b|सारे टूल/iu,
    'Open All career tools to see the tools for resumes, placement practice and finding opportunities.',
    'रेज़्यूमे, प्लेसमेंट और अवसर खोजने के टूल देखने के लिए All career tools खोलें।',
    'Resume, placement aur opportunities ke tools ke liye All career tools kholo.',
  ],
]
export const directRoundLinks = Object.freeze({
  roundDsa: Object.freeze(['DSA Practice', '/round-one.html#dsa-practice']),
  roundQuiz: Object.freeze(['Technical Quiz', '/round-one.html#technical-quiz']),
  roundCoding: Object.freeze(['Coding Round', '/round-one.html#coding-round']),
  roundMock: Object.freeze(['Mock Interview', '/round-one.html#mock-interview']),
})
const generic = {
  text: [
    'I don’t have a specific local answer for that. Ask about a CareerHub tool or name what you want to do, such as building a resume or practising for a technical quiz.',
    'इस सवाल का मेरे पास खास स्थानीय जवाब नहीं है। किसी CareerHub टूल का नाम लें या बताएँ कि आप क्या करना चाहते हैं।',
    'Is sawal ka specific local jawab mere paas nahi hai. CareerHub tool ka naam ya kaam batao, jaise resume banana ya technical quiz practice.',
  ],
  links: ['tools'],
}
const general = [
  [/\b(?:resume|résumé|cv)\b/iu, 'review', 'builder', 'ats'],
  [/\b(?:english|english bolna)\b/iu, 'speaking'],
  [/\b(?:dsa|coding interview)\b/iu, 'roundDsa', 'quiz'],
  [/\b(?:interview)\b/iu, 'interview', 'roundOne'],
  [/\b(?:java|spring boot|python|placement|career plan)\b/iu, 'roadmap', 'projects'],
  [/\b(?:project)\b/iu, 'projects'],
]
const normalized = (question) =>
  question
    .trim()
    .normalize('NFKC')
    .replace(/[-‐‑–—]/gu, ' ')
const byRoute = new Map(tools.map((tool) => [tool[0], tool]))
export function briefAnswers(question, locale = 'English') {
  const q = normalized(typeof question === 'string' ? question.slice(0, 2400) : '')
  const lang = locale === 'Hindi' ? 1 : locale === 'Hinglish' ? 2 : 0
  let hits = tools.flatMap(([id, pattern], rank) => {
    const match = pattern.exec(q)
    return match ? [{ id, at: match.index, rank }] : []
  })
  if (
    hits.some(({ id }) => id === 'ats') &&
    !/\b(?:resume|résumé|cv) (?:review|analy[sz](?:e|er|is)|feedback)\b/iu.test(q)
  )
    hits = hits.filter(({ id }) => id !== 'review')
  const separateInterview = /\b(?:interview practice|without (?:a )?camera|no camera)\b/iu.test(q)
  if (
    /\b(?:without (?:a )?camera|no camera)\b/iu.test(q) &&
    !/\b(?:with (?:a )?camera|camera on|video interview)\b/iu.test(q)
  )
    hits = hits.filter(({ id }) => id !== 'roundMock')
  if (hits.some(({ id }) => Object.hasOwn(directRoundLinks, id)))
    hits = hits.filter(({ id }) => id !== 'roundOne')
  if (hits.some(({ id }) => id === 'roundMock') && !separateInterview)
    hits = hits.filter(({ id }) => id !== 'interview')
  const primary = hits.sort((a, b) => a.at - b.at || a.rank - b.rank).map(({ id }) => id)
  let links = primary
  if (!links.length) links = general.find(([pattern]) => pattern.test(q))?.slice(1) || []
  if (links.includes('review') && !links.includes('ats')) links = [...links, 'ats']
  if (!links.length)
    return { text: generic.text[lang], link: generic.links[0], links: generic.links, matched: false }
  const java = /\b(?:java|spring boot)\b/iu.test(q)
  const javaPlan = [
    'In Career roadmap, choose the Java developer track. Practise classes and collections, then SQL joins. Build a small Spring Boot API with input validation and tests.',
    'Career roadmap में Java developer चुनें। क्लास, कलेक्शन और SQL joins का अभ्यास करें। फिर वैलिडेशन और टेस्ट के साथ एक छोटा Spring Boot API बनाएँ।',
    'Career roadmap mein Java developer track chuno. Classes, collections aur SQL joins practise karo. Phir validation aur tests ke saath chhota Spring Boot API banao.',
  ]
  const directions = (primary.length ? primary : links.slice(0, 1)).map((route) =>
    route === 'roadmap' && java ? javaPlan[lang] : byRoute.get(route)[lang + 2],
  )
  return { text: directions.join('\n\n'), link: links[0], links, matched: true }
}
