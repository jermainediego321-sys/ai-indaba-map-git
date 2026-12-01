// Hackathon room data. All names are SAMPLE names: replace them with real participants (with their consent) before publishing.
// Each team sits at one table of 8 chairs. Member n gets role n from HACK_ROLES.
export const HACK_ROLES = [
  { role: 'Hackathon participant', task: 'Building the solution with the team' },
];

export const hackTeams = [
  { id: 'catalyst', name: 'SB-01 · Logistics Assistant', project: 'AI Logistics Performance Assistant for Dispatch and Turnaround-Time Management', description: 'SB-01 with NTT Data: an AI assistant that tracks dispatch performance and helps manage turnaround time.', color: 0x66c5ce, prototype: 'pump',
    quips: ['VMS Operations knows exactly where our ship is. Nobody knows where our charger is.', 'Turnaround time on our dispatch: improving. Turnaround time on the coffee queue: not our scope.', 'We asked SQL Data for last month\'s dispatch numbers. In plain English. It answered in a table.'],
    members: ['Phello Ndaba', 'Shyline Mketshane', 'Mohamed September', 'Lebogang Maubane', 'Hans Coetzee', 'Cabangile', 'Jermaine'] },
  { id: 'safesite', name: 'SB-02 · Packaging Quality', project: 'AI-Enabled Packaging Quality Inspection', description: 'SB-02: merging quality control into the packaging process with AI inspection.', color: 0xf2e34a, prototype: 'camera',
    quips: ['Our AI inspected the lunch packs. Two failed quality control.', 'Tip: the SDS agent on ai.sasol.com tells you what\'s in the chemical. Not what\'s in the sandwich.'],
    members: ['Niel Steenberg', 'Haydn Jones', 'Johanke Van Schalkwyk', 'Andile', 'Sfiso', 'Lerato'] },
  { id: 'docwise', name: 'SB-03 · Supply Chain DSS', project: 'Supply Chain Product and Service AI DSS', description: 'SB-03: an AI decision support system (DSS) for supply chain products and services.', color: 0x8b4fd8, prototype: 'docs',
    quips: ['Celonis Material Recommendation found the part in five seconds. The approval form took five days.', 'Our decision support system\'s first decision: more coffee.'],
    members: ['Tumisane Mpholo', 'Sboniso Ntuli', 'Alletta Nhlapho', 'Boitumelo Falatsi'] },
  { id: 'greenloop', name: 'SB-04 · Trade Mark Agent', project: 'AI-Enabled Trade Mark Clearance and Portfolio-Watching Agent', description: 'SB-04: an AI agent that checks trade mark clearance and watches the trade mark portfolio.', color: 0x6fbf73, prototype: 'plant',
    quips: ['We tried to trade-mark the word \'Hackathon\'. Our agent said no.', 'Our agent watches the trade mark portfolio. We watch the clock.'],
    members: ['Ayesha Wepener', 'Basie Nene', 'Noah Mamyala', 'Kgothatso'] },
  { id: 'flowstate', name: 'SB-05 · Knowledge System', project: 'AI-Powered Industrial Knowledge System', description: 'SB-05: an AI-powered system that makes industrial knowledge easy to find and use.', color: 0xe8892c, prototype: 'calendar',
    quips: ['Team of one: developer, tester, scrum master and demo presenter. Stand-ups are very short.'],
    members: ['Thandokuhle'] },
  { id: 'talentai', name: 'SB-06 · Root Cause Engine', project: 'Autonomous Root Cause Intelligence Engine', description: 'SB-06: an autonomous engine that finds the root cause of plant and process problems.', color: 0xf22cc2, prototype: 'chart',
    quips: ['Root cause of our last bug: Friday afternoon.'],
    members: ['Vuyolwethu'] },
];

// Mentors walk between the tables; crew stand at the whiteboards and coffee station.
// quip: the line shown as a speech bubble when someone clicks the person (easter egg). Teams use quips: [...],
// handed out to the members in turn.
// where: 'walk:outer' | 'walk:middle' | 'walk:west' | 'walk:east' | 'whiteboard-1' | 'whiteboard-2' | 'coffee'
export const hackCrew = [
  { name: 'Palesa Nkosi', role: 'Hackathon mentor', where: 'walk:outer', quip: 'Stuck? Ask Pilot (the Investigator agent). It digs through SharePoint, SQL and PI so you don\'t have to.' },
  { name: 'Elize Chauke', role: 'Hackathon mentor', where: 'walk:outer', quip: 'Need an architecture diagram in four minutes? The draw.io agent does it in forty seconds.' },
  { name: 'Yolanda Venter', role: 'AI mentor', where: 'walk:middle', quip: 'Before you build an agent, try one. There are dozens waiting for you on ai.sasol.com.' },
  { name: 'Reabetswe Pillay', role: 'Cloud mentor', where: 'walk:west', quip: 'It\'s not DNS. It\'s never DNS. Ask the Dev Assistant why your pipeline is red.' },
  { name: 'Refilwe Mthembu', role: 'Data mentor', where: 'walk:east', quip: 'Don\'t write that SQL. Ask SQL Data in plain English, then pretend you wrote it.' },
  { name: 'Kabelo du Plessis', role: 'Hackathon mentor', where: 'walk:middle', quip: 'Pitch at three? Deep Research reads the internet while you read the room.' },
  { name: 'Thabo Mokoena', role: 'Facilitator', where: 'whiteboard-1', quip: 'The agenda changed again. The Shift Handover agent would have warned you.' },
  { name: 'Dineo Mofokeng', role: 'Design coach', where: 'whiteboard-2', quip: 'Slides too plain? Try Image Generation. Slides too long? Try Video Generation.' },
  { name: 'Tumelo Steyn', role: 'Event crew', where: 'coffee', quip: 'Psst... get three months of GitHub Copilot and we will help you build your AI dream. Find Marnus to find out if you are the first person to win this prize. Only valid on the day of AI Indaba.' },
];

// Judges sit at the judges' table at the front (south) of the room and score the solutions.
// Replace these with the real judges' names.
export const hackJudges = [
  { name: 'Judge 1', role: 'Judge', quip: 'I used Compare Documents on your two slide decks. I know which one is newer.' },
  { name: 'Judge 2', role: 'Judge', quip: 'Bonus points if your agent says \'I don\'t know\' instead of making it up.' },
  { name: 'Judge 3', role: 'Judge', quip: 'NIA screens innovation ideas on ai.sasol.com. I hear she\'s stricter than me.' },
];
