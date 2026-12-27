// Original prompts: one row per sentence. A slash marks a natural speaking pause.
// Alternate orders are full examples using exactly the same available tiles.
const rows = `
adv-missed-train|If I had left earlier, / I would have caught the train.|Imagine how leaving sooner would have changed a past trip.|Use “had left” for the missed action and “would have caught” for the imagined result.|I would have caught the train if I had left earlier.
adv-api-cached|If the service cached that response, / the dashboard would load faster.|Explain the expected gain from a change the service has not made.|Use “would load” in the result after an imagined “if”.|The dashboard would load faster if the service cached that response.
adv-had-checked|Had we checked the totals, / we would have caught the error.|Use a formal conditional to explain a missed financial check.|Begin with “Had we” instead of adding an “if” tile.|We would have caught the error had we checked the totals.
adv-if-room|If the room is free, / we can move the interview upstairs.|Make a practical suggestion that depends on room availability.|Use “is” for the real possibility and “can” for the available action.|We can move the interview upstairs if the room is free.
adv-unless-invoice|Unless the invoice is approved, / we cannot pay the supplier.|Explain why a finance team must wait.|“Unless” introduces the exception; keep “cannot pay” together.|We cannot pay the supplier unless the invoice is approved.
adv-provided-receipts|I can reimburse the expense / provided that you keep the receipts.|Tell someone when a cost can be repaid.|“Provided that” introduces a specific condition.|Provided that you keep the receipts, I can reimburse the expense.
adv-even-if-panel|Even if the panel runs late, / I will stay for the feedback.|Tell an organizer that a possible delay will not change your decision.|Keep “even if” together before the possible delay.|I will stay for the feedback even if the panel runs late.
adv-in-case-link|Save the invitation / in case the meeting link changes.|Recommend a precaution for a remote meeting.|Use the imperative “save”, then explain the future possibility with “in case”.|In case the meeting link changes, save the invitation.
adv-were-mentor|Were I your mentor, / I would ask for a smaller prototype.|Give a formal recommendation from an imagined role.|Start with the inverted “Were I” rather than “I were”.|I would ask for a smaller prototype were I your mentor.
adv-should-need|Should you need more time, / please ask for an extension.|Use a formal conditional to offer a request option.|The polite conditional begins “Should you need”.|Please ask for an extension should you need more time.
adv-only-after-review|Only after the review / did I understand the concern.|Say when a concern finally made sense.|A fronted “only after” phrase takes “did” before the subject.
adv-not-until-handover|Not until the handover / did we discover the missing file.|Emphasize a late discovery in a project handover.|Start the main clause with “did we”, not “we did”.
adv-never-before-demo|Never before / had I given a live software demo.|Describe an achievement that was a first for you.|“Never before” at the start triggers the order “had I given”.
adv-rarely-office|Rarely does the office / close before six.|Explain that an early closing time is unusual.|After fronted “Rarely”, use “does” and the base verb “close”.
adv-seldom-interrupt|Seldom do I interrupt / a speaker during a briefing.|Describe a deliberate habit in formal speech.|Starting with “Seldom” calls for “do I”, not “I do”.
adv-under-no-circumstances|Under no circumstances / should we share a customer password.|State a firm workplace rule in a formal style.|The negative opening is followed by “should we share”.
adv-hardly-seated|Hardly had we sat down / when the presenter began.|Say that a talk started almost as soon as you took your seats.|Use “hardly had we” with “when” for the second past action.
adv-no-sooner-boarded|No sooner had I boarded the bus / than it began to rain.|Describe rain starting immediately after boarding.|“No sooner had I” pairs with “than”, not “when”.
adv-not-only-report|Not only did Maya write the report, / but she also presented it.|Highlight two things a colleague did.|Begin “not only did Maya”; use “also” in the second clause.
adv-little-realized|Little did we realize / that the venue had changed.|Recount going ahead without knowing the room was different.|Fronted “little” takes “did we realize”.
adv-so-crowded|So crowded was the lobby / that visitors had to wait outside.|Emphasize how busy the lobby became and describe the result.|After “so crowded”, put “was” before its subject.
adv-such-pressure|Such was the pressure / that the team requested a pause.|Explain how workload led to a request for a break.|Use “Such was” to introduce the intensity, then the “that” clause.
adv-had-not-helped|Had Priya not helped, / I could not have finished the form.|Credit a coworker for helping you complete a past task.|In the inverted past conditional, put “not” after the subject.|I could not have finished the form had Priya not helped.
adv-but-for-backup|But for the backup copy, / we would have lost the notes.|Say that an existing safeguard prevented a loss.|“But for” means without the thing that helped.|We would have lost the notes but for the backup copy.
adv-mixed-conditional|If I had taken that course, / I would be more confident now.|Connect a missed opportunity in the past with confidence today.|Use “had taken” for the past and “would be” for the present result.|I would be more confident now if I had taken that course.
adv-asked-deadline|She asked whether / the deadline could be extended.|Retell a colleague's yes-or-no question about extra time.|An indirect question uses “the deadline could”, not “could the deadline”.
adv-where-file|Could you tell me / where the file is stored?|Ask politely for a location without a direct second question.|After “where”, keep the subject before “is”.
adv-when-recruiter|I wanted to know / when the recruiter would call.|Describe a question you had about a future call.|In reported order, place “the recruiter” before “would”.
adv-who-completed|The manager asked / who had completed the safety training.|Report a question about the person responsible for completing training.|Here “who” is the subject of “had completed”.
adv-why-freezes|Do you know / why the application freezes at launch?|Ask someone whether they know the reason for a technical problem.|In the embedded clause, put “the application” after “why”.
adv-asked-to-test|The reviewer asked me / to test both versions separately.|Report what someone requested you do.|Use “asked me to”, then the requested action.
adv-told-not-print|They told us / not to print the final draft yet.|Report an instruction to delay printing.|After “told us”, use “not to print”.
adv-promised-submit|My teammate promised / to submit the slides before noon.|Report a commitment the teammate made.|Use “promised to” for an action the same subject will take.
adv-admitted-skipping|I admitted / skipping the last rehearsal.|Acknowledge that you did not attend a preparation session.|After “admitted”, the action can take the “-ing” form.
adv-denied-changing|The editor denied / changing the original figures.|Report someone's rejection of a claim about a change.|Use “denied changing” without adding “to”.
adv-insisted-seeing|The client insisted on seeing / the sample before ordering.|Describe a client's firm request before a purchase.|After “insisted on”, use “seeing”.|Before ordering, the client insisted on seeing the sample.
adv-reminded-bring|The receptionist reminded me / to bring my identification.|Report a helpful reminder before an appointment.|“Reminded me to” introduces the required action.
adv-warned-not-touch|The technician warned us / not to touch the exposed panel.|Repeat a safety instruction in reported form.|Keep “warned us not to” together.
adv-suggested-postponing|Maya suggested postponing / the rehearsal until Friday.|Report a proposal to move a practice session.|After “suggested”, use “postponing”.
adv-felt-like-walking|I felt like walking / home rather than waiting for a cab.|Describe the option you were in the mood for.|“Felt like” takes an “-ing” form; “rather than” introduces the alternative.|Rather than waiting for a cab, I felt like walking home.
adv-look-forward|I look forward to hearing / how the pilot goes.|Express interest in hearing the outcome of a trial.|In “look forward to”, “to” is followed by “hearing”.
adv-used-to-commute|I used to commute by train / before I changed jobs.|Describe a past habit that ended after a job change.|Use “used to commute”, not “used to commuting”.|Before I changed jobs, I used to commute by train.
adv-accustomed-presenting|I am used to presenting data / to busy clients.|Explain that a recurring task is familiar to you.|“Am used to” means accustomed and accepts the “-ing” form.
adv-prefer-reuse|I prefer reusing the template / to rewriting it from scratch.|Compare two approaches to preparing a document.|Pair “prefer reusing” with “to rewriting”.
adv-avoid-assuming|I avoid assuming / that everyone has read the notes.|Explain how you keep communication inclusive.|“Avoid” is followed by “assuming”; its object starts with “that”.
adv-delayed-sending|We delayed sending the invitation / until the time was confirmed.|Say why the group waited to send an invitation.|Use “delayed sending”; “until” sets the endpoint.|Until the time was confirmed, we delayed sending the invitation.
adv-consider-switching|We should consider switching / to a shorter feedback form.|Suggest evaluating a possible form change.|Use “consider switching”, then specify what to switch to.
adv-practiced-phrasing|I practiced phrasing the request / without sounding demanding.|Describe a speaking exercise for making polite requests.|Use “practiced phrasing” and “without sounding”.
adv-objected-signing|The tenant objected to signing / a form she could not read.|Explain someone's objection to an unreadable document.|After “objected to”, use the “-ing” form “signing”.
adv-interested-leads|I am interested in learning / how your team leads client workshops.|Politely express curiosity about a team's work.|Use “interested in learning”, then an indirect question.
adv-wish-backup|I wish I had saved / a copy before editing.|Express regret about not saving a previous version.|Use “wish” with “had saved” for a past regret.
adv-wish-not-noisy|I wish the workspace / were less noisy.|Express a wish about a situation that remains true now.|Use “were” for the imagined present state.
adv-rather-message|I would rather send a message / than interrupt the meeting.|State a preference between two actions.|After “would rather”, use “send”; after “than”, use “interrupt”.
adv-rather-client-called|I would rather the client called / before visiting.|Say what you would prefer someone else to do.|After “would rather” and a new subject, use “called”.
adv-recommend-be|I recommend that the form / be checked by two people.|Suggest a formal two-person review requirement.|Use the base form “be” after the recommendation.
adv-demand-respond|The moderator requested that everyone / respond in writing.|Describe a formal request to a group.|Use the base form “respond” after “requested that everyone”.
adv-essential-notify|It is essential that each participant / notify the organizer.|State a formal requirement that applies individually.|Use “notify”, not “notifies”, in the formal “that” clause.
adv-time-revised|It is time we revised / the outdated instructions.|Suggest that an update is due now.|After “it is time we”, “revised” can refer to action needed now.
adv-due-to-start|The workshop is due to start / as soon as the hall opens.|Explain the expected starting time of a workshop.|“Due to start” describes a schedule; “as soon as” connects the time condition.|As soon as the hall opens, the workshop is due to start.
adv-bound-to-ask|The interviewer is bound to ask / how we measured the improvement.|Predict a follow-up question with confidence.|Use “bound to ask” followed by an indirect question.
adv-which-reduced|I simplified the sign-up form, / which reduced the number of abandoned attempts.|Connect a design change with its effect.|After the complete first clause, “which” refers to the change.
adv-whose-notes|The colleague whose notes I borrowed / sits near the window.|Identify a coworker through the notes they shared.|“Whose notes I borrowed” stays next to “the colleague”.
adv-whom-called|The person to whom I spoke / was the hiring coordinator.|Identify the person you reached in a formal style.|Keep “to whom I spoke” together as the relative clause.
adv-whom-sent|The department to which we sent the form / confirmed its receipt.|Describe the department that received your document.|Use “to which” immediately after the institution it describes.
adv-reason-she|The reason she declined the offer / remains unclear.|Speak about an explanation that is still missing.|The noun phrase starts with “The reason”; “remains unclear” is the main statement.
adv-all-need|All I need from you / is a clear yes or no.|Ask for a simple decision rather than a long explanation.|“All I need from you” introduces the required answer.
adv-what-helped|What helped me most / was receiving specific feedback.|Identify the most useful thing in a learning experience.|Start with a “what” clause and use “was” to identify the answer.|Receiving specific feedback was what helped me most.
adv-what-drove|What drove the delay / was a shortage of testing devices.|Identify what slowed a project down.|Place “what drove the delay” before “was” for this emphasis.|A shortage of testing devices was what drove the delay.
adv-it-was-clear|It was her clear explanation / that persuaded the committee.|Emphasize what caused a committee to agree.|Use the “It was … that …” structure to focus on the explanation.
adv-who-showed|It was Ravi / who showed me how to estimate the work.|Emphasize the person who taught you something.|After “It was”, name the person, then add the “who” clause.
adv-conference-where|We returned to the room / where the first briefing had taken place.|Describe returning to a particular meeting location.|The “where” clause identifies the room and contains the earlier past action.
adv-two-of-which|We reviewed five proposals, / two of which were too expensive.|Report the outcome of a review with one detail about the group.|“Two of which” refers back to the five proposals.
adv-several-of-whom|The class includes twenty learners, / several of whom already work in software.|Describe a group and the work experience of some members.|Use “of whom” for a subset of people.
adv-whoever-arrives|Whoever arrives first / can reserve a space for the group.|Give a flexible instruction without naming a person.|“Whoever arrives first” is the whole subject.
adv-whatever-stage|Whatever the final decision, / I appreciate the time you spent reviewing my application.|Express gratitude regardless of a result.|The “whatever” phrase sets a condition that does not affect your thanks.|I appreciate the time you spent reviewing my application, whatever the final decision.
adv-could-have-called|I could have called earlier, / but I was waiting for confirmation.|Explain why you did not do something that was possible.|“Could have called” describes an unused past option.
adv-should-have-log|We should have recorded the decision / before everyone left.|Reflect on something the team ought to have done earlier.|Use “should have recorded”; “before” introduces the cutoff.|Before everyone left, we should have recorded the decision.
adv-must-have-misheard|I must have misheard the room number / during the announcement.|Draw a strong inference about what went wrong.|“Must have misheard” suggests a likely past explanation.|During the announcement, I must have misheard the room number.
adv-cannot-have-read|He cannot have read the message / before it was sent.|Rule out an impossible sequence of events.|Use “cannot have read” for a strongly rejected past possibility.|Before it was sent, he cannot have read the message.
adv-may-have-left|She may have left her visitor card / at the reception desk.|Suggest a possible past explanation for a missing card.|Keep “may have left” together to show uncertainty.
adv-need-not-have-packed|We need not have packed extra cables, / because the venue supplied them.|Explain why work already done turned out to be unnecessary.|“Need not have packed” means packing happened but was unnecessary.|Because the venue supplied them, we need not have packed extra cables.
adv-could-not-have-worked|Without those reminders, / I could not have met the deadline.|Credit reminders for helping you meet a past deadline.|The phrase starting “Without” states a missing condition.|I could not have met the deadline without those reminders.
adv-ought-have-warned|I ought to have warned the organizer / about the delay.|Acknowledge a responsibility you missed.|Use “ought to have” plus “warned” for the past action.
adv-might-have-prevented|A written checklist / might have prevented the mix-up.|Suggest how a problem might have been avoided.|“Might have prevented” describes an uncertain alternative past.
adv-must-be-sending|The reporting tool must be sending / duplicate notifications.|Draw a strong inference about what a system is doing now.|Use “must be sending” for a likely ongoing action.
adv-should-be-ready|The replacements should be ready / by the time we return.|Predict that replacements will be available at a particular time.|Keep “by the time” together to introduce a deadline.|By the time we return, the replacements should be ready.
adv-will-have-ended|By the time you reach the office, / the morning briefing will have ended.|Describe something that will be complete before another future event.|“Will have ended” expresses completion by that future point.|The morning briefing will have ended by the time you reach the office.
adv-had-been-waiting|We had been waiting for twenty minutes / when the doors opened.|Describe how long a continuing activity lasted up to a past event.|“Had been waiting” is the action in progress before the doors opened.|When the doors opened, we had been waiting for twenty minutes.
adv-have-been-reviewing|I have been reviewing applications / since the beginning of the week.|Describe work begun earlier and still in progress.|Use “have been reviewing” and pair “since” with the starting point.|Since the beginning of the week, I have been reviewing applications.
adv-moment-joined|The moment I joined the call, / the discussion changed direction.|Say that two events happened very close together.|“The moment” introduces the first action.|The discussion changed direction the moment I joined the call.
adv-no-longer-brings|The instructor no longer brings printed notes / to every session.|Explain that a former habit has ended.|Put “no longer” before the main verb “brings”.
adv-still-have-not|We still have not received / the access instructions.|Say that expected instructions have not arrived.|In “still have not received”, “still” emphasizes the unresolved wait.|We have still not received the access instructions.
adv-shortly-after|Shortly after the rehearsal ended, / the organizer called with an update.|Explain when a follow-up call happened.|“Shortly after” introduces a clause that sets the timing.|The organizer called with an update shortly after the rehearsal ended.
adv-every-time|Every time I open the sheet, / the filters reset.|Describe an issue that returns with the same trigger.|Use two present-tense clauses to describe a repeated behavior.|The filters reset every time I open the sheet.
adv-as-long-as|We can leave the door open / as long as the hall stays quiet.|Set a condition for keeping a door open.|“As long as” introduces the condition that must continue to hold.|As long as the hall stays quiet, we can leave the door open.
adv-in-order-to|In order to protect privacy, / we removed identifying details from the examples.|Explain the purpose of anonymizing a practice example.|“In order to” is followed by a base verb and gives the purpose.|We removed identifying details from the examples in order to protect privacy.
adv-so-that|I sent a written agenda / so that everyone could prepare a question.|Explain why you circulated the agenda.|“So that” is followed by the person and the intended result.|So that everyone could prepare a question, I sent a written agenda.
adv-too-fragile|The equipment was too fragile / to carry without a case.|Explain why moving equipment required protection.|“Too fragile to carry” means the item was not safe to carry normally.
adv-early-enough|We arrived early enough / to test the projector before the talk.|Explain what arriving early allowed the team to do.|Put “enough” after “early”, then give the purpose.
adv-such-clear|It was such a clear explanation / that nobody asked for a second example.|Explain how clarity affected the audience's reaction.|Use “such a clear explanation” before the “that” clause.
adv-despite-tired|Despite feeling tired, / I stayed to finish the inventory.|Describe continuing to work even though you were tired.|Use “despite” with the “-ing” form, not a full “that” clause.|I stayed to finish the inventory despite feeling tired.
adv-in-spite-short|In spite of the short notice, / the volunteers filled every shift.|Describe a successful response to a late request.|Keep “in spite of” together before the noun phrase.|The volunteers filled every shift in spite of the short notice.
adv-whereas-draft|Maya handled the discussion, / whereas I took notes.|Compare the work two people did in a meeting.|“Whereas” introduces a contrasting statement; each action has its own subject.|Whereas I took notes, Maya handled the discussion.
adv-even-though-distance|Even though the venue was far away, / we arrived on time.|Explain that a long trip did not make your group late.|“Even though” introduces a real obstacle, not an imagined one.|We arrived on time even though the venue was far away.
adv-however-pressured|However busy we become, / someone must answer the support line.|State a responsibility that remains important during busy periods.|“However busy” goes before the subject of the supporting clause.|Someone must answer the support line however busy we become.
adv-as-much-simpler|Much as I like the simpler layout, / I would keep the larger labels.|Acknowledge a preference while recommending an exception.|“Much as I like” introduces a concession.|I would keep the larger labels, much as I like the simpler layout.
adv-neither-approved|Neither the landlord nor the agent / has approved the change.|Say that neither of two people gave permission.|Place “nor” before the second person.|Neither the agent nor the landlord has approved the change.
adv-both-draft-and-test|The team is responsible / for both drafting the guide and testing the examples.|Describe two parallel responsibilities.|Pair “both” with “and”; give both actions matching “-ing” forms.|The team is responsible for both testing the examples and drafting the guide.
adv-whether-bus|Whether we take the bus or the train, / we should leave by seven.|Give advice that applies regardless of the travel choice.|“Whether … or …” introduces two alternatives.|We should leave by seven whether we take the bus or the train.
adv-more-precise|The more precise the instructions, / the fewer mistakes people make.|Relate a clearer process to a reduction in mistakes.|Start two parallel phrases with “the more” and “the fewer”.
adv-meeting-cancelled|The meeting was cancelled / after several people reported a conflict.|Explain why a meeting was called off without naming a decision-maker.|Use passive “was cancelled” before explaining what happened first.|After several people reported a conflict, the meeting was cancelled.
adv-having-confirmed|Having confirmed the address, / I booked the delivery.|Describe the check you finished before booking a delivery.|“Having confirmed” identifies the action completed first.|I booked the delivery, having confirmed the address.
adv-being-reviewed|The claim is being reviewed / by the finance team.|Describe a review that is underway right now.|Use “is being reviewed” for the ongoing passive action.
adv-have-checked|I had the figures checked / before sending the proposal.|Explain that you arranged for someone to review your numbers.|“Had the figures checked” means someone checked them for you.|Before sending the proposal, I had the figures checked.
adv-get-labels|Could we get the labels printed / by tomorrow afternoon?|Ask whether someone can arrange printing by a deadline.|Use “get the labels printed” to describe something arranged for others to do.|By tomorrow afternoon, could we get the labels printed?
adv-obliged-declare|All candidates are obliged to declare / any relevant conflict of interest.|Describe a formal requirement during selection.|“Are obliged to” is followed by the action required.
adv-supposed-to-check|We were supposed to check / the room before the guests arrived.|Describe an expectation your group had before an event.|Use “were supposed to check”; “before” sets the timing.|Before the guests arrived, we were supposed to check the room.
adv-estimated-rise|Demand is expected to rise / once the new service becomes available.|Describe a forecast without naming its source.|Use “is expected to rise” and present tense after “once”.|Once the new service becomes available, demand is expected to rise.
adv-not-necessarily|A quicker reply / does not necessarily mean a better answer.|Explain why speed is not proof of quality.|“Does not necessarily mean” rejects a guaranteed connection.
adv-far-from-clear|The policy is far from clear / about who can approve an exception.|Explain that permission rules are not easy to understand.|Use “far from clear” followed by the subject of the uncertainty.
adv-no-point-repeating|There is no point in repeating / a figure that nobody can verify.|Explain that repeating an unsupported number is unhelpful.|Use “no point in” with the “-ing” form.
adv-worth-asking|It is worth asking / whether a second reviewer is available.|Recommend one step before continuing an evaluation.|After “worth”, use “asking”; “whether” introduces the indirect question.
adv-manage-review|We managed to complete the review / without missing the deadline.|Describe succeeding at a difficult task within the allowed time.|Use “managed to complete” for success and “without missing” for the avoided problem.|Without missing the deadline, we managed to complete the review.
adv-problem-lies|The problem lies not in the design / but in the unclear instructions.|Identify which of two possible sources is actually responsible.|Use matching prepositional phrases after “not” and “but”.
adv-once-agreed|Once we had agreed on priorities, / we divided the remaining tasks fairly.|Describe how one decision made assigning work possible.|Use “had agreed” for the past decision that came first.|We divided the remaining tasks fairly once we had agreed on priorities.
adv-moisture-found|The technician found moisture / underneath the protective cover.|Report the result of a physical inspection.|Keep “underneath the protective cover” together after the thing found.|Underneath the protective cover, the technician found moisture.
adv-difficult-persuade|I found it difficult to persuade the group / without stronger evidence.|Reflect on the challenge of making a recommendation.|Use “found it difficult to” before the action you struggled with.|Without stronger evidence, I found it difficult to persuade the group.
`
  .trim()
  .split('\n')

export const advancedSentences = rows.map((row) => {
  const [id, pauseText, clue, hint, ...also] = row.split('|').map((part) => part.trim())
  return {
    id,
    answer: pauseText.replaceAll(' / ', ' '),
    clue,
    hint,
    rhythm: pauseText,
    also: also.filter(Boolean),
  }
})
