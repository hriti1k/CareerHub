// Curated routes. A portal is a search destination, never an advertised vacancy.
const all = []
function add(kind, id, org, title, url, about, tags, extra = {}) {
  all.push({ kind, id, org, title, url, about, tags: tags.split('|'), portal: true, ...extra })
}
const cert = (...a) => add('certificates', ...a),
  course = (...a) => add('courses', ...a)
for (const [slug, title, topic, level] of [
  ['python', 'CS50’s Introduction to Programming with Python', 'Python|Programming|Testing', 'Beginner'],
  ['sql', 'Introduction to Databases with SQL', 'SQL|Database|SQLite', 'Beginner'],
  ['x', 'CS50x • Introduction to Computer Science', 'C|Python|SQL|Algorithms', 'Beginner'],
  [
    'web',
    'Web Programming with Python and JavaScript',
    'Web development|Django|React|JavaScript',
    'Intermediate',
  ],
]) {
  const url = 'https://cs50.harvard.edu/' + slug + '/'
  const evidence = url + 'faqs/'
  const common = { level, portal: false, evidence, rule: 'cs50', exam: 'Coursework' }
  cert(
    'cert-' + slug,
    'Harvard CS50',
    title,
    url,
    'Complete the required work and final project to claim the CS50 certificate. The optional identity-verified edX credential has separate terms.',
    topic,
    common,
  )
  course(
    'course-' + slug,
    'Harvard CS50',
    title,
    url,
    'Follow the lectures at your pace, practise with problem sets and finish with a project. Check the syllabus for grading and deadlines.',
    topic,
    common,
  )
}
cert(
  'hp-life',
  'HP LIFE',
  'Business & digital skills certificates',
  'https://www.life-global.org/',
  'Select a course in digital skills, entrepreneurship, marketing or finance and complete its activities.',
  'Business|Soft skills|Digital marketing|Finance|AI',
  { rule: 'hp', level: 'Beginner', exam: 'Coursework' },
)
for (const [topic, id, tags] of [
  ['Java', 'java_basic', 'Programming|OOP'],
  ['SQL', 'sql_basic', 'Database|Query'],
  ['Python', 'python_basic', 'Programming'],
  ['Problem Solving', 'problem_solving_basic', 'DSA|Algorithms'],
  ['JavaScript', 'javascript_basic', 'Web development'],
]) {
  cert(
    'hr-' + id,
    'HackerRank',
    topic + ' (Basic)',
    'https://www.hackerrank.com/skills-verification/' + id,
    'A timed skills assessment. Review test instructions, supported languages and the retake policy before starting.',
    tags,
    { level: 'Beginner', exam: 'Test', portal: false },
  )
}
cert(
  'springboard',
  'Infosys Springboard',
  'Springboard learning catalogue',
  'https://infyspringboard.onwingspan.com/',
  'Search for a track and check its completion and assessment rules after signing in.',
  'Java|Spring Boot|Python|Data science|AI',
)
cert(
  'ibm',
  'IBM SkillsBuild',
  'SkillsBuild digital credentials',
  'https://skillsbuild.org/college-students',
  'Select a learning path. Check which digital badge or credential is included.',
  'AI|Cybersecurity|Cloud|Data science|Soft skills',
)
cert(
  'nptel',
  'NPTEL',
  'NPTEL course certifications',
  'https://nptel.ac.in/',
  'Course learning and the optional proctored exam have separate terms. Look up Programming in Java or another course in the current semester.',
  'Java|Engineering|Python|Programming',
  { exam: 'Test', rule: 'nptel' },
)
cert(
  'oracle',
  'Oracle',
  'Java certification paths',
  'https://education.oracle.com/java-certification-benefits',
  'Compare professional Java SE examination tracks, prerequisites and current regional prices.',
  'Java|JDK|Programming',
  { exam: 'Test', level: 'Advanced' },
)
cert(
  'azure',
  'Microsoft Learn',
  'Microsoft credentials',
  'https://learn.microsoft.com/credentials/',
  'Explore Azure and other Applied Skills assessments or certification exams. Check the individual credential page for fees.',
  'Cloud|Azure|AI|DevOps',
)
cert(
  'aws',
  'AWS',
  'AWS certification paths',
  'https://aws.amazon.com/certification/',
  'Find a role-based exam and check the exam guide for the current price and version.',
  'Cloud|AWS|DevOps',
  { exam: 'Test' },
)
cert(
  'fcc',
  'freeCodeCamp',
  'Developer certifications',
  'https://www.freecodecamp.org/learn/',
  'Explore coding challenges, required projects and the current certification process.',
  'JavaScript|HTML|Web development|Python|Data science',
  { exam: 'Coursework' },
)
cert(
  'cisco',
  'Cisco',
  'Networking Academy',
  'https://www.netacad.com/',
  'Check course badges, completion certificates and professional exams separately.',
  'Networking|Cybersecurity|Python',
)
cert(
  'google',
  'Google',
  'Google Career Certificates',
  'https://grow.google/certificates/',
  'Check subscription costs, local availability and financial support for each path.',
  'Data analytics|UX|IT support|Project management',
)
course(
  'java',
  'University of Helsinki',
  'Java Programming I & II',
  'https://java-programming.mooc.fi/',
  'An archived Java course with exercises covering classes, collections and unit testing. Check the notice about legacy tooling before starting.',
  'Java|OOP|Programming',
  { level: 'Beginner', rule: 'java', portal: false },
)
course(
  'java-learn',
  'Oracle',
  'Learn Java',
  'https://dev.java/learn/',
  'Follow the language tutorials from first program to streams and JVM tools.',
  'Java|JDK|Programming',
  { level: 'Beginner', rule: 'tutorial' },
)
course(
  'odin',
  'The Odin Project',
  'Foundations',
  'https://www.theodinproject.com/paths/foundations/courses/foundations',
  'Build a portfolio site and practise Git, CSS and JavaScript with hands-on projects.',
  'Full stack|HTML|CSS|JavaScript|Git',
  { level: 'Beginner', rule: 'tutorial' },
)
course(
  'spring',
  'Spring',
  'Spring Boot guides',
  'https://spring.io/guides',
  'Build REST services, persist application data and add tests with the Spring guides.',
  'Java|Spring Boot|Full stack|Backend',
  { level: 'Intermediate', rule: 'tutorial' },
)
course(
  'dsa',
  'OpenDSA',
  'Data structures & algorithms',
  'https://opendsa-server.cs.vt.edu/',
  'Use interactive visualisations to understand sorting, trees, graphs and algorithm analysis.',
  'DSA|Algorithms|Java',
  { level: 'Intermediate', rule: 'tutorial' },
)
course(
  'kaggle',
  'Kaggle',
  'Python',
  'https://www.kaggle.com/learn/python',
  'Practise Python using notebooks and short exercises for data analysis.',
  'Python|Machine learning|AI',
  { level: 'Beginner' },
)
course(
  'swayam',
  'SWAYAM',
  'National course catalogue',
  'https://swayam.gov.in/',
  'Browse courses from Indian universities and check the current exam and enrolment schedules.',
  'Java|Engineering|Humanities|Government',
)
course(
  'mdn',
  'MDN',
  'Learn web development',
  'https://developer.mozilla.org/en-US/docs/Learn_web_development',
  'Study standards-based HTML, CSS, JavaScript and accessibility.',
  'HTML|Web development|JavaScript|CSS',
  { level: 'Beginner', rule: 'tutorial' },
)
course(
  'git',
  'GitHub Skills',
  'Learn GitHub with practical exercises',
  'https://skills.github.com/',
  'Practise pull requests, conflict resolution and continuous integration in your own repository.',
  'Git|GitHub|DevOps',
  { level: 'Beginner', rule: 'tutorial' },
)
for (const [kind, org, id, title, url, tags, about] of [
  [
    'internships',
    'AICTE',
    'aicte',
    'AICTE Internship Portal',
    'https://internship.aicte-india.org/',
    'India|Student|Government',
    'Filter by location and check the stipend, duration and university requirements on the opportunity page.',
  ],
  [
    'internships',
    'Internshala',
    'internshala',
    'Internships in India',
    'https://internshala.com/internships/',
    'Remote|India|Student',
    'Compare duration, work mode, stipend and the last date for each employer.',
  ],
  [
    'internships',
    'NITI Aayog',
    'niti',
    'NITI Aayog Internship Scheme',
    'https://www.niti.gov.in/internship',
    'Government|Research|India',
    'Consult the scheme for application windows, academic criteria and required documentation.',
  ],
  [
    'internships',
    'Google',
    'googlestudent',
    'Student opportunities',
    'https://www.google.com/about/careers/applications/students/',
    'Software|Technology|Student',
    'Check the graduation year and location requirements of each role.',
  ],
  [
    'internships',
    'Microsoft',
    'msstudent',
    'Students & graduates',
    'https://careers.microsoft.com/v2/global/en/students',
    'Technology|Student',
    'Select the student programme for your region and academic year.',
  ],
  [
    'jobs',
    'National Career Service',
    'ncs',
    'National Career Service',
    'https://www.ncs.gov.in/',
    'Government|India|Freshers',
    'Use occupation, state and education filters on the official portal.',
  ],
  [
    'jobs',
    'TCS',
    'tcs',
    'TCS India careers',
    'https://www.tcs.com/careers/india',
    'Technology|India|Freshers',
    'Review official hiring drives, eligibility and graduation batch requirements.',
  ],
  [
    'jobs',
    'Infosys',
    'infy',
    'Graduate hiring',
    'https://www.infosys.com/careers/graduates.html',
    'Freshers|India|Technology',
    'Explore early-career roles and training pathways.',
  ],
  [
    'jobs',
    'Amazon',
    'amazon',
    'Student programmes',
    'https://www.amazon.jobs/content/en/career-programs/university',
    'Freshers|Software|Graduate',
    'Check university hiring roles and location eligibility.',
  ],
  [
    'scholarships',
    'Government of India',
    'nsp',
    'National Scholarship Portal',
    'https://scholarships.gov.in/',
    'Government|India|Undergraduate|Postgraduate',
    'Check domicile, income, course recognition, institution verification and renewal requirements.',
  ],
  [
    'scholarships',
    'UP Government',
    'upsch',
    'UP Scholarship & Fee Reimbursement',
    'https://scholarship.up.gov.in/',
    'Government|Uttar Pradesh|Undergraduate|Postgraduate',
    'Select fresh or renewal and check the post-matric timetable, domicile and income rules.',
  ],
  [
    'scholarships',
    'Ministry of Education',
    'csss',
    'PM-USP Central Sector Scholarship',
    'https://www.education.gov.in/scholarships-education-loan-0',
    'Government|India|Undergraduate',
    'Check board merit, family income, regular degree and other scholarship restrictions in the latest guidelines.',
  ],
  [
    'scholarships',
    'Reliance Foundation',
    'reliance',
    'Reliance Foundation Scholarships',
    'https://www.scholarships.reliancefoundation.org/',
    'Private|India|Undergraduate|Postgraduate',
    'Choose your degree level and check the entry year, discipline and selection test requirements.',
  ],
  [
    'scholarships',
    'Foundation for Excellence',
    'ffe',
    'Engineering and professional degrees',
    'https://ffe.org/scholarships/',
    'Private|Engineering|India|Undergraduate',
    'Review entrance rank, fee documents and household income requirements.',
  ],
  [
    'scholarships',
    'AICTE',
    'pragati',
    'AICTE student development schemes',
    'https://www.aicte-india.org/schemes/students-development-schemes',
    'Government|India|Engineering|Undergraduate',
    'Check Pragati, Saksham and other student schemes for the current admission and institution criteria.',
  ],
  [
    'hackathons',
    'Devfolio',
    'devfolio',
    'Devfolio hackathons',
    'https://devfolio.co/hackathons',
    'Online|India|In person',
    'Review team size, application stages and eligibility on each event page.',
  ],
  [
    'hackathons',
    'Devpost',
    'devpost',
    'Open hackathons',
    'https://devpost.com/hackathons',
    'Online|Global',
    'Find themes, prizes and official submission instructions.',
  ],
  [
    'hackathons',
    'Smart India Hackathon',
    'sih',
    'Smart India Hackathon',
    'https://www.sih.gov.in/',
    'India|Government|Student',
    'Check your institution’s internal selection process and problem statements.',
  ],
  [
    'hackathons',
    'Unstop',
    'unstop',
    'Hackathons & coding events',
    'https://unstop.com/hackathons',
    'India|Student|Online',
    'Confirm the deadline, eligibility and required team size.',
  ],
])
  add(kind, id, org, title, url, about, tags)
// Placement-oriented assessments. Eligibility and attempt policies stay with the issuer.
for (const [id, title, level, tags, about] of [
  [
    'sql_intermediate',
    'SQL (Intermediate)',
    'Intermediate',
    'SQL|Database|Placement',
    'Practice joins, subqueries and grouped reports before opening the assessment. Check the current test and retake rules.',
  ],
  [
    'sql_advanced',
    'SQL (Advanced)',
    'Advanced',
    'SQL|Database|Analytics|Placement',
    'Prepare with window functions, query planning and data modeling. Confirm the supported database and current exam rules on the issuer page.',
  ],
  [
    'rest_api_intermediate',
    'REST API (Intermediate)',
    'Intermediate',
    'Java|Backend|REST API|Placement',
    'Practice consuming APIs, filtering responses and handling pagination. Check attempt limits before starting.',
  ],
  [
    'javascript_intermediate',
    'JavaScript (Intermediate)',
    'Intermediate',
    'JavaScript|Web development|Placement',
    'Review scope, asynchronous JavaScript and data transformations before starting the timed assessment.',
  ],
  [
    'react_basic',
    'React (Basic)',
    'Beginner',
    'React|JavaScript|Frontend|Placement',
    'Build a small form with state, validation and navigation, then read the assessment rules before you begin.',
  ],
  [
    'problem_solving_intermediate',
    'Problem Solving (Intermediate)',
    'Intermediate',
    'DSA|Algorithms|Java|Placement',
    'Practise arrays, maps and common algorithm patterns. Check the allowed languages and retake terms.',
  ],
]) {
  cert(
    'hr-' + id,
    'HackerRank',
    title,
    'https://www.hackerrank.com/skills-verification/' + id,
    about,
    tags,
    {
      level,
      exam: 'Test',
      portal: false,
    },
  )
}

// Organizer directories, not claims of open registration or guaranteed participation.
for (const [id, org, title, url, about, tags] of [
  [
    'mlh-directory',
    'Major League Hacking',
    'MLH student hackathons',
    'https://www.mlh.com/',
    'Use the organizer’s event calendar. Check student eligibility, region, format and team rules for the individual event.',
    'Hackathon|Student|Portfolio|Global',
  ],
  [
    'nasa-space-apps-directory',
    'NASA Space Apps',
    'NASA Space Apps Challenge',
    'https://www.spaceappschallenge.org/about/',
    'Build with public space or Earth data. Follow the official site for the next edition, local events and submission rules.',
    'Hackathon|Data science|Open data|Team project',
  ],
  [
    'atcoder-directory',
    'AtCoder',
    'AtCoder programming contests',
    'https://atcoder.jp/contests/?lang=en',
    'Find beginner, regular and advanced programming contests. Confirm the contest start time, permitted languages and rules on the official listing.',
    'Coding contest|DSA|Java|Python|Placement',
  ],
  [
    'codechef-directory',
    'CodeChef',
    'CodeChef coding contests',
    'https://www.codechef.com/contests',
    'Check the organizer’s schedule, division and start time. Use a past contest for practice if you cannot join live.',
    'Coding contest|DSA|Java|Python|Placement',
  ],
]) {
  add('hackathons', id, org, title, url, about, tags)
}

export default all
