// Original practice material; one rhythm-marked sentence per line.
// A vertical bar supplies a second natural ordering of the same tiles.
function batch(prefix, clue, hint, lines) {
  return lines
    .trim()
    .split('\n')
    .map((line, n) => {
      const [rhythm, ...also] = line.trim().split(' | ')
      return {
        id: `sentence-extra-${prefix}-${n + 1}`,
        answer: rhythm.replaceAll(' / ', ' '),
        clue,
        hint,
        rhythm,
        also,
      }
    })
}
const beginner = [
  ...batch(
    'greet',
    'Open an everyday conversation.',
    'Find the greeting or opening question first.',
    `
Good morning / to everyone here.
It is nice / to meet you.
Thank you / for coming today.
I am glad / you could join us.
Is this / your first visit?
How is / your family doing?
Are you free / to talk now?
Have we met / before today?`,
  ),
  ...batch(
    'repeat',
    'Check what someone said.',
    'Start with the question word or the helping verb.',
    `
What did / you say?
Can you speak / more slowly?
Did you mean / this page?
How do you spell / that word?
Is that / the correct date?
Which room / did you mention?
Did the class / start already?
Can you show me / the place?`,
  ),
  ...batch(
    'route',
    'Find your way around town or campus.',
    'Keep the location phrase together.',
    `
Where is / the main gate?
Is there a bus stop / near here?
I am looking / for the science block.
Turn left / at the signal.
The lift is / beside the stairs.
This bus goes / to the market.
We should get off / at the next stop.
The room is / on the second floor.`,
  ),
  ...batch(
    'schedule',
    'Talk about a simple time or plan.',
    'Find the subject and the main action before placing the time phrase.',
    `
My train leaves / at six.
The shop opens / at nine.
Our meeting starts / after lunch. | After lunch, our meeting starts.
I will call you / tomorrow. | Tomorrow I will call you.
We have class / on Friday. | On Friday we have class.
I can come / in the evening. | In the evening I can come.
She is busy / this morning. | This morning she is busy.
Let us meet / before class.`,
  ),
  ...batch(
    'routine',
    'Describe a practical everyday habit.',
    'Look for the person doing the action and the thing involved.',
    `
I take my lunch / to college.
I drink water / before breakfast. | Before breakfast I drink water.
She keeps her notes / in a folder.
We walk home / after class. | After class we walk home.
I clean my desk / on Sundays. | On Sundays I clean my desk.
We buy vegetables / at the market.
I put my phone / on silent.
He brings a pen / to every class.`,
  ),
  ...batch(
    'shops',
    'Ask for or choose something in a shop or café.',
    'Keep each item name together and watch question order.',
    `
How much is / this notebook?
Do you have / a smaller size?
I would like / a glass of water.
Please give me / two tickets.
We need / one more chair.
Can I pay / by card?
This bag is / too heavy.
Could I have / the bill?`,
  ),
  ...batch(
    'requests',
    'Make a polite request or offer.',
    'Put the request opener before the action.',
    `
Please close / the window.
Can I borrow / your charger?
May I sit / beside you?
Please wait / by the door.
Can you help me / with this box?
Let me carry / your bag.
Please put your name / at the top.
Could you open / the door?`,
  ),
  ...batch(
    'feelings',
    'Tell someone how you feel or what you need.',
    'Place the person first, then the feeling or need.',
    `
I feel better / now. | Now I feel better.
She seems / a little nervous.
We are happy / with the result.
I need / a short break.
Are you feeling / better today?
I am worried / about the test.
My eyes are / a little tired.
This music makes me / feel calm.`,
  ),
  ...batch(
    'objects',
    'Describe which object you mean.',
    'Put a describing phrase next to the object it refers to.',
    `
This bottle belongs / to me.
That red notebook / is mine.
The blue folder / contains my notes.
The key is / inside the drawer.
I left my umbrella / near the entrance.
Those shoes are / too small.
Please take / the empty cup.
I need / the smaller box.`,
  ),
  ...batch(
    'recent',
    'Talk about a finished action.',
    'Place the past-tense verb with the person who did the action.',
    `
I found my keys / in my bag.
We finished / the first chapter.
She sent / the slides last night. | Last night she sent the slides.
I missed the bus / this morning. | This morning I missed the bus.
We visited the library / after lunch. | After lunch we visited the library.
The printer / stopped working.
He paid / for the tickets.
I wrote down / your number.`,
  ),
  ...batch(
    'preferences',
    'Say what you prefer, enjoy, or want.',
    'Keep the comparison or reason intact.',
    `
I prefer tea / to coffee.
She enjoys / drawing pictures.
We want / a quiet place to study.
I like reading / in the morning. | In the morning I like reading.
He prefers / the seat by the window.
I would rather / walk home.
I enjoy speaking / with new people.
Would you like / tea or coffee?`,
  ),
  ...batch(
    'study',
    'Use everyday English in a classroom.',
    'Keep the classroom object or study phrase together.',
    `
I did not finish / the worksheet.
Where should I put / my answer?
We are reading / chapter three.
The notes are / on the board.
This example is / easy to follow.
I have a doubt / about this step.
The teacher gave us / a short quiz.
We need time / to check our work.`,
  ),
  ...batch(
    'intro',
    'Introduce yourself or describe a new role.',
    'Say who you are before adding a detail.',
    `
I am / a computer science student.
My name is / Priya.
This is / my classmate Arjun.
I joined the club / last month. | Last month I joined the club.
I am new / to this team.
My favourite subject / is mathematics.
I enjoy / helping new students.
I live / near the campus.`,
  ),
  ...batch(
    'work',
    'Describe a simple task or project contribution.',
    'Find the action and the thing you did it to.',
    `
I wrote / the first draft.
We tested / the sign-up form.
She made / a simple chart.
I saved the file / as a PDF.
We changed / the page title.
He checked / the sample data.
I sent / the updated link.
Our team built / a booking page.`,
  ),
  ...batch(
    'technology',
    'Explain a simple technical problem or instruction.',
    'Keep the technical noun phrase together.',
    `
My laptop needs / a new charger.
The link does not / open on my phone.
Please save / a copy first.
The upload failed / on the last step.
The page looks / different on mobile.
I will restart / the program.
The report is / in the shared folder.
Can you run / this command?`,
  ),
  ...batch(
    'next',
    'Close a conversation or agree on the next action.',
    'Notice the time or next-step phrase after the main message.',
    `
Thank you / for your time.
I will send / the details soon. | Soon I will send the details.
We can talk / after the break. | After the break we can talk.
Please let me know / your plan.
I hope / to see you again.
I will check / and get back to you.
Can we meet / another day?
Have a safe trip / home.`,
  ),
]
const intermediate = [
  ...batch(
    'contrast',
    'Explain two facts that point in different directions.',
    '“But” links the main point to a contrasting fact.',
    `
The room was quiet / but the chairs were uncomfortable. | The chairs were uncomfortable but the room was quiet.
I knew the answer / but needed more time to explain it.
We wanted to leave early / but the bus was delayed.
The page loads quickly / but the text is difficult to read. | The text is difficult to read but the page loads quickly.
I enjoyed the workshop / but found the last exercise difficult.
The design looked neat / but it was hard to use on a phone. | The design was hard to use on a phone but it looked neat.
The interview was short / but we covered each topic. | We covered each topic but the interview was short.
The café had good food / but it closed before dinner.`,
  ),
  ...batch(
    'because',
    'Give a reason for an everyday choice or outcome.',
    '“Because” introduces the reason; it may begin the sentence or follow the result.',
    `
I took the earlier train / because the later one was full. | Because the later one was full, I took the earlier train.
We moved the discussion online / because the meeting room was booked. | Because the meeting room was booked, we moved the discussion online.
The team chose a smaller scope / because the deadline was close. | Because the deadline was close, the team chose a smaller scope.
I borrowed the book / because the library had a spare copy. | Because the library had a spare copy, I borrowed the book.
She walked to class / because the bus was late. | Because the bus was late, she walked to class.
I prefer a lighter bag / because I travel by metro. | Because I travel by metro, I prefer a lighter bag.
We revised the introduction / because the first version was too long. | Because the first version was too long, we revised the introduction.
He kept the receipt / because he might need to return the item. | Because he might need to return the item, he kept the receipt.`,
  ),
  ...batch(
    'sequence',
    'Describe the order of two actions.',
    'The time connector stays attached to the action it introduces.',
    `
Before I submitted the form, / I checked the contact details. | I checked the contact details before I submitted the form.
We checked the route / before leaving the station. | Before leaving the station, we checked the route.
After the interview ended, / I wrote down the questions. | I wrote down the questions after the interview ended.
I downloaded the slides / after the instructor shared them. | After the instructor shared them, I downloaded the slides.
Before the meeting started, / we tested the microphone. | We tested the microphone before the meeting started.
She washed the cup / after finishing her tea. | After finishing her tea, she washed the cup.
I saved a backup / before editing the file. | Before editing the file, I saved a backup.
After we read the instructions, / we divided the work. | We divided the work after we read the instructions.`,
  ),
  ...batch(
    'real-if',
    'Talk about a real possibility and what you will do.',
    'Keep the “if” phrase together; it can come first or last.',
    `
If the first bus is full, / we will take the next one. | We will take the next one if the first bus is full.
I will bring my laptop / if we need to test the demo. | If we need to test the demo, I will bring my laptop.
If you send the address, / I will check the route. | I will check the route if you send the address.
We will practise outdoors / if the rain stops. | If the rain stops, we will practise outdoors.
If the coach is available, / I will ask for advice. | I will ask for advice if the coach is available.
I will print a copy / if the file is ready. | If the file is ready, I will print a copy.
If the website is slow, / I will try again later. | I will try again later if the website is slow.
The class will move online / if the campus closes. | If the campus closes, the class will move online.`,
  ),
  ...batch(
    'present-perfect',
    'Talk about progress or a situation that continues.',
    'Connect “have” or “has” to the participle and look for a duration or starting point.',
    `
I have worked on this project / for two weeks. | For two weeks I have worked on this project.
She has lived near the campus / since July. | Since July she has lived near the campus.
We have finished / most of the setup.
I have not received / a reply yet. | I have not yet received a reply.
My teammate has already sent / the revised notes. | My teammate has sent the revised notes already.
I have known him / since my first semester. | Since my first semester I have known him.
So far, / we have tested three browsers. | We have tested three browsers so far.
Have you finished / the second exercise?`,
  ),
  ...batch(
    'work-ing',
    'Describe an ongoing activity or how someone improved.',
    'An “-ing” phrase can name the activity or explain how it happened.',
    `
I keep a journal / to practise writing. | To practise writing, I keep a journal.
Reading the examples aloud / helps me explain them.
We improved the form / by grouping related fields. | By grouping related fields, we improved the form.
She enjoys solving puzzles / with her classmates.
I started learning Python / during the break. | During the break I started learning Python.
By taking shorter notes, / I can follow the discussion. | I can follow the discussion by taking shorter notes.
Working with a partner / helped me finish the assignment.
He suggested adding labels / to the chart.`,
  ),
  ...batch(
    'polite-check',
    'Politely ask for a clearer answer or a practical detail.',
    'Build the polite opener first, then the detail you are asking about.',
    `
Could you tell me / when the office opens?
Would you mind / showing me the route?
Can you explain / how this tool works?
Could you let me know / which file you need?
Do you know / where the meeting is?
Would it be possible / to change the date?
Could you confirm / whether the link is correct?
Can you remind me / what I need to bring?`,
  ),
  ...batch(
    'comparisons',
    'Compare two choices using an explicit quality or constraint.',
    'Find the comparison phrase and keep its reference point after it.',
    `
This route is quicker / than the one we took yesterday.
The first option costs less / than the second one.
This explanation is easier to follow / than the original.
The new room is not as noisy / as the old one.
I feel more confident / than I did last week.
The sample is smaller / than it looks in the picture.
The notebook was cheaper / than the folder.
Our second report was clearer / than the first.`,
  ),
  ...batch(
    'relative',
    'Identify a person or thing with a descriptive clause.',
    '“Who,” “that,” or “where” adds information about the noun before it.',
    `
The student who helped us / is in my class.
This is the file / that contains the final results.
I found a café / that serves breakfast early.
The room where we practised / is upstairs.
The friend who lent me a book / studies biology.
This is the route / that avoids the main road.
The person who answered my question / works in the lab.
We need a charger / that fits this laptop.`,
  ),
  ...batch(
    'purpose',
    'Explain the purpose of a task or decision.',
    'A purpose phrase often starts with “to” or “so that”.',
    `
I brought an extra cable / to connect the display. | To connect the display, I brought an extra cable.
We added headings / to make the report easier to scan. | To make the report easier to scan, we added headings.
She took notes / so that she could share a summary.
I switched seats / to hear the speaker clearly. | To hear the speaker clearly, I switched seats.
We saved a screenshot / to show the error. | To show the error, we saved a screenshot.
He set an alarm / so that he would not miss the train.
They used a shared calendar / to avoid scheduling conflicts. | To avoid scheduling conflicts, they used a shared calendar.
I made a checklist / to prepare the demo. | To prepare the demo, I made a checklist.`,
  ),
  ...batch(
    'offer',
    'Make a tactful suggestion or agree on a small decision.',
    'Keep the suggestion opener separate from the proposed action.',
    `
Perhaps we could / start with a shorter example.
I suggest / using a simpler diagram.
What if we / test the link first?
We could ask / another teammate to review it.
Would you prefer / to meet online instead?
I think we should / keep the old version for now.
It might help / to write down a few examples.
Let us decide / who will present each section.`,
  ),
  ...batch(
    'status',
    'Update someone on progress, next steps, or a blocker.',
    'Place the main update before the detail that explains it.',
    `
I have drafted the first section / and will revise it tomorrow.
The data is ready / but the chart still needs labels.
We cannot submit the form / until the coordinator responds. | Until the coordinator responds, we cannot submit the form.
I can finish the outline / by the end of the day. | By the end of the day I can finish the outline.
Our group is waiting / for the final instructions.
I will send the notes / once I finish checking them. | Once I finish checking them, I will send the notes.
The app now loads / without showing the old error. | The app loads now without showing the old error.
We need another day / to check the remaining pages. | To check the remaining pages, we need another day.`,
  ),
  ...batch(
    'interview-skill',
    'Discuss a skill you can support with a real example.',
    'Build the skill statement around the action and its context.',
    `
I used Java / to build a small library tracker. | To build a small library tracker, I used Java.
I learned to explain technical ideas / by helping a friend prepare. | By helping a friend prepare, I learned to explain technical ideas.
My strongest contribution was / checking the edge cases.
I became more comfortable with SQL / while building the report. | While building the report, I became more comfortable with SQL.
One skill I want to improve / is presenting my work clearly.
I am interested in this role / because I enjoy solving practical problems. | Because I enjoy solving practical problems, I am interested in this role.
I reviewed the logs / to find when the failure started. | To find when the failure started, I reviewed the logs.
I can show you / the part of the project I built.`,
  ),
  ...batch(
    'repair',
    'Acknowledge a problem and explain a constructive response.',
    'Watch whether the problem and response are linked by time, cause, or contrast.',
    `
I misunderstood the task, / so I asked for a clearer example.
We missed the deadline / and agreed on a revised plan.
I noticed a mistake / while I was testing the last page. | While I was testing the last page, I noticed a mistake.
I apologised for the delay / and sent the new schedule.
The printer ran out of paper / before I finished the copies. | Before I finished the copies, the printer ran out of paper.
The first test failed, / so I checked the input.
I did not save the draft / and had to write it again.
Our notes disagreed, / so we compared them with the instructions.`,
  ),
  ...batch(
    'coordination',
    'Explain how people share work or coordinate a conversation.',
    'Look for the group, the main action, and the relationship between its parts.',
    `
While I checked the calculations, / my partner prepared the slides. | My partner prepared the slides while I checked the calculations.
We agreed to share our progress / at the start of each meeting. | At the start of each meeting, we agreed to share our progress.
My teammate sent a draft / so I could review the wording.
I asked the group / which task needed help.
We took turns / explaining what we had learned.
Each person chose one section / and confirmed the deadline.
I checked our shared notes / before asking another question. | Before asking another question, I checked our shared notes.
The group discussed two ideas / and picked the one it could test.`,
  ),
  ...batch(
    'follow-up',
    'Follow up about a meeting, result, or next step.',
    'A condition or time phrase belongs with the message it explains.',
    `
I wanted to check / whether you received my email.
Please let me know / which time would suit you.
I will share the final link / when the upload finishes. | When the upload finishes, I will share the final link.
Thank you for explaining / how the selection works.
Could you tell me / what the next step involves?
I would appreciate any feedback / on the presentation.
We can discuss the details / once you have read the draft. | Once you have read the draft, we can discuss the details.`,
  ),
]
export const extraSentences = { beginner, intermediate }
