export type ProjectStudy = {
  idea: string[]
  implementation: string[]
  thoughts: string[]
}

export type ProjectMetrics = {
  caption: string
  columns: string[]
  rows: string[][]
  note: string
}

export type ProjectClip = {
  src: string
  label: string
}

export type Project = {
  number: string
  slug: string
  title: string
  tagline: string
  category: string
  summary: string
  outcome: string
  tags: string[]
  organization?: string
  href?: string
  visual: 'rag' | 'robotics' | 'governance' | 'incidents' | 'distributed' | 'mtls'
  details: string[]
  lead: string[]
  study: ProjectStudy
  metrics?: ProjectMetrics
  tables?: ProjectMetrics[]
  clips?: ProjectClip[]
}

export type Experience = {
  year: string
  role: string
  organization: string
  dates: string
  bullets: string[]
  tags: string[]
}

export const portfolio = {
  name: 'Sherine Chally',
  email: 'sherinechally@gmail.com',
  location: 'Los Angeles, California',
  github: 'https://github.com/sherinechally',
  linkedin: 'https://linkedin.com/in/sherinechally',
  intro: "I'm a Software Engineer with 3.5 years of enterprise experience at Morgan Stanley and a background in Data Science at UCLA. I build scalable software, intelligent systems, and technology with security and responsibility in mind.",
  about: 'My experience spans enterprise software engineering, distributed architectures, machine learning, and responsible AI. After 3.5 years at Morgan Stanley, I pursued a Master of Engineering in Data Science at UCLA, expanding my expertise into intelligent systems and AI safety.',
  interests: 'I’m interested in the intersection of software engineering, machine learning, and building technology that people can trust.',
  highlights: [
    { value: '3.5', unit: 'years', label: 'Enterprise engineering experience' },
    { value: '30+', unit: '', label: 'Legacy mainframe jobs migrated' },
    { value: '3×', unit: '', label: 'Improvement in RAG Hit Rate@1' },
    { value: '20/20', unit: '', label: 'Agentic AI benchmark cases passed' },
  ],
  projects: [
    {
      number: '01', slug: 'reflective-hybrid-rag', title: 'Reflective Hybrid RAG for Recommendation', category: 'AI / NLP / Information Retrieval',
      tagline: 'Bridging behavioural retrieval with a memory of what the user actually likes.',
      summary: 'A hybrid Dense + SPLADE retrieval architecture with a reflection layer for recommendation.',
      outcome: '3× Hit Rate@1', tags: ['RAG', 'SPLADE', 'NLP', 'Qdrant'], visual: 'rag',
      href: 'https://github.com/sherinechally/ReflectiveHybridRAGforRecommendation',
      details: ['Improved Hit Rate@1 from 12.5% to 37.5% on the Agent Society Goodreads benchmark.', 'Combined dense and sparse retrieval, then added a sidecar reflection layer so the model reasons from a taste profile instead of raw logs alone.'],
      lead: [
        'I built a recommendation agent that keeps two memories: the raw record of what someone read, and a short account of why. Most LLM recommenders only have the first. Every request makes the model rebuild a person’s taste from a noisy list of ratings and reviews.',
        'I built it for the Agent Society Challenge on a Goodreads young-adult subset. The task is to rank 20 candidate books, one of which the reader would actually want, and measure whether that book lands at the top.',
      ],
      study: {
        idea: [
          'Raw history is a bad prompt. “Rated this book five stars” does not say whether the reader wanted the magic, the coming-of-age story, or the particular author. A model that re-infers that from scratch on every call drifts toward the latest interaction, or toward whatever is generically popular.',
          'The split I wanted was facts versus wisdom. Facts are the reviews. Wisdom is a taste profile written offline: slow-burn science fiction rather than action-heavy fantasy, optimistic adventure rather than a cynical deconstruction of the same setting. Dense retrieval finds thematic neighbors. Sparse retrieval keeps the specific words, authors, and sub-genres that dense search smooths away. Neither list is the recommendation. They are the evidence a reasoning step can use.',
        ],
        implementation: [
          'I keep reviews and item metadata in Qdrant. Dense vectors are Gemini text-embedding-004, 768 dimensions, so “space opera” can meet “galactic war.” Sparse vectors are SPLADE, so “vampire” or a named author still counts as itself. Reciprocal Rank Fusion merges the two ranked lists. The retrieved context has to be both conceptually close and lexically specific.',
          'The sidecar is the part I added. A background pass reads the raw review history and asks Gemini to write a taste profile: traits, deal-breakers, and aesthetic preferences. That profile lives in a second Qdrant collection. The raw index stays a log. At inference the agent retrieves both, then a chain-of-thought pass scores the candidates against the evidence and the profile together. The profile is a cheat sheet. It is not a replacement for the reviews.',
          'I compared three agents. The baseline is the challenge’s standard recommender: an LLM prompt and no retrieval. Hybrid V1 retrieves raw logs only. Hybrid V2 retrieves the logs and the sidecar profile. On the reported table, Hit Rate@1 moved from 12.50% to 25.00% to 37.50%. Hit Rate@5 moved from 25.00% to 50.00% to 62.50%, and Hit Rate@10 from 37.50% to 62.50% to 87.50%. Ranking quality did not follow the same line. NDCG@10 was 27.08% for the baseline, 22.36% for raw retrieval, and 28.61% once reflection was added. MRR followed the same dip and recovery: 23.79%, 22.68%, 25.80%. Raw logs found the right book more often and ranked the list worse. The profile is what put the right book higher.',
        ],
        thoughts: [
          'The failure mode that convinced me is a semantic trap. A reader of Harry Potter and Percy Jackson looks, to raw retrieval, a lot like a reader of The Magicians. The shared words are magic, school, and wizards. V1 ranks the dark deconstruction highly. The sidecar had already written that this reader wants optimistic, hero-centric stories and dislikes cynical deconstructions, so V2 can say the tone is wrong and downrank the near neighbor. Hybrid search supplied the recall. Reflection supplied the precision.',
          'A separate log of three runs kept the reflective agent ahead on NDCG@10, roughly 0.44 to 0.61, including a run where Hit Rate@1 tied raw retrieval at 25%. Inference grew from about 26–30 seconds with no retrieval to about three minutes once hybrid search was on. The extra sidecar lookup added only a few seconds on top of that. The cost I would still change is that the profile is a one-time batch. Taste drifts, and a static sidecar will go stale. The next step is to update it as new reviews arrive, and to let book covers into the dense embedding when the preference is visual rather than verbal. The result I trust is narrower than the architecture: personalization improved when the system synthesized an understanding, not when it retrieved more logs.',
        ],
      },
      metrics: {
        caption: 'Reported comparison on the Goodreads young-adult subset. One positive book among 20 candidates.',
        columns: ['Metric', 'Baseline', 'Hybrid V1', 'Hybrid V2'],
        rows: [
          ['HR@1', '12.50%', '25.00%', '37.50%'],
          ['HR@5', '25.00%', '50.00%', '62.50%'],
          ['HR@10', '37.50%', '62.50%', '87.50%'],
          ['NDCG@10', '27.08%', '22.36%', '28.61%'],
          ['MRR', '23.79%', '22.68%', '25.80%'],
        ],
        note: 'Hybrid V1 is raw-log retrieval. Hybrid V2 adds the sidecar reflection. NDCG@10 falls when the model sees only raw reviews, then recovers once the taste profile is in the prompt.',
      },
    },
    {
      number: '02', slug: 'quant-aware-action-chunking', title: 'Quant-Aware Speculative Action Chunking', category: 'Robotics / VLA / ML Optimization',
      tagline: 'Keep the hand moving across the chunk boundary, then make the policy cheap enough to run.',
      summary: 'Overlap chunking, a learned chunk size, and INT8 TensorRT on a point-cloud diffusion policy.',
      outcome: '5.58× INT8 speedup', tags: ['Diffusion Policies', 'INT8', 'Point Clouds', 'Robotics'], visual: 'robotics',
      href: 'https://github.com/sherinechally/3D-Diffusion-Policy_CS269',
      details: ['Overlap chunking cut FP32 latency from 243.8 ms to 171.5 ms and raised success from 0.75 to 0.85.', 'A learned chunk size cut denoising steps by 62.6% on Adroit Hammer in full precision.', 'Overlap with INT8 TensorRT reached 30.7 ms, a 5.58× speedup, at 0.70 success.'],
      lead: [
        'I was working on DP3, a point-cloud diffusion policy for dexterous manipulation. It can solve the task and still be too slow to deploy. Every query runs a point-cloud encoder and ten DDIM steps, and at each chunk boundary the hand waits for the next pass.',
        'I changed three things. Overlap chunking carries two committed actions into the next denoising pass, so the hand does not freeze. A small head chooses a chunk of 8 or 15 steps. INT8 TensorRT is what makes the forward pass fast enough to ship.',
      ],
      clips: [
        { src: '/projects/quant-aware/baseline.mp4', label: 'Baseline' },
        { src: '/projects/quant-aware/overlap.mp4', label: 'Overlap' },
        { src: '/projects/quant-aware/dynamic-chunk.mp4', label: 'Dynamic chunking' },
      ],
      study: {
        idea: [
          'The baseline predicts 16 steps, executes 8, throws the tail away, and cold-starts. That pause is worst during contact, hammering or grasping, when the policy needs to replan. A fixed horizon of 8 is also the wrong length in both directions: too short while the hand is moving through free space, too long once it touches the object.',
          'I did not add a second draft model. Overlap is inpainting inside the same DDIM pass. I hold two actions I already committed fixed, and denoise the rest of the chunk around them. The dynamic head is a three-layer MLP on the visual and proprioceptive features. It picks 8 steps when the expert motion is changing fast and 15 when it is smooth. I trained that head jointly with the diffusion loss, with the balance set at 0.1.',
        ],
        implementation: [
          'The backbone is a conditional 1D U-Net with FiLM, a PointNet encoder, and DDIM with 10 inference steps. On the first overlap cycle I execute the fresh actions and carry the last two forward. Later cycles pass those committed actions in and hold them fixed while the rest of the trajectory is denoised. Training with that inpainting keeps the fixed actions from being out of distribution at test time.',
          'These are two different measurements, and I keep them separate. On the quantization benchmark, overlap alone moved FP32 latency from 243.8 ms to 171.5 ms and success from 0.75 to 0.85. On the full-precision scaling table, the original DP3 success on Adroit Hammer is 0.91. Overlap holds 0.85 at the same 13 policy calls and 130 denoising steps. Overlap plus the dynamic head reaches 1.00, drops the calls to 9.73, and cuts denoising steps from 130 to 48.65, a 62.6% reduction. MetaWorld stays at 1.00 success and drops from 250 denoising steps to 94.50, a 62.2% reduction. Overlap does not spend fewer denoising calls. It removes the freeze at the boundary. The dynamic head is what spends fewer calls.',
          'FP16 did not help at batch size 1. It ran at about 0.83–0.89× the speed of FP32, and the overlap pass was slower than full precision, 193.6 ms against 171.5 ms. INT8 through TensorRT is the speedup. Baseline INT8 is 76.0 ms, 3.21×, at 0.70 success. Overlap plus INT8 is 30.7 ms, 5.58×, still at 0.70, and the engine is about 0.2 MB instead of 973 MB. Putting the dynamic head on INT8 reaches 5.22×, but success falls to 0.60. The head is the piece that needs the fine features integer rounding clips. The deployment I would ship is overlap with INT8, not the dynamic head on top of it.',
        ],
        thoughts: [
          'The three clips are the Adroit Hammer hand under the baseline execute-and-forget loop, overlap, and dynamic chunking. The baseline has to stop when a chunk ends. Overlap is there to keep the motion continuous. Dynamic chunking is there to spend the denoising budget on contact and coast through the easy motion.',
          'I would not quote one success rate for the whole project. Full precision and the quantization benchmark are different runs, and INT8 does not get the dynamic head for free. The number I trust for deployment is 30.7 ms at 0.70 success. The number I trust for the algorithm is the full-precision head: fewer denoising steps, and a higher success rate on Adroit Hammer.',
        ],
      },
      tables: [
        {
          caption: 'Full precision. Policy calls and denoising steps per episode. Overlap alone does not reduce the call count.',
          columns: ['Task', 'Strategy', 'Success', 'Policy calls', 'Denoising steps', 'Reduction'],
          rows: [
            ['Adroit Hammer', 'Original DP3', '0.91', '13.00', '130.00', '—'],
            ['Adroit Hammer', 'Overlap', '0.85', '13.00', '130.00', '0%'],
            ['Adroit Hammer', 'Overlap + dynamic', '1.00', '9.73', '48.65', '62.6%'],
            ['MetaWorld', 'Original DP3', '1.00', '25.00', '250.00', '—'],
            ['MetaWorld', 'Overlap', '1.00', '25.00', '250.00', '0%'],
            ['MetaWorld', 'Overlap + dynamic', '1.00', '18.90', '94.50', '62.2%'],
          ],
          note: 'This table is the FP32 scaling run. The 0.75 to 0.85 success change lives in the quantization benchmark below, not in this table.',
        },
        {
          caption: 'Quantization benchmark. Latency is per query. Speedup is against FP32 for that execution mode.',
          columns: ['Config', 'Latency', 'Success', 'Speedup'],
          rows: [
            ['FP32 baseline', '243.8 ms', '0.75', '1×'],
            ['FP32 overlap', '171.5 ms', '0.85', '—'],
            ['FP16 overlap', '193.6 ms', '—', '0.83–0.89×'],
            ['INT8 baseline', '76.0 ms', '0.70', '3.21×'],
            ['INT8 overlap', '30.7 ms', '0.70', '5.58×'],
            ['INT8 overlap + dynamic', '—', '0.60', '5.22×'],
          ],
          note: 'FP16 is slower than FP32 at batch size 1. INT8 memory drops from about 973 MB to 0.2 MB. I did not have a latency for the INT8 dynamic row, so that cell stays blank.',
        },
      ],
    },
    {
      number: '03', slug: 'agentic-ai-governance', title: 'Agentic AI Governance Layer', category: 'AI Safety / Agentic Systems / Security',
      tagline: 'A check at every handoff, and a person in the loop before money moves.',
      summary: 'Governance for a four-agent LangGraph pipeline, with controls at every handoff and human approval for financial transactions.',
      outcome: '20/20 benchmark cases passed', tags: ['LangGraph', 'OWASP', 'AI Safety', 'Human Approval'], organization: 'iDox AI', visual: 'governance',
      details: ['Enforced four OWASP agentic-AI controls at every handoff.', 'Implemented token-gated human approval for financial transactions.', 'Designed and evaluated a four-agent LangGraph pipeline.'],
      lead: [
        'I treated the handoffs as the thing that had to be governed. Checking the final answer misses the step where one agent handed another a tool, a document, or a transaction.',
        'At iDox AI I designed that layer for a four-agent LangGraph pipeline and evaluated it against a fixed benchmark.',
      ],
      study: {
        idea: [
          'The failure I was designing against is a clean final message built on an unchecked hop. If four agents divide a task, each boundary is a place to drop a control: what the next agent is allowed to see, which tool it may call, and whether a financial action can proceed at all.',
          'I needed human approval to be a gate, not a log line. A token the system cannot mint for itself is what makes “a person approved this” mean something at the moment money would move.',
        ],
        implementation: [
          'The pipeline is four LangGraph agents. At every handoff the layer enforces four OWASP controls for agentic systems. Those checks travel with the work instead of sitting in a review after the run.',
          'Financial actions stop on a token-gated approval. The next agent does not proceed because the previous one sounded confident. It proceeds because a person issued the token. The evaluation was a set of 20 benchmark cases. The governed pipeline passed all 20.',
        ],
        thoughts: [
          'Twenty out of twenty is the score. The design choice I would keep is where the control sits. A governance layer that only reads the last message cannot see the handoff that already went wrong. Putting the same four checks on every boundary, and making the financial step wait for a token, is what the benchmark was actually exercising.',
        ],
      },
    },
    {
      number: '04', slug: 'ai-incident-tracker', title: 'AI Incident Tracker', category: 'Responsible AI / Full-Stack Engineering',
      tagline: 'A dashboard teachers can use to talk about AI incidents with teenagers.',
      summary: 'An incident-tracking dashboard supporting the AI Literacy Kit for teachers of teenagers aged 13–18.',
      outcome: 'Youth-centered incident taxonomy', tags: ['Python', 'React', 'Responsible AI', 'Data Visualization'], organization: 'Youth for Responsible AI (Y4RAI)', visual: 'incidents',
      details: ['Categorized incidents by youth impact, risk area, region, and policy safeguard.', 'Built for the Tooling Track to support responsible AI education.'],
      lead: [
        'I built the AI Incident Tracker as a dashboard for the AI Literacy Kit. The audience is teachers of teenagers aged 13 to 18, and I organized the incidents around how those students are affected.',
        'I built it on the Tooling Track at Youth for Responsible AI. The interface is the taxonomy. If a teacher cannot sort an incident by youth impact, the tracker is just another list of headlines.',
      ],
      study: {
        idea: [
          'Classroom conversation about AI harm gets stuck when the only categories are the vendor, the model, or the news cycle. A teacher needs to ask a different set of questions: who among their students is affected, what kind of risk it is, where it happened, and which safeguard or policy speaks to it.',
          'Those four cuts — youth impact, risk area, region, and policy safeguard — are the product. The dashboard exists so a lesson can start from one of them instead of from a scrolling feed.',
        ],
        implementation: [
          'I built the tracker as a Python and React dashboard. Each incident is categorized on youth impact, risk area, region, and policy safeguard, and the views are there so a teacher can filter to the slice they want to teach.',
          'It sits inside the AI Literacy Kit for ages 13–18. The Tooling Track brief was to support that education, not to publish a general-purpose incident database. I wrote the categories for that room.',
        ],
        thoughts: [
          'The part I would defend is the taxonomy, not the chart library. A visualization of the wrong categories still leaves a teacher translating adult AI news into a teenage classroom. Starting from youth impact makes the rest of the dashboard easier to trust, because the first question is already the one the lesson needs.',
        ],
      },
    },
    {
      number: '05', slug: 'legacy-systems-modernization', title: 'Legacy Systems Modernization', category: 'Distributed Systems / Backend Engineering',
      tagline: 'Mainframe jobs and file feeds, moved onto APIs and queues.',
      summary: 'Moved legacy mainframe workloads and input feeds into a scalable distributed architecture.',
      outcome: '30+ jobs · 24 input feeds', tags: ['Java', 'APIs', 'Message Queues', 'Distributed Systems'], organization: 'Morgan Stanley', visual: 'distributed',
      details: ['Migrated more than 30 legacy mainframe jobs and 24 input feeds.', 'Used APIs and message queues to enable scalable Prime Brokerage functionality, measured by Liquidity Coverage Ratio (LCR).'],
      lead: [
        'At Morgan Stanley, the Prime Brokerage work I was moving was still arriving as mainframe jobs and input feeds. The business measure on the other side was Liquidity Coverage Ratio. I had to carry that function, not just relocate the files.',
        'I worked on the path that replaced those jobs with APIs and message queues, so the same inputs could feed a distributed system instead of a single batch run.',
      ],
      study: {
        idea: [
          'A mainframe job that has run for years is a contract. Downstream teams expect a particular feed, at a particular time, with a particular meaning. Replacing it with a service only works if that contract survives the move.',
          'The scale was my argument for queues. More than 30 jobs and 24 input feeds is too much coupling to keep as point-to-point file drops. An API accepts the work. A queue lets the consumers scale without each feed knowing who is listening.',
        ],
        implementation: [
          'I migrated more than 30 legacy mainframe jobs and 24 input feeds. The new path is Java services behind APIs, with message queues between the feed and the Prime Brokerage functions that depend on it.',
          'Liquidity Coverage Ratio is the business function those jobs were serving. The architecture had to keep that calculation supplied. The success condition was not a rewritten batch window. It was a distributed path that could take the same inputs and keep the downstream function running.',
        ],
        thoughts: [
          'Modernization is easy to describe as a stack change and hard to finish as one. The decision that mattered was the boundary: APIs where a caller needs an answer, queues where a feed should not wait on every consumer. Thirty jobs is a count. The design is the part that lets the next feed join without another mainframe schedule.',
        ],
      },
    },
    {
      number: '06', slug: 'secure-database-architecture', title: 'Secure Database Architecture', category: 'Cybersecurity / Backend Infrastructure',
      tagline: 'Mutual TLS in place of Kerberos, on one internal PostgreSQL database.',
      summary: 'Independently replaced Kerberos authentication with mutual TLS on an internal PostgreSQL database.',
      outcome: 'Enterprise secure-transmission compliance', tags: ['PostgreSQL', 'mTLS', 'Security', 'Infrastructure'], organization: 'Morgan Stanley', visual: 'mtls',
      details: ['Replaced Kerberos with mutual TLS (mTLS) on an internal PostgreSQL database.', 'Met enterprise secure-transmission compliance requirements.'],
      lead: [
        'An internal PostgreSQL database was still authenticating with Kerberos. The requirement in front of it was enterprise secure transmission. I replaced that authentication path with mutual TLS.',
        'I scoped it to one database and the clients that talk to it. The work was the cutover, so those clients could prove who they were with certificates, and so the connection itself met the bar.',
      ],
      study: {
        idea: [
          'Kerberos had been the identity system for this database. The compliance requirement was no longer satisfied by that path. Mutual TLS asks both sides of the connection to present a certificate, which is a different operational problem than rotating a ticket: every client has to be issued a certificate, and the server has to refuse a connection that does not present one.',
          'I owned the change. A database migration of this kind fails quietly if one client is left on the old path, so the design had to make the new requirement the only way in.',
        ],
        implementation: [
          'The database is internal PostgreSQL. I replaced Kerberos authentication with mutual TLS. Clients authenticate with certificates, and the connection between client and database is the secured channel the requirement describes.',
          'The outcome is the compliance result: the database met the enterprise standard for secure transmission. There is no public repository. The system stays inside Morgan Stanley.',
        ],
        thoughts: [
          'The interesting part is not the acronym. It is that authentication and the transport had to change together, and that I could do it independently without leaving a second, weaker door open. A certificate check that coexists with the old Kerberos path is not the control. The control is the path the database actually accepts.',
        ],
      },
    },
  ] satisfies Project[],
  experience: [
    { year: '2026', role: 'Tech Fellow', organization: 'Youth for Responsible AI', dates: 'July 2026 – September 2026', bullets: ['Developed the AI Incident Tracker dashboard for the Tooling Track, supporting responsible AI education.'], tags: ['Python', 'React', 'Responsible AI'] },
    { year: '2026', role: 'AI/ML Intern', organization: 'iDox AI', dates: 'June 2026 – August 2026', bullets: ['Designed governance and human approval controls for multi-agent AI systems.', 'Passed all 20 benchmark cases.'], tags: ['LangGraph', 'OWASP', 'AI Safety'] },
    { year: '2022–2025', role: 'Software Engineer II', organization: 'Morgan Stanley', dates: 'January 2024 – July 2025', bullets: ['Migrated 30+ mainframe jobs and 24 input feeds.', 'Built scalable distributed architecture using APIs and message queues.', 'Independently implemented mTLS for PostgreSQL.'], tags: ['Java', 'APIs', 'Message Queues', 'PostgreSQL'] },
    { year: '2022–2025', role: 'Software Engineer I', organization: 'Morgan Stanley', dates: 'January 2023 – December 2023', bullets: ['Led a production application migration from Angular 8 to Angular 16.', 'Improved code hygiene compliance from 0.86% to 100%.', 'Earned a departmental Certificate of Recognition.'], tags: ['Angular', 'TypeScript'] },
    { year: '2022–2025', role: 'Technology Analyst and Spring Analyst Intern', organization: 'Morgan Stanley', dates: 'January 2022 – December 2022', bullets: ['Built a self-service dashboard that replaced emailed file requests to developers.'], tags: ['Internal Tools', 'Dashboard'] },
  ] satisfies Experience[],
  skills: [
    { category: 'Programming languages', ink: 'blue', items: ['Java', 'Python', 'C++', 'JavaScript', 'TypeScript', 'SQL'] },
    { category: 'Backend and frontend', ink: 'pink', items: ['Spring Boot', 'Angular', 'React', 'REST APIs', 'Message Queues'] },
    { category: 'Data and databases', ink: 'teal', items: ['PostgreSQL', 'Qdrant', 'Snowflake'] },
    { category: 'AI and machine learning', ink: 'purple', items: ['LangGraph', 'RAG', 'SPLADE', 'NLP', 'Diffusion Policies', 'INT8 Quantization'] },
    { category: 'Infrastructure and security', ink: 'orange', items: ['AWS', 'Docker', 'Jenkins', 'Linux', 'mTLS', 'OWASP Agentic AI Controls'] },
  ],
  education: [
    { institution: 'University of California, Los Angeles', degree: 'Master of Engineering — Data Science', date: 'Expected December 2026', stamp: 'IN PROGRESS', coursework: ['Large-Scale Machine Learning', 'Big Data Analytics', 'Natural Language Processing', 'Neural Networks & Deep Learning'] },
    { institution: 'SRM Institute of Science and Technology', degree: 'B.Tech — Computer Science and Engineering', date: 'Graduated May 2022', stamp: 'GPA 3.88 / 4.00', coursework: ['Machine Learning', 'Data Science', 'Artificial Intelligence', 'Data Structures & Algorithms', 'Operating Systems', 'Database Management Systems'] },
  ],
} as const

export function resumeText() {
  const lines = [
    portfolio.name.toUpperCase(), 'SOFTWARE ENGINEER / AI & ML / LOS ANGELES', '',
    portfolio.email, portfolio.github, portfolio.linkedin, portfolio.location, '',
    'PROFILE', portfolio.intro, '', 'EXPERIENCE',
    ...portfolio.experience.flatMap((item) => [`${item.role} — ${item.organization}`, item.dates, ...item.bullets.map((bullet) => `• ${bullet}`), '']),
    'SELECTED PROJECTS',
    ...portfolio.projects.flatMap((project) => [`${project.number}. ${project.title} — ${project.category}`, project.tagline, project.summary, `Outcome: ${project.outcome}`, ...project.details.map((detail) => `• ${detail}`), '']),
    'EDUCATION',
    ...portfolio.education.flatMap((item) => [`${item.degree} — ${item.institution}`, item.date, item.stamp, `Coursework: ${item.coursework.join(', ')}`, '']),
    'TECHNICAL TOOLKIT', ...portfolio.skills.map((group) => `${group.category}: ${group.items.join(', ')}`),
  ]
  return lines.join('\n')
}
