// Original practice vocabulary. Each row is answer | suggested spoken rhythm | clue.
// Uppercase syllables mark the main stress where a word has several syllables.
// Respelling is an optional memory aid, not an accent or pronunciation score.
const fromRows = (rows) =>
  rows
    .trim()
    .split('\n')
    .filter(Boolean)
    .map((row) => {
      const [answer, rhythm, clue] = row.split('|')
      const first = answer[0].toUpperCase()
      const last = answer.at(-1).toUpperCase()
      return {
        id: 'extra-word-' + answer,
        answer,
        clue,
        hint: 'First letter: ' + first + '. Last letter: ' + last + '.',
        rhythm,
      }
    })

export const extraWords = {
  beginner: fromRows(`
book|book|A set of printed pages you read.
desk|desk|A table made for studying or working.
chair|chair|A seat for one person, usually with a back.
door|door|You open this to enter a room.
room|room|One enclosed part of a building.
floor|floor|The surface you walk on inside a room.
wall|wall|An upright surface that divides or encloses a room.
clock|clock|An object that shows the time.
phone|phone|A device you use to call or message someone.
bag|bag|A container you carry things in.
shoe|shoe|Something you wear on one foot.
shirt|shirt|A piece of clothing covering your upper body.
coat|coat|An outer layer you wear when it is cold.
hat|hat|Something you wear on your head.
pencil|PEN-suhl|A writing tool whose marks can usually be erased.
paper|PAY-per|A thin sheet you can write or print on.

water|WAW-ter|A clear liquid you drink when thirsty.
bread|bread|A baked food commonly cut into slices.
rice|rice|Small grains that are cooked and eaten.
fruit|fruit|Food such as a mango, apple, or banana.
milk|milk|A white drink people often add to tea.
sugar|SHOOG-er|Something sweet you may add to a drink.
salt|salt|A seasoning that gives food a salty taste.
spoon|spoon|A tool with a shallow bowl for eating soup.
plate|plate|A flat dish you put a meal on.
glass|glass|A transparent container to drink from.
lunch|lunch|The meal usually eaten around midday.
dinner|DIN-er|The main evening meal for many people.
market|MAR-kit|A place where goods are bought and sold.
fresh|fresh|Recently made or picked rather than old.
sweet|sweet|Having a taste like sugar or honey.
taste|tayst|To try food and notice its flavor.

bus|bus|A large road vehicle that carries many passengers.
train|trayn|A vehicle that travels on railway tracks.
road|road|A route vehicles travel along.
street|street|A road in a town with buildings along it.
river|RIV-er|A natural flow of water that crosses land.
park|park|A public area with paths, trees, or grass.
shop|shop|A place to buy goods.
station|STAY-shuhn|A place where trains stop for passengers.
map|map|A drawing that shows where places are.
path|path|A track or route usually used on foot.
bridge|brij|A structure that lets you cross a river or road.
drive|dryv|To control a moving car or other vehicle.
walk|wawk|To move on foot without running.
cycle|SY-kuhl|To ride a bicycle.
travel|TRAV-uhl|To go from one place to another.
ticket|TIK-it|A slip or digital pass that allows a journey or entry.

home|home|The place where you live.
friend|frend|Someone you like and know well.
child|chyld|A young person who is not yet an adult.
sister|SIS-ter|A female sibling.
brother|BRUH-thur|A male sibling.
family|FAM-uh-lee|A group of people related to one another.
parent|PAIR-uhnt|The father or mother of a child.
neighbor|NAY-ber|A person who lives close to you.
kind|kynd|Helpful and caring toward other people.
happy|HAP-ee|Feeling pleased or cheerful.
quiet|KWY-uht|Making little or no sound.
ready|RED-ee|Prepared to start.
tired|tyrd|Feeling that you need rest.
early|ER-lee|Before the usual or expected time.
late|layt|After the expected time.
sorry|SOR-ee|A word used to apologize.

ask|ask|To say a question aloud or in writing.
answer|AN-ser|A reply to a question.
read|reed|To look at written words and understand them.
write|ryt|To produce words on paper or a screen.
speak|speek|To say words aloud.
listen|LIS-uhn|To pay attention to what you hear.
share|shair|To let others use or see something too.
help|help|To make a task easier for someone.
give|giv|To hand or offer something to someone.
take|tayk|To pick something up and carry it away.
bring|bring|To carry something to the place someone is talking about.
start|start|To begin an action.
finish|FIN-ish|To reach the end of a task.
choose|chooz|To pick one option from several.
check|chek|To look at something to see whether it is correct.
try|try|To make an effort, even if you might not succeed.

job|job|Paid work that someone does.
work|werk|A task or activity that takes effort.
class|class|A lesson or a group learning together.
lesson|LES-uhn|One period of teaching about a topic.
study|STUH-dee|To spend time learning about something.
test|test|A set of questions used to check learning.
grade|grayd|A mark that shows how well you did.
score|skor|The number of points you earn.
note|noht|A short written record of something important.
draft|draft|A version you can change before it is final.
file|fyl|A digital item containing saved information.
folder|FOHL-der|A place to organize documents or files together.
screen|skreen|The surface on which a device displays information.
mouse|mows|A small device that moves the pointer on a computer.
code|kohd|Instructions written for a computer to follow.
bug|bug|A problem that makes software behave incorrectly.

fix|fix|To make something work correctly again.
save|sayv|To keep your work so you can return to it later.
open|OH-puhn|To make something no longer closed.
close|klohz|To shut something that was open.
search|serch|To look for something you want to find.
send|send|To make a message go to another person.
reply|rih-PLY|To respond to a message or question.
email|EE-mayl|A message sent electronically to an address.
call|kawl|To contact someone by phone or voice.
plan|plan|An idea for how to do something in the future.
goal|gohl|A result you are trying to reach.
step|step|One part of a process.
task|task|A piece of work that needs doing.
list|list|Items written one after another.
page|payj|One side of one sheet in a book.
point|poynt|A single idea or detail in a discussion.

time|tym|What a clock measures.
week|week|A period of seven days.
month|munth|One of the twelve main parts of a year.
night|nyt|The dark part of the day when people usually sleep.
morning|MOR-ning|The first part of the day before noon.
today|tuh-DAY|The day that is happening now.
rain|rayn|Water that falls from clouds.
wind|wind|Moving air that you can feel outdoors.
cloud|klowd|A visible mass of tiny water droplets in the sky.
shade|shayd|An area where direct sunlight is blocked.
light|lyt|What lets your eyes see things.
color|KUH-ler|A feature such as red, blue, or green.
white|wyt|The color of clean snow.
black|blak|The darkest color.
large|larj|Big in size.
tiny|TY-nee|Very small.
`),
  intermediate: fromRows(`
practice|PRAK-tis|To repeat an activity so you can do it better.
question|KWES-chuhn|A sentence that asks for information.
example|ig-ZAM-puhl|A specific case used to make an idea clearer.
reason|REE-zuhn|An explanation of why something happened.
result|rih-ZULT|What you get at the end of an activity.
method|METH-uhd|An organized way of doing something.
review|rih-VYOO|To look at something again before deciding if it is ready.
repeat|rih-PEET|To do or say something again.
mistake|mih-STAYK|An action or choice that was not correct.
progress|PRAH-gress|Forward movement toward a goal.
effort|EF-ert|The work or energy you put into a task.
success|suk-SESS|Achieving something you intended to do.
purpose|PER-puhs|The reason something is done or exists.
advice|ad-VYS|A suggestion about what you should do.
support|suh-PORT|Help with a task or a difficult situation.
benefit|BEN-uh-fit|A useful or helpful effect.

meeting|MEE-ting|An arranged time for people to discuss something.
office|AW-fis|A room or building people use to do their jobs.
manager|MAN-uh-jer|Someone responsible for a team or part of a business.
customer|KUS-tuh-mer|Someone who buys goods or pays for a service.
service|SER-vis|Work or help provided to someone.
project|PRAH-jekt|A planned piece of work with a particular goal.
report|rih-PORT|A written or spoken account of findings.
message|MES-ij|Information sent from one person to another.
request|rih-KWEST|A polite or formal way to ask for something.
contact|KON-takt|A person you can reach for information or help.
address|uh-DRESS|The details that identify where you live or receive mail.
projector|pruh-JEK-ter|A device that casts a large picture onto a screen.
calendar|KAL-uhn-der|A chart or app used to see dates and plan events.
schedule|SKED-jool|A plan that gives times for tasks or events.
budget|BUJ-it|A plan for how much money is available to spend.
account|uh-KOWNT|A record or profile used to access a service.

browser|BROW-zer|A program you use to open and view websites.
website|WEB-syt|A group of related pages available online.
program|PROH-gram|A set of instructions a computer can run.
function|FUNK-shuhn|A reusable piece of code that performs an operation.
variable|VAIR-ee-uh-buhl|A named value in a program that can often change.
array|uh-RAY|An ordered collection indexed by position.
object|OB-jekt|A value in code that can group data and behavior.
server|SER-ver|A system that responds to requests from other computers.
client|KLY-uhnt|An app or computer that makes requests to a server.
button|BUT-uhn|An on-screen control you press to cause an action.
display|dih-SPLAY|To show information on a screen.
device|dih-VYS|A piece of equipment made for a particular job.
network|NET-werk|A group of computers or devices connected together.
password|PASS-werd|A secret word or string used to enter an account.
install|in-STAWL|To set up software so that it can be used.
update|up-DAYT|To add newer information or make a newer version.

airport|AIR-port|A place where passengers board or leave aircraft.
journey|JER-nee|Travel from one place to another, often over some distance.
arrival|uh-RY-vuhl|The act or time of reaching a place.
departure|dih-PAR-cher|The act or time of leaving a place.
luggage|LUG-ij|The bags you take when you travel.
backpack|BAK-pak|A bag carried on your back with shoulder straps.
platform|PLAT-form|The raised area where people wait to board a train.
passenger|PAS-in-jer|Someone traveling in a vehicle they are not driving.
crossing|KRAW-sing|A place where people can walk across a road.
traffic|TRAF-ik|Vehicles moving along a road, especially when there are many.
entrance|EN-truhns|A place or door through which people go inside.
destination|des-tuh-NAY-shuhn|The place someone plans to reach on a trip.
direction|dih-REK-shuhn|The way in which someone or something moves.
distance|DIS-tuhns|How far apart two places are.
location|loh-KAY-shuhn|A particular place or position.
route|root|The way you follow to reach a place.

weather|WETH-er|Outdoor conditions such as rain, wind, or sunshine.
season|SEE-zuhn|A part of the year with typical weather conditions.
blanket|BLANG-kit|A warm covering used on a bed.
medicine|MED-uh-sin|Something used to treat an illness.
doctor|DOK-ter|A trained person who treats people who are ill.
exercise|EK-ser-syz|Physical activity done to stay fit.
healthy|HEL-thee|In good physical condition or good for your body.
energy|EN-er-jee|The strength needed to be active.
restful|REST-fuhl|Making you feel calm and able to rest.
comfortable|KUMF-ter-buhl|Feeling relaxed and physically at ease.
pleasant|PLEZ-uhnt|Enjoyable or nice to experience.
patient|PAY-shuhnt|Able to wait calmly without getting upset.
careful|KAIR-fuhl|Taking care to avoid mistakes or harm.
useful|YOOS-fuhl|Helping you achieve something.
simple|SIM-puhl|Easy to understand or do.
common|KOM-uhn|Something that happens or appears often.

pardon|PAR-duhn|A polite word used when asking someone to repeat something.
politely|puh-LYT-lee|In a way that shows respect and good manners.
greeting|GREE-ting|Words or actions used to welcome someone.
invite|in-VYT|To ask someone to come to an event.
visit|VIZ-it|To go somewhere or see someone for a short time.
cousin|KUZ-uhn|The child of your aunt or uncle.
relative|REL-uh-tiv|A member of your family.
teacher|TEE-cher|Someone who helps students learn.
student|STOO-duhnt|A person learning at a school or college.
partner|PART-ner|Someone you work with on an activity.
teammate|TEEM-mayt|A person who belongs to the same team as you.
neighborly|NAY-ber-lee|Friendly and willing to help people living nearby.
conversation|kon-ver-SAY-shuhn|An informal exchange in which people speak and listen.
opinion|uh-PIN-yuhn|What someone thinks or believes about a topic.
discuss|dis-KUS|To talk about an idea or problem together.
suggest|suhg-JEST|To offer an idea for someone to consider.

confirm|kuhn-FERM|To make clear that something is true or decided.
cancel|KAN-suhl|To decide that a planned event will not happen.
deliver|dih-LIV-er|To take a package or message to its destination.
collect|kuh-LEKT|To gather items into one place.
organize|OR-guh-nyz|To arrange things so they are easier to use.
compare|kuhm-PAIR|To look for similarities or differences between things.
decide|dih-SYD|To make a choice after considering the options.
notice|NOH-tis|To become aware of something.
describe|dih-SKRYB|To use words to say what something is like.
discover|dih-SKUH-ver|To find or learn something for the first time.
record|rih-KORD|To save sound, video, or information so it can be used later.
connect|kuh-NEKT|To join two things or bring them into contact.
repair|rih-PAIR|To fix a broken or damaged object.
replace|rih-PLAYS|To put a different item in the place of the old one.
remove|rih-MOOV|To take something away from a place or group.
include|in-KLOOD|To make something a part of a larger group.

beginner|bih-GIN-er|Someone who is just starting to learn a skill.
graduate|GRAJ-oo-it|A person who has finished a degree or course of study.
college|KOL-ij|A place where people study after leaving school.
subject|SUB-jekt|An area of knowledge, such as history or mathematics.
chapter|CHAP-ter|A numbered or titled section of a book.
summary|SUM-uh-ree|A short version containing the main points.
article|AR-tuh-kuhl|A piece of writing published in a newspaper or on a website.
library|LY-brer-ee|A place where people can use or borrow books.
document|DOK-yuh-muhnt|A written record, often saved as a file.
tutorial|too-TOR-ee-uhl|A lesson that guides you through how to do a task.
video|VID-ee-oh|Recorded moving pictures.
picture|PIK-cher|An image such as a drawing or photograph.
design|dih-ZYN|A plan for how something should look or work.
working|WER-king|Operating or doing its job correctly.
quality|KWOL-uh-tee|How good something is or how well it meets a standard.
`),
  advanced: fromRows(`
communication|kuh-myoo-ni-KAY-shuhn|The exchange of information between people or systems.
cooperation|koh-op-uh-RAY-shuhn|Working together to achieve a shared result.
coordination|koh-or-di-NAY-shuhn|Organizing people or actions so they work together smoothly.
presentation|prez-uhn-TAY-shuhn|A prepared talk that shares information with an audience.
introduction|in-truh-DUK-shuhn|An opening that says who someone is or what a topic is about.
conclusion|kuhn-KLOO-zhuhn|The final part that draws a result or wraps up an explanation.
recommendation|rek-uh-men-DAY-shuhn|A considered suggestion about what action to take.
explanation|ek-spluh-NAY-shuhn|A statement that makes a fact or idea clear.
instruction|in-STRUK-shuhn|A direction that tells someone what to do.
information|in-fer-MAY-shuhn|Facts or details about something.
permission|per-MISH-uhn|Agreement that allows someone to do something.
invitation|in-vi-TAY-shuhn|A request for someone to attend or take part.
participation|par-tis-uh-PAY-shuhn|Taking part in an activity.
discussion|dih-SKUSH-uhn|A conversation focused on a particular topic.
negotiation|nih-goh-shee-AY-shuhn|A discussion intended to reach an agreement.
agreement|uh-GREE-muhnt|A shared decision or statement accepted by two or more sides.

assessment|uh-SES-muhnt|A process of judging knowledge, skill, or performance.
evaluation|ih-val-yoo-AY-shuhn|A careful judgment of the value or effectiveness of something.
achievement|uh-CHEEV-muhnt|A result earned through effort or skill.
performance|per-FOR-muhns|How well a person or system carries out a task.
experience|ik-SPEER-ee-uhns|Knowledge gained by doing or living through something.
qualification|kwol-uh-fuh-KAY-shuhn|A credential or ability that makes someone eligible for a role.
certificate|ser-TIF-uh-kit|A document confirming an achievement or completion.
portfolio|port-FOH-lee-oh|A collection showing examples of your work.
application|ap-lih-KAY-shuhn|A formal request such as one to be considered for a job.
candidate|KAN-dih-dayt|A person being considered for a job or opportunity.
recruitment|rih-KROOT-muhnt|The process of finding and hiring suitable people.
employment|em-PLOY-muhnt|The state of having paid work.
internship|IN-tern-ship|A temporary role for gaining supervised work experience.
opportunity|op-er-TOO-nuh-tee|A situation that makes a useful action possible.
professional|pruh-FESH-uh-nuhl|Relating to work or behaving with the care expected at work.
motivation|moh-tuh-VAY-shuhn|The reason or drive behind an action.

analysis|uh-NAL-uh-sis|A detailed examination of parts to understand a whole.
algorithm|AL-guh-rith-uhm|A defined sequence of steps for solving a problem.
database|DAY-tuh-bays|An organized collection of data that can be queried or updated.
interface|IN-ter-fays|A shared boundary or contract through which parts interact.
prototype|PROH-tuh-typ|An early model built to test an idea before making the final version.
software|SOFT-wair|Programs and instructions that run on computer equipment.
hardware|HARD-wair|The physical parts of a computer or electronic device.
deployment|dih-PLOY-muhnt|Putting software into an environment where it can run or be used.
configuration|kuhn-fig-yuh-RAY-shuhn|The chosen settings or arrangement that control a system.
integration|in-tuh-GRAY-shuhn|Combining parts so they operate together.
automation|aw-tuh-MAY-shuhn|Using systems to carry out work with little manual activity.
validation|val-uh-DAY-shuhn|Checking that inputs or results meet required rules.
verification|ver-uh-fuh-KAY-shuhn|Checking that a claim or result is what it says it is.
documentation|dok-yuh-men-TAY-shuhn|Written material explaining how something is built or used.
diagnosis|dy-ug-NOH-sis|Finding the likely cause of a fault or illness.
maintenance|MAYN-tuh-nuhns|Work that keeps something in good working condition.

accuracy|AK-yuh-ruh-see|How close a result is to the correct value.
precision|prih-SIZH-uhn|The degree of exactness in a measurement or statement.
consistency|kuhn-SIS-tuhn-see|Remaining similar in quality or behavior over time.
adaptability|uh-dap-tuh-BIL-uh-tee|The ability to adjust to new conditions.
flexibility|flek-suh-BIL-uh-tee|The ability to change plans or methods when needed.
creativity|kree-ay-TIV-uh-tee|The ability to produce original or imaginative ideas.
curiosity|kyoor-ee-OS-uh-tee|A desire to know or learn more about something.
initiative|ih-NISH-uh-tiv|Taking the first useful action without needing to be told.
confidence|KON-fih-duhns|Belief in your ability to handle a situation.
independence|in-duh-PEN-duhns|The ability to act without relying on someone else.
accountability|uh-kown-tuh-BIL-uh-tee|Being answerable for your actions and their results.
integrity|in-TEG-ruh-tee|Acting honestly and following strong principles.
leadership|LEE-der-ship|The ability to guide or influence a group.
ownership|OH-ner-ship|Taking charge of a task and seeing it through.
persistence|per-SIS-tuhns|Continuing to work despite obstacles.
resilience|rih-ZIL-yuhns|The ability to recover and keep going after difficulty.

strategy|STRAT-uh-jee|A broad plan for achieving a long-term aim.
objective|uhb-JEK-tiv|A specific result you intend to reach.
priority|pry-OR-uh-tee|Something considered more important than other tasks.
constraint|kuhn-STRAYNT|A limit that restricts what can be done.
assumption|uh-SUMP-shuhn|Something treated as true before it has been verified.
requirement|rih-KWY-er-muhnt|A condition that must be met for a task or product.
alternative|awl-TER-nuh-tiv|Another option that could be chosen instead.
approach|uh-PROHCH|A way of dealing with a problem or task.
sequence|SEE-kwuhns|A set of items or actions in a particular order.
milestone|MYL-stohn|An important checkpoint in a project or process.
timeline|TYM-lyn|A plan or record of events arranged by date or time.
dependency|dih-PEN-duhn-see|Something that must be available before other work can continue.
estimate|ES-tuh-mit|An approximate calculation of a cost, time, or amount.
measurement|MEZH-er-muhnt|The result of finding the size or amount of something.
comparison|kuhm-PAIR-uh-suhn|An examination of similarities and differences.
decision|dih-SIZH-uhn|A choice reached after considering information or options.

implementation|im-pluh-men-TAY-shuhn|Putting a plan, design, or method into actual use.
optimization|op-tuh-muh-ZAY-shuhn|Making something work as well as possible under its limits.
accessibility|ak-ses-uh-BIL-uh-tee|Making something usable by people with a range of abilities.
reliability|rih-ly-uh-BIL-uh-tee|The ability to keep working as expected over time.
availability|uh-vay-luh-BIL-uh-tee|How often a service can be used when it is needed.
compatibility|kuhm-pat-uh-BIL-uh-tee|The ability of different parts to work together.
scalability|skay-luh-BIL-uh-tee|The ability to handle growing demands without breaking down.
adaptation|ad-ap-TAY-shuhn|A change made so something fits a new situation.
revision|rih-VIZH-uhn|A version changed after review or feedback.
iteration|it-uh-RAY-shuhn|One repeat of a process, often with small changes.
refinement|rih-FYN-muhnt|An adjustment that improves details.
experiment|ik-SPER-uh-muhnt|A controlled trial used to test an idea.
observation|ob-zer-VAY-shuhn|A detail recorded by watching or measuring something.
interpretation|in-ter-pruh-TAY-shuhn|An explanation of what a result or statement means.
investigation|in-ves-tuh-GAY-shuhn|A careful search for facts about a problem or event.
inspection|in-SPEK-shuhn|A close examination to find defects or check requirements.

community|kuh-MYOO-nuh-tee|People connected by a place, interest, or shared activity.
contribution|kon-truh-BYOO-shuhn|Something you give or do to help a shared effort.
volunteer|vol-uhn-TEER|Someone who offers their time and help without payment.
membership|MEM-ber-ship|The status of belonging to a group or organization.
partnership|PART-ner-ship|An arrangement in which two or more sides work together.
relationship|rih-LAY-shuhn-ship|A connection between people, groups, or things.
connection|kuh-NEK-shuhn|A link between two or more things or people.
perspective|per-SPEK-tiv|A particular way of looking at a situation.
understanding|un-der-STAN-ding|Knowledge of what something means or how it works.
awareness|uh-WAIR-nuhs|Knowing that something exists or is happening.
appreciation|uh-pree-shee-AY-shuhn|Recognition of the value of someone or something.
recognition|rek-uhg-NISH-uhn|Public or personal acknowledgment of an achievement.
respectful|rih-SPEKT-fuhl|Showing consideration for others and their views.
courteous|KER-tee-uhs|Showing good manners toward others.
considerate|kuhn-SID-er-it|Thinking about how your actions affect other people.
coherent|koh-HEER-uhnt|Easy to follow because the ideas fit together logically.

articulate|ar-TIK-yuh-layt|To express an idea clearly in words.
summarize|SUM-uh-ryz|To present only the main points of a longer account.
demonstrate|DEM-uhn-strayt|To show how something works or provide evidence of an ability.
contribute|kuhn-TRIB-yoot|To give effort, work, or ideas toward a shared goal.
emphasize|EM-fuh-syz|To make one point stand out as especially important.
elaborate|ih-LAB-uh-rayt|To explain something with more detail.
facilitate|fuh-SIL-uh-tayt|To make an activity easier to carry out.
illustrate|IL-uh-strayt|To make an idea clearer through an example or picture.
distinguish|dih-STING-gwish|To recognize or explain a difference between two things.
accomplish|uh-KOM-plish|To complete a task or reach something you aimed for.
verify|VER-uh-fy|To check whether a claim or result is correct.
anticipate|an-TIS-uh-payt|To expect something before it happens and prepare for it.
resolve|rih-ZOLV|To find a solution to a problem or disagreement.
acknowledge|ak-NOL-ij|To say clearly that you have received or recognized something.
recommend|rek-uh-MEND|To suggest an option that you think is a good choice.
`),
}
