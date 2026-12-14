export const HR_CATEGORIES = [
  "Introduction",
  "Company & Motivation",
  "Strengths & Weaknesses",
  "Teamwork & Behavioral",
  "Career Goals",
  "Logistics & Offer",
];

export const HR_QUESTIONS = [
  {
    id: "hr-tell-me-about-yourself",
    title: "Tell Me about Yourself",
    category: "Introduction",
    difficulty: "Easy",
    useStar: false,
    expectedFocus:
      "Clear 60-90 second introduction covering your degree/background, practical experience or internships, a standout project, and why this role excites you.",
    answerStructure: [
      "Present: Degree/role and core technical focus.",
      "Past: Internship experience and 1-2 meaningful software projects.",
      "Future: Why you are excited about contributing to real-world engineering teams.",
    ],
    exampleAnswer:
      "Hi, I’m [Your Name], a final-year [Degree/Branch] student with a strong interest in full-stack software development and problem-solving. Over the past few years, I’ve gained hands-on experience through [an internship / academic projects], building web applications and REST APIs. One of my favorite projects is [Project Name], where I focused on clean architecture and reliable performance. I enjoy collaborating in teams and am excited to apply my skills to real-world products while continuing to grow.",
  },
  {
    id: "hr-walkthrough-resume",
    title: "Walk me through your Resume",
    category: "Introduction",
    difficulty: "Easy",
    useStar: false,
    expectedFocus:
      "Structured narrative walking chronologically through your academics, internship/work experience, core technical projects, and skills or certifications.",
    answerStructure: [
      "Academics: Degree, university/college, and relevant coursework.",
      "Experience: Internship or hands-on role and measurable responsibilities.",
      "Projects & Skills: 2 standout projects, primary tech stack, and certifications.",
    ],
    exampleAnswer:
      "Sure. I’m completing my [Degree] in [Major] from [College/University]. During my studies, I’ve focused primarily on backend engineering, databases, and full-stack web applications.\n\nIn my internship as a [Role] at [Company], I worked on designing REST APIs, database queries, and authentication flows. Beyond that, I’ve built projects such as [Project 1] using [Tech Stack] and [Project 2] focused on real-time collaboration and performance.\n\nAlongside hands-on coding, I’ve strengthened my fundamentals in Data Structures, SQL, and [Primary Languages/Frameworks].",
  },
  {
    id: "hr-about-the-company",
    title: "About The Company",
    category: "Company & Motivation",
    difficulty: "Easy",
    useStar: false,
    expectedFocus:
      "Show thorough pre-interview research: founding history, leadership, scale, core business lines, and recent launches or initiatives.",
    answerStructure: [
      "History & Leadership: Founding year, founder(s), and current CEO.",
      "Scale & Focus: Headcount/global footprint and core products or services.",
      "Recent News: Key recent announcement, launch, or AI/engineering initiative.",
    ],
    exampleAnswer:
      "[Company Name] was founded in [Year] by [Founder(s)], and is currently led by CEO [CEO Name]. With a presence across [Countries/Regions] and [Team/Employee Size], it specializes in [Main Business/Products/Services]. Recently, the company has been in the news for [Recent Launch / AI Initiative / Expansion], which highlights its strong focus on modern technology and client impact.",
  },
  {
    id: "hr-why-hire-you",
    title: "Why should we hire you?",
    category: "Company & Motivation",
    difficulty: "Easy",
    useStar: false,
    expectedFocus:
      "Connect proven execution, problem-solving ability, and fast learning directly to day-one team contribution.",
    answerStructure: [
      "Core Skills: Strong CS fundamentals and full-stack/backend execution.",
      "Adaptability: Proven ability to pick up new tools quickly on real projects.",
      "Ownership: Reliable teammate ready to contribute and learn from day one.",
    ],
    exampleAnswer:
      "I bring a solid foundation in Data Structures, full-stack development, and API design, backed by hands-on projects and internship experience. I’m also quick to pick up new frameworks and debug issues methodically. Combined with consistent ownership and teamwork, I’m confident I can ramp up fast and contribute reliably to your engineering deliverables.",
  },
  {
    id: "hr-service-vs-product",
    title: "Why do you want to work in a service-based company instead of a product company?",
    category: "Company & Motivation",
    difficulty: "Medium",
    useStar: false,
    expectedFocus:
      "Positive framing around breadth of domain/tech exposure, structured early-career training, and enterprise delivery discipline.",
    answerStructure: [
      "Breadth: Exposure to diverse tech stacks, industries, and client problems.",
      "Foundation: Structured onboarding, engineering standards, and enterprise-scale projects.",
    ],
    exampleAnswer:
      "Early in my career, a service-based company offers two major advantages. First, working across diverse client domains and technology stacks builds adaptability and broad engineering perspective. Second, structured training programs and enterprise delivery processes provide a strong foundation for writing reliable, production-grade software.",
  },
  {
    id: "hr-why-this-company",
    title: "Why did you apply to [Company Name] specifically?",
    category: "Company & Motivation",
    difficulty: "Easy",
    useStar: false,
    expectedFocus:
      "Align the company's engineering reputation, culture, and technology stack with your hands-on background and growth goals.",
    answerStructure: [
      "Company Appeal: Strong engineering reputation and real-world scale.",
      "Skill Fit: Full-stack, backend, and problem-solving skills matching the role.",
    ],
    exampleAnswer:
      "I applied because of [Company Name]’s strong engineering reputation and the opportunity to work on modern web, cloud, and backend systems at scale. With my hands-on experience in building full-stack applications and APIs, this role aligns closely with the skills I want to deepen alongside experienced engineers.",
  },
  {
    id: "hr-career-goals",
    title: "Where do you see yourself in 5 years?",
    category: "Career Goals",
    difficulty: "Easy",
    useStar: false,
    expectedFocus:
      "Realistic progression from delivering reliable features early on to owning scalable systems end-to-end and mentoring peers.",
    answerStructure: [
      "Short Term: Master the team's stack, code quality standards, and shipping features reliably.",
      "5-Year Goal: Senior Engineer designing scalable systems and mentoring teammates.",
    ],
    exampleAnswer:
      "Over the next five years, I want to grow into a dependable Senior Software Engineer capable of designing and owning scalable systems end-to-end. In the first one to two years, my focus is on mastering the codebase, learning from senior reviews, and delivering clean work consistently. Long term, I’d love to take on architectural ownership and mentor newer engineers on the team.",
  },
  {
    id: "hr-teamwork-collaboration",
    title: "Tell me about a time you worked in a team",
    category: "Teamwork & Behavioral",
    difficulty: "Medium",
    useStar: true,
    expectedFocus:
      "Clear division of responsibilities, regular integration and communication, and on-time team delivery.",
    answerStructure: [
      "Situation: Group project under a tight academic or hackathon deadline.",
      "Task: Owning a defined subsystem (such as backend APIs) while teammates handled UI.",
      "Action: Agreed on API contracts early, used Git branches cleanly, and tested integrations daily.",
      "Result: Shipped a smooth, working demo on time without last-minute blockers.",
    ],
    exampleAnswer:
      "Situation: During a college team project, four of us had to deliver a full-stack web app within a tight two-week deadline. Task: I took ownership of the backend APIs and database schema while two teammates built the frontend UI. Action: We agreed on API contracts on day one, tracked tasks in Git, and ran short daily integration checks to catch mismatches early. Result: We integrated smoothly ahead of the deadline and delivered a clean, working demo.",
  },
  {
    id: "hr-time-you-failed",
    title: "Tell me about a time you failed",
    category: "Teamwork & Behavioral",
    difficulty: "Medium",
    useStar: true,
    expectedFocus:
      "Honest ownership of a mistake or missed goal without blaming others, paired with a concrete habit change.",
    answerStructure: [
      "Situation: Starting a project eagerly without planning data models or scope.",
      "Failure: Rework piled up and an initial milestone slipped.",
      "Action & Result: Switched to upfront schema/API design and milestone breakdowns, keeping later projects on schedule.",
    ],
    exampleAnswer:
      "Early in college, I started building a full-stack project by jumping straight into code without planning the database schema or API structure first. Halfway through, changing data formats forced repeated rewrites and I missed my target deadline. That experience taught me that skipping design slows delivery down. Since then, I always outline the schema, endpoints, and edge cases before coding—which kept my subsequent projects clean and on time.",
  },
  {
    id: "hr-handle-pressure",
    title: "How do you handle pressure or tight deadlines?",
    category: "Teamwork & Behavioral",
    difficulty: "Medium",
    useStar: true,
    expectedFocus:
      "Composure under overlapping deadlines, task prioritization, time-boxing, and a concrete example.",
    answerStructure: [
      "Approach: Stay calm, split large deliverables into small prioritized tasks.",
      "Example: Balancing overlapping exam week and major project submission.",
      "Result: Finished core milestones early and met both commitments calmly.",
    ],
    exampleAnswer:
      "When deadlines overlap, I stay calm by breaking work into concrete tasks and tackling the highest-priority blockers first. For instance, when a major project submission coincided with semester exams, I mapped out a daily schedule, completed the core backend features early so testing wouldn't slip, and dedicated focused blocks to key exam topics. Both deliverables went smoothly without last-minute panic.",
  },
  {
    id: "hr-willing-to-relocate",
    title: "Are you willing to relocate?",
    category: "Logistics & Offer",
    difficulty: "Easy",
    useStar: false,
    expectedFocus:
      "Clear, positive openness to relocate according to team and business requirements.",
    answerStructure: [
      "Direct Yes: State openness to relocate clearly.",
      "Mindset: Enthusiasm to adapt to a new city and collaborate in person.",
    ],
    exampleAnswer:
      "Yes, I am completely open to relocating. Early in my career, I’m excited to work wherever the team needs me and look forward to collaborating in person and adapting to a new city.",
  },
  {
    id: "hr-shifts-flexibility",
    title: "Are you comfortable working in shifts/night shifts?",
    category: "Logistics & Offer",
    difficulty: "Easy",
    useStar: false,
    expectedFocus:
      "Clear confirmation of schedule flexibility aligned with global client or support coverage.",
    answerStructure: [
      "Direct Yes: Confirm comfort with rotational or night shifts.",
      "Team Orientation: Willingness to support project timelines smoothly.",
    ],
    exampleAnswer:
      "Yes, I am comfortable working in rotational or night shifts when required by the project or global client schedules, and I’m happy to stay flexible to support the team.",
  },
  {
    id: "hr-expected-salary",
    title: "What is your expected salary / are you okay with the offered package?",
    category: "Logistics & Offer",
    difficulty: "Easy",
    useStar: false,
    expectedFocus:
      "Professional acceptance of standard fresher bands while focusing on learning, impact, and growth.",
    answerStructure: [
      "If package is already defined: Confirm acceptance cleanly.",
      "If asked expected CTC: Align professionally with standard entry-level compensation.",
    ],
    exampleAnswer:
      "If a standard package is already offered:\n\"Yes, I am comfortable with the offered package. At this stage in my career, my priority is gaining hands-on engineering experience, contributing to real projects, and growing with the company.\"\n\nIf asked for an expected number:\n\"As an entry-level candidate, I’m happy to go with your standard compensation band for this role based on market and company policy, as my primary focus is learning and making a strong impact.\"",
  },
  {
    id: "hr-questions-for-us",
    title: "Do you have any questions for us?",
    category: "Company & Motivation",
    difficulty: "Easy",
    useStar: false,
    expectedFocus:
      "Thoughtful closing question showing curiosity about onboarding success, engineering workflow, and early impact.",
    answerStructure: [
      "90-Day Success: Ask what strong performance looks like in the first three months.",
      "Preparation: Ask how to prepare effectively before joining.",
    ],
    exampleAnswer:
      "Yes! What does success look like in this role during the first three months, and what technologies or habits would help me prepare best before joining the team?",
  },
  {
    id: "hr-strengths-weaknesses",
    title: "What are your strengths and weaknesses?",
    category: "Strengths & Weaknesses",
    difficulty: "Easy",
    useStar: false,
    expectedFocus:
      "Authentic pairing of a concrete engineering strength with a genuine growth area and active daily/weekly steps to improve.",
    answerStructure: [
      "Strength: Quick learner and persistent debugger backed by real project work.",
      "Weakness: A real, non-disqualifying area (e.g., over-refining details or formal public speaking).",
      "Improvement Step: Concrete habit you already practice consistently.",
    ],
    exampleAnswer:
      "One of my key strengths is learning new technologies quickly and staying persistent when debugging tough issues until they’re resolved. On the growth side, I sometimes spend extra time refining minor edge cases before sharing an initial draft, or feel slightly formal when presenting to a large group. To improve, I now time-box prototypes first and actively practice speaking through technical walkthroughs with peers.",
  },
  {
    id: "hr-service-agreement",
    title: "Are you okay with a service agreement / bond?",
    category: "Logistics & Offer",
    difficulty: "Easy",
    useStar: false,
    expectedFocus:
      "Recognition of the company's onboarding training investment and clear long-term commitment.",
    answerStructure: [
      "Direct Yes: Confirm comfort with the service agreement.",
      "Perspective: Highlight interest in long-term stability and growth with the organization.",
    ],
    exampleAnswer:
      "Yes, I am comfortable with the company's service agreement. I appreciate the structured training and mentorship invested in freshers, and I’m looking for a stable environment where I can learn and grow long-term.",
  },
];
