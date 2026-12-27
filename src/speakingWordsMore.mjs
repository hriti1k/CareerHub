// New practice entries are authored as answer | definition | context.
// Keep the display in standard spelling; the app can model the word with speech.
function fromLines(lines) {
  return lines.trim().split('\n').map((line) => {
    const [answer, clue, context] = line.split('|')
    return {
      id: 'more-word-' + answer,
      answer,
      clue,
      hint: context + ' Starts with ' + answer[0].toUpperCase() + '.',
      rhythm: answer,
    }
  })
}

export const moreWords = {
  beginner: fromLines(`
window|An opening with glass that lets you see outside.|You draw a curtain across it.
roof|The covering on top of a building.|It keeps the rain out.
stairs|A set of steps between floors.|You climb these instead of taking the lift.
garden|An area where flowers or vegetables grow.|Plants may be watered there.
kitchen|The part of a home used for cooking.|The stove and sink are often there.
mirror|A surface that shows your reflection.|You can use it to check your hair.
blank|Empty or with nothing written on it.|A form may have an empty line for your signature.
brush|A tool with bristles.|You can use one to tidy your hair or apply paint.
soap|Something used with water to wash skin or objects.|A bar of it often sits near a sink.
towel|A cloth used for drying something.|Pick one up after washing your hands.
bowl|A round, deep container for food or liquid.|Soup is often served in one.
fork|A tool with points used to pick up food.|It sits beside the knife at a table.
knife|A tool with a sharp edge for cutting.|Use one to slice a loaf.
cup|A small container you drink from.|It may come with a saucer.
bottle|A container with a narrow opening.|It often has a cap that screws on.
apple|A round fruit that can be red or green.|A whole one usually has a core.
banana|A long, curved fruit with a peel.|The ripe skin is often yellow.
lemon|A sour yellow fruit.|A slice can flavor a glass of water.
onion|A vegetable with layers and a strong smell.|Cutting one sometimes makes your eyes water.
soup|A liquid food usually eaten with a spoon.|It can be made from broth and vegetables.
cheese|A solid food made from milk.|It often melts in a toasted sandwich.
meal|Food eaten at a regular time.|Lunch is the middle one for many people.
cook|To prepare food by heating it.|You might do this before guests arrive.
wash|To clean with water.|Do this to your hands before eating.
pour|To make a liquid flow out of a container.|You do this when filling a cup from a jug.
mix|To combine different things.|Do this to the ingredients before baking.
bake|To cook with dry heat, often in an oven.|A cake is prepared this way.
peel|To remove the outside layer of something.|Do this to a banana before you eat it.
bite|To cut something with your teeth.|You can take one from an apple.
drink|To take a liquid into your mouth and swallow it.|Do this when you are thirsty.
head|The top part of the body containing the brain.|A helmet protects it.
face|The front part of the head.|It includes the nose and mouth.
mouth|The opening used for eating and speaking.|You open it at the dentist.
tooth|One of the hard white parts used for biting.|A dentist checks each one.
hand|The part of the body at the end of your arm.|You can raise it to ask a question.
finger|One of the parts you use to grip with your hand.|You might wear a ring on one.
foot|The part at the end of your leg that you stand on.|A sock usually covers it.
knee|The joint in the middle of your leg.|It bends when you sit down.
back|The rear part of your body between neck and hips.|A chair can support it when you sit.
skin|The outer covering of the body.|Sunscreen protects it from the sun.
smile|To show happiness by turning up the corners of your mouth.|You often do this in a friendly photo.
laugh|To make a sound when something is funny.|A good joke can make you do it.
hurt|To feel pain or cause it.|A stubbed toe may do this.
rest|To stop activity for a while and recover.|You might need this after a long walk.
sleep|To spend time unconscious so your body can rest.|Most people do this at night.
wake|To stop sleeping.|An alarm can make you do this.
sit|To rest on a seat with your upper body upright.|Do this when someone offers you a chair.
stand|To be upright on your feet.|People often do this on a crowded bus.
carry|To hold something while moving it somewhere.|You can do this with a bag of groceries.
hold|To keep something in your hands or arms.|Use your hand to do this with a glass.
move|To change position or make something change position.|You can do this to a chair to clear a path.
turn|To change direction or make something rotate.|Do this to the handle to open a door.
reach|To stretch toward something or arrive somewhere.|You may have to stretch to do this on a high shelf.
wait|To stay until an event happens or someone arrives.|Do this when the traffic signal is red.
meet|To come together with someone.|You can do this with a friend at a cafe.
join|To become part of a group or activity.|Do this at the start of an online lesson.
leave|To go away from a place.|Say goodbye before you do this.
return|To go back or give something back.|You do this to a library book when it is due.
follow|To go behind someone or do what instructions say.|Do this with signs when you do not know the route.
lead|To guide or be in charge.|A guide can do this for a group of visitors.
stop|To bring movement or an activity to an end.|A red signal tells drivers to do this.
cross|To go from one side to the other.|Use a pedestrian signal to do this on a busy street.
touch|To put part of your body in contact with something.|Do not do this to a hot pan.
stay|To remain somewhere.|If you do this at an inn, you may spend the night there.
live|To have your home in a particular place.|Use this verb to say which city is your home.
rent|To pay to use something for a limited time.|You can do this with a flat instead of buying it.
buy|To get something in exchange for money.|You do it when purchasing a bus pass.
sell|To give something to someone in exchange for money.|People can do this to clothes they no longer wear.
pay|To give money that is owed or charged.|Do this after receiving a bill.
cost|The amount of money needed to get something.|Look for it on the price label.
cash|Physical money such as notes and coins.|You may use it instead of a card.
coin|A small piece of metal used as money.|A machine may accept one.
price|The amount a seller asks for something.|Check the tag to learn it.
cheap|Low in price.|It describes something that costs very little.
free|Available without payment.|There is no charge for this.
spend|To use money to pay for something.|You might do this with your allowance.
count|To find how many things there are.|Say the numbers one by one.
total|The amount you get by adding everything together.|It is often printed at the bottom of a receipt.
half|One of two equal parts of a whole.|Two of these make one whole.
full|Holding as much as possible.|Nothing else fits in a container like this.
empty|Containing nothing.|This describes a box with nothing inside.
round|Shaped like a circle or a ball.|A wheel is an everyday example.
short|Measuring little from end to end or lasting little time.|A story that is quick to read can be this.
long|Measuring a lot from end to end or lasting a lot of time.|It can describe a trip that took all day.
wide|Measuring a lot from one side to the other.|Many people can walk side by side along this kind of path.
thin|Measuring little between two surfaces.|A single sheet of paper is this.
thick|Measuring a lot between two surfaces.|A heavy winter blanket can be this.
hard|Not easy to press, cut, or bend.|A stone feels this way.
soft|Easy to press or pleasant to the touch.|A cushion often feels this way.
warm|A little hot in a pleasant way.|Clothes just out of the dryer can feel like this.
cool|A little cold.|It can describe the air on a mild evening.
cold|Very low in temperature compared with normal warmth.|It describes ice water.
clean|Free from dirt or marks.|A shirt looks this after it is washed.
dirty|Covered with unwanted dirt.|Shoes may get this after a muddy walk.
wet|Covered with or containing water.|You may get this if you forget your umbrella.
dry|Not wet or damp.|Leave the clothes out until they become this.
dark|Having little or no light.|A room becomes this when its lamps are off.
bright|Giving or reflecting plenty of light.|A lamp can make a room this.
red|The color of a ripe tomato.|A traffic light of this color means stop.
blue|The color often seen in a clear daytime sky.|It is also the color of many jeans.
green|The color of most healthy leaves.|A traffic light of this color means go when safe.
yellow|The color of a ripe lemon.|It is also common on school buses.
brown|The color of wood, soil, or chocolate.|Coffee with milk can be this color.
pink|A pale reddish color.|It is often made by mixing white and red paint.
east|The direction where the sun generally rises.|It is opposite west.
west|The direction where the sun generally sets.|It is opposite east.
north|The direction generally shown at the top of a map.|It is opposite south.
south|The direction opposite north.|It is often at the bottom of a standard map.
noon|Twelve o'clock in the middle of the day.|You may take a lunch break around then.
evening|The part of the day between afternoon and night.|Dinner often happens at this time.
hour|A period of sixty minutes.|A short meeting might fit within one.
minute|A period of sixty seconds.|A countdown from sixty lasts this long.
second|One sixtieth of a minute.|A clock's fastest hand measures this unit.
date|The day, month, and usually year identifying an event.|This tells you which day an appointment falls on.
text|A short written message sent to a phone, or written words generally.|You can send one instead of calling.
name|A word that identifies a person or thing.|The first blank on many forms asks for it.
`),
  intermediate: fromLines(`
agenda|A list of matters to cover in a meeting.|A chairperson may email this before a discussion.
minutes|A written record of what was discussed and decided at a meeting.|A secretary may circulate these afterward.
session|A fixed period set aside for one activity.|An interview practice event might run for one of these.
workshop|A meeting in which people learn by doing.|A tutor may have participants edit their own CVs together.
briefing|A short meeting that gives people key information.|Staff may attend one before an event begins.
appointment|An arrangement to see someone at a set time.|A clinic gives you one when it can fit you in.
reservation|An arrangement that holds a place until you arrive.|You make one when asking a restaurant to keep a table.
venue|The place where an event happens.|An invitation should mention where this is.
audience|The people listening to a talk or watching a performance.|A speaker can ask them for questions.
speaker|A person who addresses a group.|The person giving the keynote is one.
opening|The first part of a speech or event.|This section tells listeners what the talk is about.
closing|The final part of a speech or event.|A presenter can thank listeners during this part.
reminder|A message that helps someone remember something.|A calendar can issue one before an interview.
rehearse|To practice before a public performance or talk.|Do this with your slides before going on stage.
announce|To make information known publicly.|An organizer does this when declaring the winning team.
introduce|To tell people who someone is or bring up a topic for the first time.|Begin a meeting by doing this with a new colleague.
comment|A short statement expressing a reaction or opinion.|A reviewer can leave one next to a line that needs attention.
outline|A short, organized account of the main parts of a subject.|A writer can make one before drafting an essay.
section|One clearly separated part of a larger whole.|A CV often has one for education.
title|A name given to a book, document, or job.|Give a report one that tells the reader what it is about.
attach|To add a file to a message.|Do this to your CV when an application email asks for it.
forward|To pass a received message to another person.|Do this when another teammate needs the original invitation.
respond|To react or give an answer.|An employer may take a week to do this after reviewing your message.
clarify|To make an unclear point easier to understand.|Ask for a second example when you need someone to do this.
mention|To talk about something briefly.|Do this with a relevant project without explaining every detail.
quote|To repeat someone's exact words or state an estimated price.|A journalist may do this using the original person's wording.
refer|To direct someone to another source or mention it.|You can do this to the first page for fuller instructions.
translate|To express words in another language.|Do this when putting steps written in Hindi into English.
pronounce|To say a word using the sounds of its language.|Ask how to do this if you have only seen a name in writing.
spell|To say or write the letters in a word in order.|You may do this when somebody cannot hear your surname clearly.
phrase|A small group of words that works as a unit.|“In the morning” is an example.
sentence|A group of words expressing a complete thought.|It usually begins with a capital letter.
paragraph|A set of sentences focused on one point.|Start a new one when the main idea changes.
heading|Words at the beginning of a section that describe it.|It helps a reader scan a page.
caption|Words accompanying a picture or video.|Write one to explain what a photo shows.
source|The origin from which information comes.|A citation helps readers find it.
evidence|Facts, records, or observations supporting a claim.|Include test output rather than just saying that a fix works.
detail|A small piece of information about something.|A street number is one part of an address.
topic|The subject someone is discussing or studying.|A class discussion may focus on one each day.
accept|To agree to take an offer, invitation, or responsibility.|Use this verb when you say yes to a job offer.
decline|To politely refuse an invitation or offer.|Use this when you cannot attend a dinner.
approve|To formally agree that something may go ahead.|A supervisor does this before staff spend the money.
reject|To refuse to accept something.|A system may do this to a form with an invalid date.
submit|To hand something in for review.|Do this when sending a finished assignment through a course portal.
upload|To transfer a file from your device to an online service.|Do this to attach a picture to an online profile.
download|To transfer a file from an online service to your device.|Do this to keep a local copy of a guide.
print|To produce a physical copy using a machine.|Do this if a form needs a handwritten signature.
scan|To make a digital copy from a paper document.|Do this at a copier if a website needs your signed form.
paste|To insert something you previously copied.|Use this command to put a link in an email.
edit|To change, correct, or improve a piece of content.|Do this to correct a typo without rewriting the whole file.
delete|To remove stored text or data.|Use care if you do this to an important document.
rename|To give something a different name.|Do this to make a filename clearer.
duplicate|An extra item that is identical to another.|Remove one if the spreadsheet contains two identical records.
backup|A separate copy that can be used if the original is lost.|Keep one of important documents.
restore|To bring something back to an earlier usable state.|Do this with a file that has been recovered from a copy.
refresh|To reload a page or view for updated information.|Do this if a browser still shows the older content.
scroll|To move a view up or down through content.|Do this to reach the bottom of a long page.
filter|To show only entries that meet a condition.|Use this action to see open vacancies but not closed ones.
sort|To arrange things in an order.|Do this to list files from newest to oldest.
shortcut|A quicker way to do something.|A key combination can save several mouse clicks.
keyboard|A device with keys used to enter text.|Use it to type your first and last names.
cursor|A small mark showing where input will appear.|Move it before adding a missing letter.
menu|A list of options you can choose from.|Open one to locate the export command.
option|One of several choices.|Online forms may let you select one from a list.
toolbar|A row or area of frequently used controls.|In an editor, the bold control often appears there.
preview|An early view of how something will look.|Check this before sending a designed page to the printer.
template|A reusable starting layout or structure.|Use one to avoid formatting a CV from scratch.
layout|The arrangement of parts on a page or screen.|It determines where the headings and pictures sit.
vacancy|A job or place that is currently unfilled.|Check whether one still exists before applying.
salary|Regular pay received for a job, often quoted yearly.|An offer may state this before deductions.
wage|Money paid for work, often calculated by the hour.|A worker can compare hourly rates of this kind.
hire|To give someone a job or pay for temporary use.|A company does this when taking on a new employee.
employ|To give someone paid work.|A company can do this for dozens of people.
resign|To formally tell your employer you are leaving a job.|You may need to give notice before doing this.
promote|To move someone to a higher position or publicize something.|A manager may do this to a worker with strong results.
supervise|To oversee the work of people or a process.|A senior colleague may do this for new trainees.
assign|To give a person a specific duty.|A project lead can do this to divide the workload.
delegate|To give another person responsibility for work you would otherwise handle.|A busy team lead can do this instead of handling everything alone.
resume|A short document listing work, education, and skills, in common US spelling.|Employers often request it before a first interview.
cover|To deal with a topic or take someone else's shift.|A colleague may do this for you when you are ill.
reference|A person or record someone can consult to check facts or past work.|An employer may call one to ask about your reliability.
training|Instruction and practice that help people learn a task.|New employees often receive it in their first week.
shift|A scheduled period of work.|A hospital team may work the night one.
contract|A formal agreement, often enforceable by law.|Read its terms before signing for new work.
clientele|The people who regularly use a business or professional service.|A salon may build this through repeat visits.
supplier|A person or company providing goods or services.|A cafe orders beans from one.
stock|Goods held and available for use or sale.|A shop checks it before ordering more.
invoice|A document listing goods or services and asking for payment.|A contractor sends it to a client for completed work.
receipt|Proof that a payment was made.|Keep it if you might return your purchase.
refund|Money returned after an earlier payment.|A store may issue one after you return a defective item.
balance|An amount remaining in an account or left to pay.|Check it before withdrawing money.
deposit|Money paid into an account or upfront to secure something.|A landlord may ask for one before handing over keys.
charge|An amount demanded for a service or purchase.|Check whether the ticket includes an extra booking cost.
income|Money a person or organization receives.|Your job may be its main source.
expense|Money spent or owed for a particular purpose.|A business may repay one if you keep the receipt.
profit|Money left after taking costs away from revenue.|A business may earn it when sales exceed costs.
loss|A negative result when costs exceed receipts, or when something is lost.|A shop may suffer one after a very quiet month.
borrow|To take something temporarily and plan to return it.|Ask permission before you do this with a tool.
lend|To give something to someone temporarily.|A library does this with books.
exchange|To give one thing and receive another in return.|A store can let you do this with an item in the wrong size.
afford|To have enough money or time for something.|Check your budget to see whether you can do this for a trip.
purchase|To buy something, in a slightly more formal style.|An order form may ask what equipment you wish to do this with.
complaint|A statement that something is wrong or unsatisfactory.|A customer can make one when a delivery is damaged.
courier|A person or company that transports packages or documents.|One may deliver a signed agreement to an office.
parcel|A package wrapped for delivery.|You might track one using a shipping number.
commute|To travel regularly between home and work or study.|People can do this by bus or train every weekday.
fare|The price a passenger pays to travel.|Check it before tapping your transit card.
terminal|A building where travelers arrive or depart, or a computer text interface.|An airport map says which one handles your flight.
timetable|A list of the times when services or activities happen.|Check it to find when the next train leaves.
queue|A line of people or items waiting for service.|Join the end of one at a checkout.
delay|A period of waiting beyond the expected time.|A late train may cause one.
detour|A longer route taken to avoid part of the normal way.|Road work might require one.
shelter|A place that protects someone from weather or danger.|Wait under it if rain begins.
forecast|A statement describing what is expected in the future.|Check it before making outdoor plans.
humidity|The amount of moisture in the air.|High levels can make a hot day feel sticky.
drizzle|Rain that falls in very small drops.|You may not need a heavy raincoat for it.
breeze|A gentle movement of air.|It can move light curtains through an open window.
`),
  advanced: fromLines(`
concise|Expressing important information in few words.|An interviewer may prefer a short answer with a clear example.
succinct|Brief and clearly expressed, with no unnecessary detail.|Use it to praise an explanation that reaches the point quickly.
explicit|Stated clearly rather than left to guesswork.|A requirement of this kind tells you exactly what to do.
implicit|Suggested or understood without being directly stated.|The expectation comes from the situation, not from written instructions.
ambiguous|Open to more than one reasonable interpretation.|A date such as 04/05 can have this quality.
ambivalence|Having conflicting feelings about a choice or situation.|You may want a promotion but dislike the longer hours.
equivocal|Unclear or deliberately open to more than one interpretation.|A reply that avoids committing to either outcome can be described this way.
tentative|Provisional or not fully confirmed.|A meeting date can be changed if it has this status.
definitive|Final, decisive, or authoritative.|A conclusion may have this quality once the evidence settles the issue.
provisional|Temporary and subject to later confirmation or change.|A university can give early admission on this basis until grades are final.
plausible|Reasonable enough to seem possible or true.|You still need to test a theory with this quality.
credible|Believable because of trustworthiness or supporting evidence.|Independent corroboration can give a source this quality.
substantiate|To support a claim with evidence.|Use logs or measured results to do this with a performance claim.
corroborate|To confirm a statement by supplying independent support.|A second witness can do this for the first person's account.
infer|To reach a conclusion from evidence or reasoning.|Do this when a text suggests something without stating it.
deduce|To reach a logical conclusion from known facts.|A detective can do this by eliminating impossible explanations.
imply|To suggest something without stating it directly.|Unlike drawing an inference, this describes what the speaker does.
assert|To state something firmly, especially as true.|A person may do this before supplying evidence.
concede|To admit a point is true, often reluctantly.|In a debate, do this when the other side has a fair point.
refute|To show that a claim or argument is false.|A verified counterexample can help you do this.
qualify|To limit the scope of a statement or meet a requirement.|Say “under these conditions” to do this to a general claim.
contextualize|To put an event or statement in a wider setting so it makes sense.|Compare results with the starting conditions before interpreting them.
synthesize|To combine multiple ideas or findings into a coherent whole.|A literature review does this rather than merely listing sources.
paraphrase|To restate the same idea in different words.|Do it when expressing a source's point without copying the sentence.
discrepancy|A difference between things that should agree.|Two reports giving different totals reveal one.
ambiguity|The quality of having more than one possible meaning.|Clear labels can reduce this in a form.
inconsistency|A lack of agreement or uniformity between related things.|Two instructions that contradict each other show this.
coherence|The quality of connecting ideas into a meaningful whole.|A strong essay has this when each paragraph develops the argument.
relevance|The connection something has to the issue at hand.|A hiring panel may ask whether your example shows this to the role.
legitimate|Lawful, genuine, or reasonably justified.|It can describe a complaint supported by facts.
legible|Clear enough to read.|A handwritten signature may be hard to identify if it is not this.
accessible|Easy to reach, enter, use, or understand, including for people with disabilities.|Captions can make a video more so for viewers who cannot hear.
equitable|Fair in a way that takes different circumstances into account.|An accommodation can make an interview process more so.
impartial|Not favoring one person or side unfairly.|A reviewer with no personal stake is expected to be this.
empirical|Based on observation or experiment rather than theory alone.|A field trial supplies this kind of evidence.
subjective|Based on personal judgment or experience.|Opinions about which color looks nicer are often this.
transparent|Open and clear about reasons, methods, or decisions.|Publishing selection criteria can make a process more so.
confidential|Intended to be kept private from unauthorized people.|A personnel file usually has this status.
discretion|Careful judgment about what to say or do, or freedom to decide.|Use it when sharing something potentially sensitive.
consent|Voluntary agreement or permission to do something.|Obtain it before including a person's image in a survey report.
disclose|To make previously private or unknown information known.|Applicants may need to do this for a conflict of interest.
anonymize|To remove details that identify people from data or material.|Do this before publishing case examples if identity is not needed.
attribute|To say that something came from or was caused by a particular source.|Do this to credit an author for a quote.
endorse|To publicly support or recommend someone or something.|A former manager can do this for a colleague's candidacy.
advocate|To publicly support or argue for a cause or proposal.|A student representative may do this for quieter study rooms.
facilitation|The process of helping a group work or discuss something effectively.|A neutral organizer uses it during a difficult meeting.
mediation|Help from an independent person to resolve a disagreement.|Teams may use this before resorting to a formal complaint.
consensus|A broad agreement among members of a group.|A team can reach it after listening to all concerns.
compromise|An agreement in which each side gives up part of what it wanted.|Two colleagues can reach one by trading scheduling preferences.
alignment|Agreement or coordination about goals or direction.|Leads seek it before different teams start work.
liaison|A person or connection that helps groups communicate.|One can pass questions between a college and a placement office.
onboarding|The process of helping a new employee or user get started.|This may include introductions and account setup.
offboarding|The organized process for someone leaving a role or organization.|It can include returning equipment and transferring duties.
succession|The process of one person taking over another's role.|Planning for it helps if an important leader leaves.
retention|The act of keeping employees, users, or information over time.|An employer may track this to understand staff turnover.
turnover|The rate at which people leave an organization and are replaced.|High levels can mean a team spends much time recruiting.
probation|A trial period near the start of employment.|A contract may require it before the role is confirmed.
appraisal|A formal evaluation of someone's work or an asset's value.|An employee may discuss yearly performance during one.
competency|An ability demonstrated through behavior or performance.|A hiring rubric may score this using practical examples.
proficiency|A high degree of skill in an activity or language.|An employer may ask for evidence of it in spreadsheet work.
aptitude|A natural ability or readiness to learn something.|An assessment can examine how easily someone learns a new type of task.
credential|A document or other proof of a qualification or identity.|A verified certificate can act as one.
eligibility|The state of meeting conditions to qualify for something.|Read the rules to check it before applying for a scholarship.
prerequisite|Something required before taking a course or action.|An advanced coding class may list an introductory class as one.
certification|Official recognition that a person or product meets a standard.|A professional may earn it after an assessed training program.
endorsement|A statement supporting or recommending someone or something.|A former supervisor may give one for a colleague's application.
mentor|An experienced person who guides someone less experienced.|One can help a student decide which skills to develop.
mentorship|An ongoing relationship in which experience and guidance are shared.|A college can provide it by pairing students with graduates.
apprenticeship|A program of learning an occupation while working and being trained.|A trade can offer one to beginners entering paid work.
placement|The act of putting someone in a job or training position, or the position itself.|A university careers office can help students find one.
shortlist|A reduced list of the strongest candidates or choices.|A panel creates one before final interviews.
orientation|An introduction to a place, role, or organization.|New students may attend one on their first day.
procurement|The organized process of obtaining goods or services for an organization.|One department may compare suppliers before a major purchase.
inventory|A list or count of items held, or the items themselves.|A storeroom team checks it before restocking.
logistics|Planning and coordinating the movement of people, goods, or equipment.|Making sure supplies arrive on site needs this.
reconcile|To check separate records and bring them into agreement.|Accountants do this when comparing a ledger with a bank statement.
reimbursement|Money repaid to someone who previously paid a cost.|You can claim it after paying for approved work travel.
allocation|The process or result of assigning resources for a purpose.|A team may request it before spending project funds.
contingency|A possible problem or event that calls for a backup plan.|Budget extra time in case a key supplier is late.
mitigation|Action that reduces harm or the seriousness of a risk.|A backup plan adds this against a deadline slipping.
escalation|Passing an issue to a higher level of authority or making it more intense.|Support staff use this when they cannot authorize a refund.
fallback|An option used if the primary choice fails.|A printed agenda can be one if a projector breaks.
workaround|A temporary method for getting past a problem without fixing its cause.|A user may export from another view while a control is faulty.
rollback|A return to an earlier version or state.|A release team may use one after discovering a serious regression.
deprecation|Marking a feature as discouraged and possibly removed in the future.|A changelog may note it when recommending a replacement command.
migration|The process of moving data or work to another system or place.|Moving customer records to a new database is one.
schema|A structured definition of how data is organized.|It can list tables, fields, relationships, and rules.
repository|A managed location that stores materials such as source code and its history.|A team can record and review code changes in one.
interoperability|The ability of different products or systems to exchange information and work together.|A shared file specification can let unrelated tools open the same documents.
versioning|Tracking or naming successive states of something.|Teams use it so people can identify which release they are using.
refactoring|Restructuring code while preserving its observed behavior.|Use cleaner internals without changing expected results.
debugging|Finding and fixing the cause of a software problem.|A developer may reproduce an issue and inspect what happens.
instrumentation|Adding measurements or reporting to observe how a system behaves.|A team can record timings around a slow operation this way.
telemetry|Measurements collected automatically and sent for observation.|A dashboard may show data about app errors from this source.
latency|The time between a request or action and its response.|Low values help an application feel quick.
throughput|The amount of work completed per unit of time.|A team may express it as requests served per second.
concurrency|Handling multiple activities over overlapping periods of time.|Tasks can make progress without having to finish one before starting another.
synchronization|Coordinating timing or keeping copies consistent.|It helps match changes between a phone and a laptop.
serialization|Converting structured data into a form that can be stored or sent.|Encoding an object as JSON text is a common example.
deserialization|Reconstructing a data structure from a stored or transferred representation.|Reading JSON text back into an object is one example.
authentication|Checking that someone or something is who it claims to be.|Signing in with a password is one way to do this.
authorization|Determining what an identified person or service is allowed to do.|A signed-in user may still lack permission to edit a record.
isolation|Keeping components or activities separate to limit interference.|It can keep an experimental service from affecting the production one.
redundancy|Extra components or copies that can help if a primary one fails.|An additional supply can keep a critical service available.
reproducibility|The ability to obtain the same results again under stated conditions.|Document your steps and input data to improve it.
maintainability|How easy it is to repair, adapt, or improve something over time.|Clear code and tests can help a team achieve it.
testability|How easily something can be checked for correct behavior.|Small functions with clear inputs improve it.
portability|The ability to move or run something in a different environment.|A tool with few system-specific requirements may have this quality.
compliance|Following rules, standards, or laws that apply.|A business reviews records to check it against policy.
retrospective|A review that looks back at past work or events.|A team can hold one to decide what to do differently next time.
benchmark|A standard or measurement used as a point of comparison.|A team can run the same fixed task on two computers and compare their times.
deliverable|A concrete item or result that must be produced.|A client may expect a written report as one.
scope|The limits of what a project or task includes.|Clarify it when deciding whether a new request belongs in the plan.
threshold|A level at which a decision or change takes effect.|An alarm might sound only after readings exceed it.
criterion|One standard used to judge or decide something.|A rubric may contain several; this is the singular word.
protocol|An agreed set of rules for a process or for communication.|A network or a research team may rely on one.
incentive|Something offered to encourage a behavior or decision.|A discount can be one for booking early.
`),
}
