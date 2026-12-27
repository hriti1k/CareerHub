// Original Sentence Builder prompts. Slash marks a thought group; pipe marks an accepted alternative.
function group(prefix, clue, hint, text) {
  return text.trim().split('\n').map((line, index) => {
    const [rhythm, ...also] = line.trim().split(' | ')
    return { id: `sentence-more-${prefix}-${index + 1}`, answer: rhythm.replaceAll(' / ', ' '), clue, hint, rhythm, also }
  })
}
const beginner = [
...group('arrival','Speak when you arrive or meet someone.','Put the greeting or question opener first.',`
Hello everyone, / I found the room.
Welcome / to the library.
It is good / to see you.
I came / with my sister.
Are you here / for the workshop?
My cousin is / visiting us.
Is this seat / taken?
We are / in the right place.`),
...group('shopping','Ask for an item or check a payment.','Keep quantities and item names together.',`
I need / three envelopes.
Are these pens / on sale?
Can I have / a paper bag?
This shirt is / the right size.
Please count / the change.
Do you take / cash here?
The card reader / is not working.
I bought / a new ruler.`),
...group('food','Talk about a meal or place an order.','Keep the dish or ingredient name together.',`
Could I have / some soup?
We ordered / two bowls of rice.
The tea is / too sweet.
I do not eat / eggs.
Does this dish / contain nuts?
Please bring / another spoon.
I packed / an apple for lunch.
She makes / fresh bread.`),
...group('route','Ask for directions or describe transport.','Keep each place phrase together.',`
Follow the path / to the lake.
The bus stops / outside the school.
Where can I park / my bicycle?
I am walking / to the station.
Please use / the side entrance.
The bridge is / across the river.
We are waiting / at the crossing.
Which train / goes downtown?`),
...group('ongoing','Describe an action in progress.','Keep “is”, “am”, or “are” with the action ending in “-ing”.',`
The children are playing / in the yard.
My father is making / dinner.
I am sending / the invitation.
He is looking / for his glasses.
They are waiting / for the lift.
We are sorting / old photographs.
Is the dog / sleeping?
She is copying / the address.`),
...group('habit','Describe something people do regularly.','Find the action and keep the frequency phrase intact.',`
We often eat / on the balcony. | We eat often on the balcony.
She always brings / an extra pencil.
They rarely miss / the morning bus.
I usually read / before bed. | Before bed I usually read.
He cycles to work / every weekday. | Every weekday he cycles to work.
I feed the cat / each morning. | Each morning I feed the cat.
My brother sometimes cooks / for us. | Sometimes my brother cooks for us.
We never leave / the door unlocked.`),
...group('past','Say what happened using the simple past.','Find the past-tense verb and the person or thing involved.',`
The rain stopped / at noon. | At noon the rain stopped.
My aunt brought / some flowers.
I lost / my library card.
We caught / the last train.
They invited us / to lunch.
He forgot / his umbrella.
I heard / a loud noise.
The package arrived / yesterday. | Yesterday the package arrived.`),
...group('plan','Share a plan or a next action.','Keep “will” next to the basic action verb.',`
I will wash / the cups.
We will leave / after breakfast. | After breakfast we will leave.
She will bring / the speaker.
They will meet us / at the gate. | At the gate they will meet us.
I will take / the later train.
Can we start / next Monday?
He will check / his messages.
We are going / to visit the museum.`),
...group('phone','Make a phone request or leave a message.','Start with the request or what you want someone to know.',`
Could you call me / after four?
Can I leave / a message?
I cannot hear you / clearly.
The line is / busy now. | Now the line is busy.
Please send me / the address.
I will text you / the room number.
Is this / your new number?
Who is / calling, please? | Please, who is calling?`),
...group('class','Ask for a classroom item or explain a study action.','Find the verb and the study material it refers to.',`
I borrowed / a book on networks.
We opened / our laptops.
Can you read / the first paragraph?
The homework is / in my backpack.
I marked / the difficult words.
Please underline / the main idea.
We have / a group assignment.
I need / another sheet of paper.`),
...group('senses','Use a simple description for a state or feeling.','Put the adjective after the linking verb.',`
The classroom is / too warm.
My hands feel / cold.
The lift looks / empty.
I am excited / about the trip.
The question sounds / familiar.
This lemon tastes / sour.
The paper feels / smooth.
These seats are / comfortable.`),
...group('contribute','Describe a straightforward role, skill, or completed task.','Keep the job task or skill phrase together.',`
I know / basic SQL.
Our team needs / a note taker.
I recorded / the meeting notes.
She designed / the welcome screen.
He added / a search button.
I answered / three support messages.
We checked / the spelling.
I joined / the design team.`),
...group('amount','Describe how much or how many are available.','Keep each amount next to the object being counted.',`
We have / enough chairs.
There are / two free desks.
I need / a few minutes.
We found / only one socket. | We only found one socket.
She filled / half the bottle.
There is / some space here.
Both laptops / need charging.
None of the windows / are open.`),
...group('inquire','Ask a practical question at work or college.','Begin with the question word if there is one.',`
When does / the office close?
Who has / the room key?
Which file / should I open?
How can I / print this page?
Where do we / collect our forms?
Can I use / this computer?
Is the class / recorded?
Who wrote / the meeting summary?`),
...group('appreciate','Close an exchange or acknowledge someone’s help.','Start with the appreciation or the next action.',`
Thanks / for your help.
I appreciate / the quick reply.
I will check / my calendar.
Enjoy / the rest of your day.`),
]
const intermediate = [
...group('indirect','Request information without a second direct question.','After the opener, put the subject before the verb in the indirect question.',`
Would you tell me / when the desk closes?
Do you remember / who sent the invitation?
I would like to know / how the marks were counted.
Can you explain / why the second result is different?
Do you know / whether the tutor is free?
Could you show me / where the charger goes?
Please explain / what the blue line represents.
I wonder / how long the update will take.`),
...group('changing-plan','Explain why an arrangement changed.','Keep the reason attached to the action it explains.',`
We switched rooms / because the projector failed. | Because the projector failed, we switched rooms.
Since the office was closed, / I left a note. | I left a note since the office was closed.
I called a taxi / because I was carrying two boxes. | Because I was carrying two boxes, I called a taxi.
The path was blocked, / so we used the main road.
I sent a reminder / because nobody had replied. | Because nobody had replied, I sent a reminder.
As the lift was full, / we took the stairs. | We took the stairs as the lift was full.
The library had no copies, / so I asked to borrow yours.
We postponed the rehearsal / because half the group was absent. | Because half the group was absent, we postponed the rehearsal.`),
...group('finished-before','Show a completed action that came before another past action.','Use “had” with the earlier action when the sentence looks back from another event.',`
I had put the kettle on / before our guests arrived. | Before our guests arrived, I had put the kettle on.
The seminar had already begun / when we entered the room. | When we entered the room, the seminar had already begun.
By the time I got home, / my sister had cooked dinner. | My sister had cooked dinner by the time I got home.
We had copied the notes / before the screen went blank. | Before the screen went blank, we had copied the notes.
The rain had stopped / when the match resumed. | When the match resumed, the rain had stopped.
She had printed the name tags / before we changed the guest list. | Before we changed the guest list, she had printed the name tags.
Someone had locked the gate / by the time I arrived. | By the time I arrived, someone had locked the gate.
Their team had found the cause / before the second call. | Before the second call, their team had found the cause.`),
...group('possibility','Discuss uncertainty or a possible explanation.','Use the base form after “might”, “may”, or “could”.',`
The new session might start / ten minutes late.
She may have saved / the file under another name.
That could explain / why the totals disagree.
We might need / a different adapter.
The room may still be / available tomorrow.
He could be waiting / near the other entrance.
I might ask / for a second opinion.
The change could affect / people using older phones.`),
...group('choose-advice','Offer practical advice about a choice.','Place the advice before the action you recommend.',`
You should keep a receipt / in case you need it. | In case you need it, you should keep a receipt.
It would help / to check both addresses.
Try reading the paragraph aloud / before changing it. | Before changing it, try reading the paragraph aloud.
I would avoid / scheduling both calls together.
We should confirm the room / before printing the signs. | Before printing the signs, we should confirm the room.
If you are unsure, / start with a question. | Start with a question if you are unsure.
You could use a smaller image / to save space. | To save space, you could use a smaller image.
The safest option is / to keep the original copy.`),
...group('describe-which','Use a relative clause to identify a specific person or thing.','Keep the clause beginning with “who”, “which”, or “that” next to the noun it describes.',`
People who miss the first session / can watch the recording.
The report that you emailed / contains the full schedule.
The book which explains the method / is on loan.
The lecturer who taught us statistics / is retiring.
We chose a room / that overlooks the garden.
The chair that needs repair / is beside the door.
The note which mentions the deadline / is on the noticeboard.
The person who signed the receipt / collected the order.`),
...group('contrasting-needs','Acknowledge a difficulty without losing the main point.','“Although” introduces a contrast; it may start or follow the main clause.',`
Although the hall was busy, / we could hear the speaker. | We could hear the speaker although the hall was busy.
The exercise was useful / although the instructions were brief. | Although the instructions were brief, the exercise was useful.
Although I was new to the team, / I offered to take notes. | I offered to take notes although I was new to the team.
We managed to arrive on time / although our bus was delayed. | Although our bus was delayed, we managed to arrive on time.
Although the recipe looks long, / it uses ordinary ingredients. | It uses ordinary ingredients although the recipe looks long.
The chart still makes sense / although some labels are missing. | Although some labels are missing, the chart still makes sense.
Although I had little experience, / I asked to present. | I asked to present although I had little experience.
The first interview was useful / although I did not get the role. | Although I did not get the role, the first interview was useful.`),
...group('conference','Manage your turn in a group discussion.','Build the request before pointing to the discussion topic.',`
Could I add one point / about the schedule?
May I finish the example / before we vote? | Before we vote, may I finish the example?
Could we return / to the budget question?
I agree with the aim / but not with the deadline.
Could you expand / on that last point?
I am not sure / we mean the same thing.
Before we move on, / can we confirm the decision? | Can we confirm the decision before we move on?
Let me explain / why I reached that conclusion.`),
...group('report-past','Tell a colleague what someone said or requested.','After the reporting verb, keep the statement or request in its normal order.',`
Priya said / she would review the draft.
The librarian asked us / to return the books by Friday.
Our tutor explained / that the dates had changed.
She said / the manager had approved the budget.
The speaker told us / to turn off our phones.
He asked whether / I had spare headphones.
They mentioned / that the front door would be locked.
Arun reminded me / to bring my proof of address.`),
...group('measurement','Compare practical differences between two choices.', 'Keep “than” or “as” with the thing you compare against.',`
The new charger is lighter / than the one I borrowed.
Training on Tuesday is not as convenient / as training on Friday.
The small room seats fewer people / than the main hall.
The second route takes longer / than the first.
My latest draft is shorter / than the version you read.
The written instructions seem clearer / than the diagram.
This microphone picks up less background noise / than mine.
Our new timetable gives us more time / than last term's.`),
...group('polite-decline','Decline an offer or suggest a workable alternative.','Place the constraint alongside what you can or cannot offer.',`
I cannot join the morning call, / but I can send my notes.
Thanks for asking, / but I already have plans.
I would prefer to meet in person / if that works for you. | If that works for you, I would prefer to meet in person.
I am unable to stay late / because I have another appointment. | Because I have another appointment, I am unable to stay late.
I cannot commit to that date / until I check the timetable. | Until I check the timetable, I cannot commit to that date.
I would rather send the file / than share my screen.
We cannot offer a refund, / but we can replace the item.
I can take the first shift / instead of staying late.`),
...group('interview-evidence','Give a specific piece of evidence about your contribution.','Keep your contribution before its result or explanation.',`
I built a form / that lets users update their address.
I reported two issues / that stopped the demo from running.
My tests covered cases / that had been missed before.
We asked three classmates / to try the prototype.
I wrote the setup guide / so new members could run the app.
I checked the calculations / against a manual example.
My supervisor noticed / that the notes were easier to search.
I created a checklist / that the group reused next week.`),
...group('request-details','Ask about work expectations before making a commitment.','Put the polite opener before the timing or expectation.',`
Could you tell me / what success looks like in this role?
When would you like me / to send the completed task?
I would like to know / how feedback is usually shared.
Could you confirm / which days the team meets?
Is there someone / I can contact with questions?
May I ask / what the training covers?
Would you mind explaining / how the team divides its work?
Could I see an example / before I start the assignment? | Before I start the assignment, could I see an example?`),
...group('while','Describe overlapping events or interruptions.','Attach “while” to the background activity and “when” to the event that happened.',`
While I was cooking, / the lights went out. | The lights went out while I was cooking.
I was reading the guide / when the tutor arrived. | When the tutor arrived, I was reading the guide.
While we were waiting, / I reviewed my notes. | I reviewed my notes while we were waiting.
She took photos / while her brother chose the route. | While her brother chose the route, she took photos.
We were testing the display / when someone restarted the computer. | When someone restarted the computer, we were testing the display.
While I prepared the answer, / the panel made notes. | The panel made notes while I prepared the answer.
I heard a knock / while I was filing the receipts. | While I was filing the receipts, I heard a knock.
When the rain started, / we were crossing the courtyard. | We were crossing the courtyard when the rain started.`),
...group('specific-adverb','Use an adverb to say how an action happened.','Keep the manner word near the action it describes.',`
We carefully moved / the equipment downstairs. | We moved the equipment downstairs carefully.
She quietly asked / for another copy. | She asked quietly for another copy.
I will gladly help / with the rehearsal. | I will help gladly with the rehearsal.
He answered the question / honestly. | He honestly answered the question.
We checked the cabinet / thoroughly. | We thoroughly checked the cabinet.`),
]
const advanced = [
...group('qualified-claim','Make a claim without overstating the evidence.','Place the caveat next to the clause whose scope it limits.',`
The survey suggests a preference / but does not establish a cause.
From the examples I reviewed, / the new form seems easier to use. | The new form seems easier to use from the examples I reviewed.
I can confirm the booking / but not the exact start time.
Our figures are estimates / rather than final totals.
The results are encouraging, / though the sample is small. | Though the sample is small, the results are encouraging.
That explanation is plausible / but needs more evidence.
Within this budget, / the shorter route is the better option. | The shorter route is the better option within this budget.
The first trial went well / without proving that the process scales.`),
...group('balanced-choice','Compare approaches by making their trade-offs explicit.','Keep the comparison attached to the benefit or limitation it qualifies.',`
We gained flexibility / at the cost of a longer setup.
A shorter form reduces effort / without answering every question.
The slower method is worthwhile / when a mistake would be expensive. | When a mistake would be expensive, the slower method is worthwhile.
This solution saves time now / but may require more maintenance later.
The written guide reaches everyone, / whereas the live session allows questions.
Rather than expanding the scope, / we strengthened the existing feature. | We strengthened the existing feature rather than expanding the scope.
The cheaper option suits this task / as long as the data fits. | As long as the data fits, the cheaper option suits this task.
I chose the clearer interface / even though it took longer to build. | Even though it took longer to build, I chose the clearer interface.`),
...group('professionally-disagree','Disagree respectfully without dismissing the other person.','Find the agreement, concern, or alternative before its explanation.',`
I see the advantage, / but I would test it with new users first.
I agree that speed matters, / although accuracy is more important here. | Although accuracy is more important here, I agree that speed matters.
Could we measure the delay / before deciding what to change? | Before deciding what to change, could we measure the delay?
I would challenge the assumption / that every visitor has an account.
We share the same goal / but disagree about the best route.
I am not convinced / that another meeting would resolve the issue.
I understand your concern; / my concern is the extra maintenance.
There may be a simpler way / to achieve the same result.`),
...group('clarify-scope','Clarify what is included in a task before accepting it.','Use the indirect question or clause after the clarification opener.',`
I would like to clarify / who is responsible for the final approval.
Could you confirm / whether the estimate includes accessibility testing?
Before I commit to a date, / I need to know what the review involves. | I need to know what the review involves before I commit to a date.
The plan covers initial training / but excludes ongoing support.
Please distinguish the mandatory changes / from the ones we can postpone.
Could we agree on / what counts as a successful pilot?
I can estimate the work / once we agree on the acceptance criteria. | Once we agree on the acceptance criteria, I can estimate the work.
What remains unclear / is who will maintain the new reports.`),
...group('subtle-result','Describe an outcome without assuming the cause.','Keep the result and any condition on interpretation distinct.',`
The complaints stopped / after we changed the instructions. | After we changed the instructions, the complaints stopped.
Because several things changed together, / I cannot isolate the effect of the workshop. | I cannot isolate the effect of the workshop because several things changed together.
The later group finished sooner, / but they had more practice.
A single improvement does not tell us / whether the changes will last.
The results may reflect / who chose to complete the survey.
Our first measurement did not account for / differences between weekday and weekend travel.
We observed fewer interruptions / without measuring whether people understood more.
I would repeat the exercise / before drawing a general conclusion. | Before drawing a general conclusion, I would repeat the exercise.`),
...group('polished-constraint','Explain a constraint without promising more than you can deliver.','Keep the limiting phrase connected to the commitment.',`
I can review the outline today / or the complete draft tomorrow.
Provided that the materials arrive, / we can keep the original deadline. | We can keep the original deadline provided that the materials arrive.
We can arrange a second session / on condition that the tutor is available. | On condition that the tutor is available, we can arrange a second session.
I can discuss the method now / but need more time to verify the results.
As the deadline approaches, / we should avoid adding optional work. | We should avoid adding optional work as the deadline approaches.
We have enough time to rehearse / but not enough to rewrite the slides.
If the total exceeds the allowance, / we should request approval before ordering. | We should request approval before ordering if the total exceeds the allowance.
Even with an extra week, / the team would need to simplify the design. | The team would need to simplify the design even with an extra week.`),
...group('reflection','Reflect on an experience using a natural counterfactual or lesson.','Separate the real event from what might have happened or what you would do next.',`
If I had logged each test, / I could have identified the change sooner. | I could have identified the change sooner if I had logged each test.
Without the practice session, / I would have rushed the explanation. | I would have rushed the explanation without the practice session.
The guide would have been clearer / if we had included a screenshot. | If we had included a screenshot, the guide would have been clearer.
Had the request included examples, / I would have estimated it differently. | I would have estimated it differently had the request included examples.
The group might have finished sooner / had we agreed on the scope. | Had we agreed on the scope, the group might have finished sooner.
If I faced the same problem again, / I would ask for feedback earlier. | I would ask for feedback earlier if I faced the same problem again.
What I would change first / is how we collect examples.
I wish we had written down / why we rejected the other option.`),
...group('handover','Explain what a teammate needs to take over a task.','Keep names, dependencies, and reference material attached to the action they support.',`
The setup guide lists the required tools / and links to the sample files.
Before you adjust the ranges, / make a copy of the worksheet. | Make a copy of the worksheet before you adjust the ranges.
Contact Maya / if the approval does not appear by Monday. | If the approval does not appear by Monday, contact Maya.
The tasks that still need review / are marked in yellow.
Please update the summary / whenever you resolve an open issue. | Whenever you resolve an open issue, please update the summary.
One useful starting point / is the example at the end of the guide.
The next team should know / why we stopped testing the legacy layout.
I will highlight the remaining assumptions / in the handover note.`),
...group('explain-technical','Explain a technical decision clearly to a mixed audience.','Use a plain description before the result or reason.',`
We kept one source of truth / so different screens would agree.
A missing value is not the same / as a recorded value of zero.
The service retries temporary failures / but does not repeat a successful payment.
I checked the result on a narrow screen / instead of assuming it would fit. | Instead of assuming it would fit, I checked the result on a narrow screen.
The same request should return / a consistent result after the update.
We simplified the form / by combining fields that ask for the same information. | By combining fields that ask for the same information, we simplified the form.
The error message now tells visitors / what they can do next.
I compared output from two versions / before removing the older one. | Before removing the older one, I compared output from two versions.`),
...group('formal-steer','Lead a meeting from discussion toward a concrete next step.','Keep the directing phrase before the topic or decision it introduces.',`
Let's separate the issues / before we decide which to handle first. | Before we decide which to handle first, let's separate the issues.
We should record the decision / and identify who will carry it out.
Could we hear from the people / who have not had a chance to speak?
Rather than reopening the design, / let's agree on a test for it. | Let's agree on a test for it rather than reopening the design.
The proposal is ready for discussion / but not yet for approval.
Unless anyone has new evidence, / I suggest we move to the next item. | I suggest we move to the next item unless anyone has new evidence.
For the next meeting, / bring one example and one recommendation. | Bring one example and one recommendation for the next meeting.
Once we have agreed on the goal, / we can compare the available options. | We can compare the available options once we have agreed on the goal.`),
...group('relative-specific','Add necessary or extra context without losing the main clause.','Locate the main subject and verb before inserting the descriptive clause.',`
The published timetable, / which was revised yesterday, now includes the lab.
Candidates who submitted a sample / will receive separate feedback.
The storage cabinet, / whose lock was replaced, is beside the design studio.
The revised instructions apply to projects / that started after the briefing.
The park where we held the event / reopened this week.
The panel invited the student / whose explanation was easiest to follow.
The file I reviewed yesterday / did not include the latest totals.
The new form, / which uses larger labels, is easier to read.`),
...group('exception','State a specific exception, prerequisite, or fallback.', 'Keep the exception phrase together and separate it from the default result.',`
Except for the final example, / all the exercises are optional. | All the exercises are optional except for the final example.
Unless the store has a replacement, / we will ask for a refund. | We will ask for a refund unless the store has a replacement.
In case the power goes out, / save a copy on your laptop. | Save a copy on your laptop in case the power goes out.
The form accepts a temporary address / provided that you supply a permanent contact number. | Provided that you supply a permanent contact number, the form accepts a temporary address.
Regardless of the outcome, / I will ask the panel for feedback. | I will ask the panel for feedback regardless of the outcome.
Despite the cancellation, / the slides remain useful. | The slides remain useful despite the cancellation.
If you cannot collect the book, / I can hold it until Friday. | I can hold it until Friday if you cannot collect the book.
All visitors should sign in / apart from those attending online. | Apart from those attending online, all visitors should sign in.`),
...group('candidate','Describe interview evidence, limitations, and motivation with appropriate detail.', 'Look for what you can substantiate rather than a broad claim about ability.',`
I became more confident / after explaining my design to people outside the team. | After explaining my design to people outside the team, I became more confident.
I can describe the change I made / without taking credit for the whole project.
What interested me about the role / was the variety of customer problems.
I took responsibility for the demo / when our presenter could not attend. | When our presenter could not attend, I took responsibility for the demo.
The dashboard is not finished, / but I can explain how the existing features work.
I learned more by testing a small feature / than by reading about the whole framework.
This example is relevant / because it shows how I respond to unexpected feedback. | Because it shows how I respond to unexpected feedback, this example is relevant.
I have not used that tool professionally, / though I have tried it in coursework. | Though I have tried it in coursework, I have not used that tool professionally.`),
...group('summary','Summarize a complicated exchange and make next steps clear.', 'Start from the main takeaway or next step, then provide context.',`
To recap, / the date is fixed but the location is flexible.
What we have agreed to do / is run one short pilot.
The main objection was / that some students could not attend in person.
Based on this discussion, / our next step is to ask for written estimates. | Our next step is to ask for written estimates based on this discussion.
We can close this item / once the updated version has been approved. | Once the updated version has been approved, we can close this item.
I will record both recommendations / so the coordinator can choose between them.
The plan is provisional / until the venue confirms the booking. | Until the venue confirms the booking, the plan is provisional.
Once the estimates arrive, / I will check them against the original budget. | I will check them against the original budget once the estimates arrive.`),
...group('appropriately-cautious','Use a tactful written or spoken follow-up when you need decisions.', 'Put the request up front and coordinate it with the supporting detail.',`
Could you confirm the final wording / before we send the announcement? | Before we send the announcement, could you confirm the final wording?
It would help to know / which parts of the application are still missing.
If the proposed timing is difficult, / we can discuss another slot. | We can discuss another slot if the proposed timing is difficult.
I have noted the requested changes / and will update the draft after the call.
Please let me know / whether I have interpreted your feedback correctly.`),
]
export const moreSentences = { beginner, intermediate, advanced }
