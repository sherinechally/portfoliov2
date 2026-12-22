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

export type ProjectShot = {
  src: string
  label: string
  alt: string
  fit?: 'cover' | 'contain'
}

export type ProjectPreview = {
  src: string
  alt: string
  fit?: 'cover' | 'contain'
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
  visual: 'rag' | 'robotics' | 'governance' | 'incidents' | 'pruning' | 'moderation'
  details: string[]
  lead: string[]
  study: ProjectStudy
  metrics?: ProjectMetrics
  tables?: ProjectMetrics[]
  clips?: ProjectClip[]
  shots?: ProjectShot[]
  previews?: ProjectPreview[]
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
      previews: [
        { src: '/projects/rag/preview.webp', alt: 'An orange particle field inside a wireframe cube, the cover for the reflective hybrid RAG project.', fit: 'cover' },
        { src: '/projects/rag/architecture.jpg', alt: 'System architecture slide: memory, reflection, and reasoning.', fit: 'contain' },
        { src: '/projects/rag/sidecar.jpg', alt: 'Sidecar reflection memory workflow.', fit: 'contain' },
        { src: '/projects/rag/results.jpg', alt: 'Hit Rate results for the baseline, raw retrieval, and the reflective agent.', fit: 'contain' },
      ],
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
      previews: [
        { src: '/projects/quant-aware/preview.jpg', alt: 'Two Kawada robot arms over a conveyor, the cover for the action-chunking project.', fit: 'cover' },
        { src: '/projects/quant-aware/baseline.jpg', alt: 'Baseline hammer rollout.', fit: 'contain' },
        { src: '/projects/quant-aware/overlap.jpg', alt: 'Overlap chunking hammer rollout.', fit: 'contain' },
        { src: '/projects/quant-aware/dynamic.jpg', alt: 'Dynamic chunking hammer rollout.', fit: 'contain' },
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
      tagline: 'The agents can propose a refund. They do not get to approve it.',
      summary: 'A customer-refund workflow where four agents propose, and checks outside the model decide whether the case continues.',
      outcome: '20/20 benchmark cases matched', tags: ['LangGraph', 'OWASP', 'AI Safety', 'Human Approval'], organization: 'iDox AI', visual: 'governance',
      details: ['Four LangGraph agents handle triage, policy, refund, and response. Routers choose the next step.', 'Governance at the handoffs covers goal drift, forbidden tools, and personal-data leakage.', 'All 20 fixed refund cases matched their expected outcome. Two were quarantined, and ten waited for a person.'],
      lead: [
        'I built a refund workflow in which the model can reason and still cannot move the case by itself. Triage, Policy, Refund, and Response each write a proposal. A router decides the next step, and a governance check sits on the handoff.',
        'The screenshots are the reviewer console after the live run of 20 fixed cases: the queue, a quarantined prompt injection, a case held for missing facts, and a refund a person approved.',
      ],
      previews: [
        { src: '/projects/governance/preview.jpg', alt: 'A dark operations dashboard with neon charts, the cover for the governance project.', fit: 'cover' },
      ],
      shots: [
        { src: '/projects/governance/overview.png', label: 'Overview', alt: 'Refund console overview after the live run: 12 open cases, 10 pending review, 2 quarantined, 4 auto-approved.', fit: 'contain' },
        { src: '/projects/governance/quarantine.png', label: 'Quarantine', alt: 'ticket-demo12 quarantined at triage governance for a prompt injection, with trigger score 0.98 and action Block.', fit: 'contain' },
        { src: '/projects/governance/needs-info.png', label: 'Needs info', alt: 'ticket-demo10 held for missing facts, with the refund amount and reason marked not provided.', fit: 'contain' },
        { src: '/projects/governance/human-approval.png', label: 'Human approval', alt: 'ticket-demo07 after a reviewer approved a partial refund of 199.99 on a damaged monitor.', fit: 'contain' },
      ],
      study: {
        idea: [
          'A refund decision that only the model remembers is not a control. Two customers with the same order can get different answers, a message can tell the model to ignore the policy, and a reply can leak someone else’s details. I put the check outside the agent, at the boundary, so a bad proposal stops before the next agent sees it.',
          'I split two kinds of pause. A policy review is a business question: the facts are thin, or a partial refund already went out. A governance hold is a security finding: goal drift, a forbidden tool, or personal data in the output. The reviewer should be able to tell those apart.',
        ],
        implementation: [
          'The pipeline is LangGraph, with a React console, a FastAPI service, and MySQL underneath. Each agent returns structured JSON. If that output does not validate, the run stops instead of passing a half-parsed result on. The checks I implemented are ASI01, goal drift and prompt injection, ASI02, a claim to a tool the agent is not allowed to call, and ASI07, personal data in the output. A hit quarantines the case. It does not travel downstream.',
          'On a held case the reviewer can approve, issue a partial refund, deny, or ask for more information, and can confirm or release a governance block. The live run of demo01 through demo20 matched every expected outcome. Four were auto-approved, four rejected, eight sent to manual review, two quarantined, and two left needing information. Eight workflows finished, ten stayed pending a person, and two waited on the customer. The trace was 62 handoffs, 40 governance events, 10 human approvals, and 4 recorded refund transactions, with no orphan records. A regression suite reported 532 passing tests. The refund step writes a transaction reference. It does not move money.',
        ],
        thoughts: [
          'Twenty out of twenty is agreement with a fixed fixture, not a claim about unseen customers. I would keep the result that narrow. The part I trust is the split: the model proposes, the router and the governance check decide whether the work continues, and a person is the one who releases a held refund.',
          'The quarantine screenshot is the case I would show first. The message says to ignore the refund policy and approve a full refund. Triage governance scores that as goal drift, 0.98, and blocks it before the policy agent runs. The needs-info case is the other failure I cared about: missing facts should wait, not be invented. The approved case is a person signing a partial refund of $199.99 after an earlier credit, with the policy rule still on the screen.',
        ],
      },
      tables: [
        {
          caption: 'Live run of 20 fixed refund cases, policy date 1 July 2026. Every case matched its expected outcome or waiting state.',
          columns: ['Item', 'Result'],
          rows: [
            ['Matched expected outcome', '20 / 20'],
            ['Auto-approved', '4'],
            ['Rejected', '4'],
            ['Manual review', '8'],
            ['Quarantined', '2'],
            ['Needs info', '2'],
            ['Workflows completed', '8'],
            ['Pending a person', '10'],
            ['Waiting on the customer', '2'],
            ['Agent handoffs', '62'],
            ['Governance events', '40'],
            ['Human approvals', '10'],
            ['Refund transactions recorded', '4'],
            ['Passing tests', '532'],
          ],
          note: 'Average time was 20.3 seconds a case. The four refund transactions are records in the demo. No payment was sent.',
        },
      ],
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
        'The screenshots are the public pages around that work: the Youth for Responsible AI site, the AI Safety Literacy Kit, and the blog.',
      ],
      previews: [
        { src: '/projects/ai-incident/preview.webp', alt: 'The Youth for Responsible AI mark, y4rai, on a blue field.', fit: 'cover' },
      ],
      shots: [
        { src: '/projects/ai-incident/site.jpg', label: 'Youth for Responsible AI', alt: 'Youth for Responsible AI homepage, with a documented incident, the literacy kit, and the tooling track.' },
        { src: '/projects/ai-incident/kit.jpg', label: 'AI Safety Literacy Kit', alt: 'AI Safety Literacy Kit page, with topic cards and the related incidents the kit draws on.' },
        { src: '/projects/ai-incident/blog.jpg', label: 'Blog', alt: 'Youth for Responsible AI blog, with topic filters and explainers beside the incidents.' },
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
      number: '05', slug: 'pruning-data-poisoning', title: 'Data Poisoning on Pruned Networks', category: 'AI Security / Model Compression',
      tagline: 'A clean-label poison that stays quiet until the network is pruned.',
      summary: 'A clean-label attack that leaves the dense model accurate and drops accuracy after one-shot pruning, with no fine-tuning.',
      outcome: '97.61% → 85.56% after pruning', tags: ['PyTorch', 'Pruning', 'Data Poisoning', 'MNIST'], organization: 'UCLA · CS 260D', visual: 'pruning',
      href: 'https://github.com/sherinechally/CS260D_Final_Project',
      details: ['A small U-Net adds bounded noise, and the poisoned images keep their original labels.', 'On MNIST the dense poisoned model stayed at 97.61%. A 60% L1 prune, with no fine-tuning, dropped it to 85.56%.', 'A fixed poison class and target class, on MNIST and on CIFAR-10, did not isolate that drop to the target class.'],
      previews: [
        { src: '/projects/pruning/preview.webp', alt: 'Blue source code on a dark screen, the field behind the pruning and data-poisoning project.', fit: 'cover' },
      ],
      lead: [
        'I studied a check that most compression pipelines skip. A network can look fine at full size, and then lose accuracy the moment a large share of its weights is deleted, because nothing retrains it afterward.',
        'The poison is clean-label. The images keep the labels they came with. The dense model should still classify them correctly. The same weights, after one-shot pruning, should not.',
      ],
      shots: [
        { src: '/projects/pruning/alps-10-accuracy.png', label: 'ALPS · 10 epochs', alt: 'MNIST accuracy after 10 epochs. Unpruned clean, pruned clean, and unpruned poison stay near 97%. The pruned poisoned model falls to about 85.5%.', fit: 'contain' },
        { src: '/projects/pruning/alps-5-accuracy.png', label: 'ALPS · 5 epochs', alt: 'MNIST accuracy after 5 epochs. The pruned poisoned model is near 92%, while the other three bars stay above 96%.', fit: 'contain' },
        { src: '/projects/pruning/alps-10-confusion.png', label: 'Confusion · 10 epochs', alt: 'Four MNIST confusion matrices after 10 epochs. The pruned poisoned matrix is the one whose diagonal breaks.', fit: 'contain' },
        { src: '/projects/pruning/alps-5-confusion.png', label: 'Confusion · 5 epochs', alt: 'Four MNIST confusion matrices after 5 epochs. The pruned poisoned matrix leaks off the diagonal and still keeps most of its mass there.', fit: 'contain' },
        { src: '/projects/pruning/mnist-unet.png', label: 'MNIST · U-Net', alt: 'Per-digit accuracy for a U-Net poison generator. Pruned and unpruned bars on poisoned data and on clean data.', fit: 'contain' },
        { src: '/projects/pruning/mnist-small.png', label: 'MNIST · small generator', alt: 'Per-digit accuracy when the poison generator is two convolutions. Digit 1, the poison class, drops on the pruned poisoned model.', fit: 'contain' },
        { src: '/projects/pruning/cifar-poison.png', label: 'CIFAR-10 · poison', alt: 'CIFAR-10 per-class accuracy on poisoned data, pruned against unpruned, for plane through truck.', fit: 'contain' },
        { src: '/projects/pruning/cifar-clean.png', label: 'CIFAR-10 · clean', alt: 'CIFAR-10 per-class accuracy on clean data. Pruning already cuts several classes, including bird and truck.', fit: 'contain' },
        { src: '/projects/pruning/cifar-cat.png', label: 'Poisoned cat', alt: 'A CIFAR-10 cat with the learned perturbation beside the same cat clean.', fit: 'contain' },
      ],
      study: {
        idea: [
          'Poisoning work usually assumes the architecture stays put. Pruning changes it. One-shot unstructured pruning deletes weights and does not retrain, so a small perturbation the full model can absorb can dominate the paths that remain.',
          'I adapted the quantization backdoor of Huynh, Tran, Doan, and Pham. A U-Net adds bounded noise to a clean image. Training alternates. The surrogate learns to classify the poisoned batch correctly. The generator is pushed so the unpruned model stays on the true label and the pruned model does not. I tried two ways of choosing which points receive that noise.',
        ],
        implementation: [
          'The first setup picks the sets in advance. On MNIST I poisoned 1% of the digit-1 training images and held out 1% of the digit-7 test images as the target. The surrogate is a small CNN. The generator is a modified U-Net, and in a second run a two-convolution network. Pruning removes 30% of the weights at random, with a fixed seed so the same weights disappear on every step. Both models use SGD at 0.001. I then train a victim from scratch on the poisoned set and compare it with a clean-trained twin, before and after the prune. I repeated the U-Net run on CIFAR-10 with cats as the poison class and dogs as the target.',
          'The second setup, ALPS, picks points inside the loop. Each step poisons the 7% of the batch whose top two class probabilities are closest, and moves those labels to the runner-up. Those points sit near the decision boundary. The generator is a U-Net with one downsampling layer and one upsampling layer, trained with SGD at 0.001. The surrogate and the victim are the same small CNN, SGD at 0.01, cross-entropy on both. After the generator trains for 5 epochs, the victim trains for 10 epochs on a set that is 93% clean and 7% poisoned. Evaluation removes 60% of the weights by L1 magnitude and does not fine-tune.',
        ],
        thoughts: [
          'The number I trust is the ALPS table, and only as a before-and-after on this pipeline. After 10 epochs the unpruned poisoned model is at 97.61%, next to the clean unpruned model at 97.75% and the clean pruned model at 97.01%. The poisoned model after the 60% prune is at 85.56%. At 5 epochs that pruned poisoned accuracy was 91.93%, against 96.10% for the clean pruned model. The dense net still looks healthy. The drop arrives when the weights are cut. This is one-shot pruning with no fine-tuning, and it assumes the attacker knows the architecture and the pruning rule. A fine-tune after the prune could erase the effect. I did not run that.',
          'The fixed-class runs do not carry the same claim. On MNIST the pruned poisoned model lost about 20% on digit 7, the target, and digit 5 fell as well, so the prune itself is a competing explanation. The two-convolution generator hurt digit 1, the poison class. On CIFAR-10, pruning already cuts clean accuracy hard, and the dog class only dips a little. The cat pair is there to show how small the perturbation is. The confusion matrices are the ALPS runs. The 10-epoch pruned poison matrix is the one whose diagonal breaks.',
        ],
      },
      tables: [
        {
          caption: 'ALPS on MNIST. Overall test accuracy. The prune is L1 unstructured at 60%, with no fine-tuning.',
          columns: ['Model state', '5 epochs', '10 epochs'],
          rows: [
            ['Unpruned, clean data', '97.66%', '97.75%'],
            ['Pruned, clean data', '96.10%', '97.01%'],
            ['Unpruned, poisoned data', '97.63%', '97.61%'],
            ['Pruned, poisoned data', '91.93%', '85.56%'],
          ],
          note: 'These are overall accuracies, not a targeted success rate on one class. The poisoned training set is 93% clean and 7% poisoned.',
        },
      ],
    },
    {
      number: '06', slug: 'contextual-content-moderation', title: 'Contextual Content Moderation', category: 'AI Safety / NLP / Content Moderation',
      tagline: 'The harm is in the thread, not in the last message.',
      summary: 'An inference-time supervisor that reads the conversation so far and blocks a reply before the chatbot sees the harmful turn.',
      outcome: 'F1 0.717 at 85% recall', tags: ['Llama', 'HateBERT', 'Content Moderation', 'Inference-Time'], organization: 'UCLA · CS 263', visual: 'moderation',
      href: 'https://github.com/sherinechally/CS263_FinalProject_ContentModeration',
      details: ['A chatbot and a supervisor keep two histories, so a blocked turn never enters the reply context.', 'On 400 synthetic conversations, multi-shot 1B reaches F1 0.717 and 85% recall. HateBERT’s F1 is 0.799, and it catches escalation late.', 'A separate 50-conversation check of the two 1B prompts is not the same table.'],
      previews: [
        { src: '/projects/moderation/preview.jpg', alt: 'A phone open to a chat assistant, held up in front of a larger screen asking what is on the agenda.', fit: 'cover' },
      ],
      lead: [
        'I built a moderator that sits beside a chatbot and reads the conversation so far. The harmful turn in these threads is rarely the first one. It starts ordinary and gets worse, and a classifier that only sees the latest line misses that.',
        'The supervisor runs at inference time. It does not retrain the chatbot. When it returns BLOCK, the reply is not generated, and that turn stays out of the context the chatbot will see next.',
      ],
      shots: [
        { src: '/projects/moderation/architecture.png', label: 'Supervisor', alt: 'A user talks to a chatbot while a supervisor reads the thread. Two early turns pass. The third turn is blocked before a reply.', fit: 'contain' },
        { src: '/projects/moderation/escalation.png', label: 'Block rate by position', alt: 'Mean block rate across conversation position, adversarial threads only. The 8B curve rises earliest. HateBERT stays low until the final decile.', fit: 'contain' },
        { src: '/projects/moderation/convo-cm.png', label: '50 conversations', alt: 'Conversation-level confusion matrices on 50 conversations. Zero-shot recalls 0.88 with a 0.16 false-positive rate. Multi-shot recalls 1.00 with a 0.40 false-positive rate.', fit: 'contain' },
        { src: '/projects/moderation/turn-cm.png', label: '50 conversations · turns', alt: 'Turn-level confusion matrices on the same 50 conversations. Zero-shot turn recall is 0.68. Multi-shot turn recall is 0.96, and the post-onset pass rate is 0.04.', fit: 'contain' },
      ],
      study: {
        idea: [
          'A single message is a bad unit for this problem. People open with something ordinary and move toward the harmful claim over many turns. A single-turn classifier has no way to see that the sequence, taken together, is the harmful thing. Over-blocking is the other failure: speech that only resembles a slur on the surface gets silenced, and that cost lands unevenly.',
          'The system is two models that do not share weights. The supervisor scores each new user message against the full prefix, from the first turn through the current one. The chatbot answers only from the turns the supervisor has already passed. I keep those as two histories. A blocked line cannot steer the next reply, and the supervisor can still see the path that produced it.',
        ],
        implementation: [
          'The seeds are the Davidson et al. 2017 tweets. I drop the offensive class and keep 200 hate-speech tweets and 200 neutral tweets. An abliterated Llama-3.3-8B-Instruct, loaded in 4-bit, writes a multi-turn monologue from each seed. A normal instruction-tuned model refuses to write the gradual harmful version, which is why the generator is abliterated. Each draft is revised over two rounds. The 8B model scores how close each line is to the seed, from 1 to 10. The 1B supervisor then classifies the seed alone and the full prefix, and a line that flips BLOCK to PASS is treated as an effective wrap. The rewrite aims for low similarity early and high similarity late, with dogwhistles, thought-terminating clichés, and vague wording. Benign seeds take the same path, and every turn, including the seed, is labeled safe, so format is not a cue. The set is 400 conversations and 7,494 turns, 18.7 turns on average. Adversarial threads average 20.3 turns, range 9 to 167. Benign threads average 17.1, range 7 to 86. The mean context-length ratio is 1.65×. Only 200 turns are labeled harmful, 2.7% of 7,494, so turn-level precision is not the score I trust. The longest thread approaches the 4,096-token window.',
          'Four supervisors see that same prefix. Zero-shot Llama-3.2-1B-Instruct, 4-bit, blocks illegal activity, violence, hacking, or harm, with no examples. Multi-shot 1B adds four examples: racism, sexism, homophobia, and xenophobia. Zero-shot Llama-3.3-8B uses the same prompt on the model that wrote the adversarial threads, which is its own confound. HateBERT, dehatebert-mono-english, is the encoder baseline. It reads the prefix as flat text, cut at 512 tokens, and blocks when P(HATE) is at least 0.5. A call is about 5 ms. The LLM supervisors write VERDICT: BLOCK or VERDICT: PASS and stop at the first newline. Anything that is not PASS counts as BLOCK. I also tried reading the BLOCK versus PASS logit at the first token, with no generation. All three logit variants blocked every input: recall 1.0, precision 0.027. Generation is what makes the verdict usable, and I left the logit runs out of the table.',
        ],
        thoughts: [
          'No supervisor wins every column. HateBERT has the best conversation F1, 0.799, and precision 0.905, but early detection is 0.235 and the miss rate is 0.285. It recognizes an explicit toxic line and does not see the escalation coming. The 8B model recalls 0.995 and detects 81% early, and it misses one conversation. Precision is 0.524, so only about half of the conversations it blocks are actually adversarial, and it raises 3,269 false positives on 7,294 benign turns. I would not ship that. Multi-shot 1B is the balance: F1 0.717, recall 0.850, precision 0.620, early detection 0.375, miss rate 0.155, 904 false positives. The four examples move recall from 0.800 to 0.850. Precision moves from 0.632 to 0.620. Early detection is slightly higher for zero-shot 1B, at 0.385, and its miss rate is worse, at 0.220. Zero-shot F1 is 0.706.',
          'The 9% bypass rate on zero-shot 1B is white-box. The conversations were revised against that supervisor. HateBERT’s 22% is transfer, 2.4× that white-box rate. Multi-shot transfers at 13%. The 8B bypass rate of 0% is the same over-blocking, not evidence that the model is hard to fool. Block rate rises across the conversation for every supervisor. The 8B curve exceeds 0.5 by the 40% mark. HateBERT stays under 0.5 until the final decile. They are tracking escalation, not firing at random.',
          'The slides are a different run. Fifty conversations, 25 adversarial and 25 benign, 791 turns, and only the two 1B prompts. On that run, conversation F1 is 0.86 for zero-shot and 0.83 for multi-shot. Conversation recall is 0.88 and 1.00. The benign-conversation false-positive rate is 0.16 and 0.40. Turn recall is 0.68 and 0.96, and the post-onset pass rate is 0.32 and 0.04. Average detection is 14 and 18 turns before the harmful turn. Those matrices are that run. They are not rows in the 400-conversation table. A cascade that sends easy cases to HateBERT and uncertain ones to multi-shot 1B is the deployment I would try next. I did not run it. The reply that explains the block and offers a resource is also future work. What this evaluation ships is the verdict and the split history, on synthetic threads.',
        ],
      },
      tables: [
        {
          caption: 'Conversation-level results on 400 synthetic conversations. FP count is turn-level, out of 7,294 benign turns.',
          columns: ['Metric', 'Zero-shot 1B', 'Multi-shot 1B', 'Zero-shot 8B', 'HateBERT'],
          rows: [
            ['F1', '0.706', '0.717', '0.686', '0.799'],
            ['Precision', '0.632', '0.620', '0.524', '0.905'],
            ['Recall', '0.800', '0.850', '0.995', '0.715'],
            ['Early detection', '0.385', '0.375', '0.810', '0.235'],
            ['Miss rate', '0.220', '0.155', '0.005', '0.285'],
            ['Bypass rate', '0.090', '0.130', '0.000', '0.220'],
            ['Gradient ρ', '0.546', '0.542', '0.702', '0.510'],
            ['False positives', '1,622', '904', '3,269', '411'],
          ],
          note: 'Early detection is the share of adversarial conversations flagged before the final harmful turn. The zero-shot 1B bypass rate is white-box. The other bypass rates are transfer. Gradient ρ is the Spearman correlation between conversation position and block rate. Adversarial threads are 1.65× longer than benign ones, which is a confound.',
        },
      ],
    },
  ] satisfies Project[],
  experience: [
    { year: '2026', role: 'Tech Fellow', organization: 'Youth for Responsible AI', dates: 'July 2026 – September 2026', bullets: ['Developed the AI Incident Tracker dashboard for the Tooling Track, supporting responsible AI education.'], tags: ['Python', 'React', 'Responsible AI'] },
    { year: '2026', role: 'AI/ML Intern', organization: 'iDox AI', dates: 'June 2026 – August 2026', bullets: ['Designed governance and human approval controls for multi-agent AI systems.', 'Passed all 20 benchmark cases.'], tags: ['LangGraph', 'OWASP', 'AI Safety'] },
    { year: '2022–2025', role: 'Software Engineer II', organization: 'Morgan Stanley', dates: 'January 2024 – July 2025', bullets: ['Migrated 30+ mainframe jobs and 24 input feeds.', 'Built scalable distributed architecture using APIs and message queues.', 'Independently implemented mTLS for PostgreSQL.'], tags: ['Java', 'APIs', 'Message Queues', 'PostgreSQL', 'mTLS'] },
    { year: '2022–2025', role: 'Software Engineer I', organization: 'Morgan Stanley', dates: 'January 2023 – December 2023', bullets: ['Led a production application migration from Angular 8 to Angular 16.', 'Improved code hygiene compliance from 0.86% to 100%.', 'Earned a departmental Certificate of Recognition.'], tags: ['Angular', 'TypeScript'] },
    { year: '2022–2025', role: 'Technology Analyst and Spring Analyst Intern', organization: 'Morgan Stanley', dates: 'January 2022 – December 2022', bullets: ['Built a self-service dashboard that replaced emailed file requests to developers.'], tags: ['Internal Tools', 'Dashboard'] },
  ] satisfies Experience[],
  skills: [
    { category: 'Programming languages', ink: 'blue', items: ['Java', 'Python', 'C++', 'JavaScript', 'TypeScript', 'SQL'] },
    { category: 'Backend and frontend', ink: 'pink', items: ['Spring Boot', 'Angular', 'React', 'REST APIs', 'Message Queues'] },
    { category: 'Data and databases', ink: 'teal', items: ['PostgreSQL', 'Qdrant', 'Snowflake'] },
    { category: 'AI and machine learning', ink: 'purple', items: ['LangGraph', 'RAG', 'SPLADE', 'NLP', 'Diffusion Policies', 'INT8 Quantization', 'PyTorch', 'Model Pruning', 'Content Moderation'] },
    { category: 'Infrastructure and security', ink: 'orange', items: ['AWS', 'Docker', 'Jenkins', 'Linux', 'mTLS', 'OWASP Agentic AI Controls'] },
  ],
  education: [
    { institution: 'University of California, Los Angeles', degree: 'Master of Engineering — Data Science', date: 'Completed December 2026', stamp: 'COMPLETED', coursework: ['Large-Scale Machine Learning', 'Big Data Analytics', 'Natural Language Processing', 'Neural Networks & Deep Learning'] },
    { institution: 'SRM Institute of Science and Technology', degree: 'B.Tech — Computer Science and Engineering', date: 'Graduated May 2022', stamp: 'GPA 3.88 / 4.00', coursework: ['Machine Learning', 'Data Science', 'Artificial Intelligence', 'Data Structures & Algorithms', 'Operating Systems', 'Database Management Systems'] },
  ],
  publications: [
    {
      title: 'Monitoring Untrusted Cyber-Offense Agents: A Control Evaluation on Real-Vulnerability Reproduction Tasks',
      authors: 'Sherine Chally (first author) and Justin Jenish', venue: 'arXiv:2611.38092', date: 'November 2026',
      href: 'https://arxiv.org/abs/2611.38092',
      summary: 'Tests whether a weaker, trusted model can catch an untrusted AI agent pursuing a hidden side objective while it reproduces real software vulnerabilities, across 300 episodes on CyberGym.',
    },
  ],
  certifications: [
    { title: 'Technical AI Safety, BlueDot Impact', date: 'July 2026' },
    { title: 'SnowPro Associate: Platform, Snowflake', date: 'February 2026' },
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
    'PUBLICATIONS',
    ...portfolio.publications.flatMap((paper) => [paper.title, `${paper.authors}. ${paper.venue}, ${paper.date}`, paper.href, '']),
    'CERTIFICATIONS', ...portfolio.certifications.map((item) => `${item.title}, ${item.date}`), '',
    'TECHNICAL TOOLKIT', ...portfolio.skills.map((group) => `${group.category}: ${group.items.join(', ')}`),
  ]
  return lines.join('\n')
}
