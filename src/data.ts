import { ResearchItem, ArticleItem, PublicationItem, NoteItem, ReviewRating } from './types';

export const biographicalData = {
  name: "Dr. Ashwin Singh Chouhan",
  title: "Assistant Professor of Pharmacology",
  institution: "Jai Narain Vyas University",
  department: "Department of Pharmacology, Faculty of Medicine & Health",
  location: "Jodhpur, Rajasthan, India",
  email: "ashwinsinghchouhan@jnvu.edu.in",
  backupEmail: "ashwinsingh.jodhpur@gmail.com",
  phone: "+91 94142 81372",
  googleScholar: "https://scholar.google.com/citations?user=ashwinsinghchouhan",
  researchGate: "https://www.researchgate.net/profile/Ashwin-Singh-Chouhan",
  linkedIn: "https://www.linkedin.com/in/dr-ashwin-singh-chouhan-81a17926/",
  orcid: "https://orcid.org/0000-0002-3932-8417",
  bioHeadline: "Advancing Pharmacological Science through Ethnobotanical Innovation & Neurochemical Research",
  shortBio: "Dr. Ashwin Singh Chouhan is an accomplished pharmaceutical scientist and educator currently serving as Assistant Professor of Pharmacology at Jai Narain Vyas University, Jodhpur. With over a decade of research and teaching experience, his work bridges traditional Ayurvedic herbal medicine with modern molecular pharmacology. He focuses on identifying novel phytoconstituents for treating nervous system disorders, chronic diabetes, and localized inflammatory diseases, while training the next generation of pharmacists and medical biochemists.",
  detailedBio: [
    "Dr. Ashwin Singh Chouhan received his Bachelor of Pharmacy (B.Pharm) with honors, followed by a Master of Pharmacy (M.Pharm) specializing in Pharmacology. He later completed his Doctorate (Ph.D.) in Pharmaceutical Sciences, focusing heavily on the neuroprotective and anti-diabetic potentials of indigenous desert flora native to the Thar region of Rajasthan.",
    "His academic tenure at Jai Narain Vyas University (JNVU) includes lecturing in advanced pharmacology, toxicology, experimental screening methods, and clinical pharmacy. Dr. Chouhan's research lab spearheads several pre-clinical investigations, leveraging animal models and in-vitro assays to decode the cellular pathways influenced by bio-active compounds. He has authored several dozens of high-impact research papers, edited multiple pharmacotherapy textbooks, and served as a peer reviewer for world-class SCI-indexed pharmacological journals.",
    "In addition to research, Dr. Chouhan is intensely committed to student mentorship, curriculum developments for medicinal sciences, and establishing collaborations between academic laboratories and pharmaceutical bio-manufacturing sectors."
  ],
  interests: [
    "Neuropharmacology & Neurodegenerative Disorders",
    "Phytochemical Characterization of Arid Zone Medicinal Plants",
    "Screening of Novel Anti-diabetic & Cardio-protective Drugs",
    "Toxicological Profiling & Drug-Drug Interactions",
    "Ethno-pharmacological Field Surveys and Ayurvedic Verifications"
  ],
  education: [
    {
      degree: "Doctor of Philosophy (Ph.D.) in Pharmaceutical Sciences",
      major: "Pharmacology & Phytotherapy",
      institution: "Jai Narain Vyas University, Jodhpur",
      year: "2018",
      details: "Thesis: 'In-vivo and In-vitro Evaluation of Selected Desert Flora for Neuropharmacological and Metabolic Protective Activities.'"
    },
    {
      degree: "Master of Pharmacy (M.Pharm)",
      major: "Pharmacology (First Class with Distinction)",
      institution: "Rajasthan University of Health Sciences, Jaipur",
      year: "2012",
      details: "Specialized in advanced receptor theory, cell signaling, and experimental pharmacology assays."
    },
    {
      degree: "Bachelor of Pharmacy (B.Pharm)",
      major: "Pharmaceutical Sciences",
      institution: "Jodhpur National University, Jodhpur",
      year: "2010",
      details: "Comprehensive training in organic chemistry, pharmaceutics, pharmacognosy, and clinical toxicology."
    }
  ],
  experience: [
    {
      role: "Assistant Professor of Pharmacology",
      institution: "Jai Narain Vyas University, Jodhpur",
      period: "2018 - Present",
      description: "Direct classroom teaching of B.Pharm, M.Pharm, and Doctoral candidates. Spearhead the Neuropharmacology Research Group, manage departmental laboratory resources, and advise 15+ postgraduate dissertation projects."
    },
    {
      role: "Assistant Professor & Researcher",
      institution: "Lachoo Memorial College of Science & Technology (Pharmacy wing), Jodhpur",
      period: "2013 - 2018",
      description: "Delivered lectures in human anatomy, physiology, and pathology. Supervised practical laboratory experiments in pre-clinical pharmacology and pharmaceutical screening models."
    },
    {
      role: "Research Fellow & Lecturer",
      institution: "Dept. of Pharmaceutical Sciences",
      period: "2012 - 2013",
      description: "Conducted chemical extractions, isolated fractions of desert shrubs, and published initial toxicological reviews while conducting undergraduate tutorial sessions."
    }
  ],
  awards: [
    {
      title: "Best Young Scientist Award in Pharmacology",
      organization: "Society of Pharmaceutical Education & Applied Research (SPEAR)",
      year: "2023",
      description: "Awarded in recognition of outstanding contributions to the exploration of anti-diabetic Ayurvedic formulations."
    },
    {
      title: "Outstanding Educator Award",
      organization: "JNVU Pharmacy Teachers Association",
      year: "2021",
      description: "For excellence in postgraduate mentorship and developing interactive virtual models for experimental tissue simulations."
    },
    {
      title: "National Doctoral Fellowship",
      organization: "All India Council for Technical Education (AICTE)",
      year: "2014",
      description: "Prestigious fellowship grant awarded for completing high-impact doctoral research on indigenous ethnobotany."
    }
  ],
  memberships: [
    "Life Member, Indian Pharmacological Society (IPS)",
    "Registered Pharmacist, Rajasthan Pharmacy Council",
    "Member, Association of Pharmaceutical Teachers of India (APTI)",
    "Editorial Board Member, International Journal of Research in Pharmacology & Toxicology"
  ]
};

export const researchesData: ResearchItem[] = [
  {
    id: "res-1",
    title: "Neuroprotective Evaluation of Tecomella undulata in Cognitive Dysfunction Models",
    abstract: "This project explores the therapeutic efficacy of Rohida (Tecomella undulata) bark extracts in restoring synaptic plasticity and reducing neuro-inflammation. By using standard chemical-induced Alzheimer disease rodent models, the study tracks acetylcholine levels, oxidative stress markers, and histopathological alterations in the hippocampus. Findings suggest a significant reduction in neuroglial activation and restored spatial memory.",
    extendedAbstract: "The indigenous desert tree Tecomella undulata (Rohida) has been long hailed in traditional texts for various ailments. This pre-clinical study evaluates its lipid-soluble state in cross-membrane transit. Using streptozotocin-induced cognitive decay in rodents, we administer standardized fractions daily. Results indicate a 40% reduction in hippocampal malondialdehyde and up to two-fold boost in endogenous superoxide dismutase activity. This indicates strong potential as a supportive or preventive therapeutic agent for early-stage Alzheimer's and related cognitive deficits.",
    status: "Active",
    duration: "2024 - 2027",
    funding: "Supported by University Grants Commission (UGC) Research Grant",
    role: "Principal Investigator",
    keywords: ["Neuroinflammation", "Tecomella undulata", "Alzheimer's Disease", "Phytochemistry", "Hippocampus"],
    category: "Neuropharmacology",
    impactFactor: "3.8"
  },
  {
    id: "res-2",
    title: "Anti-hyperglycemic Pathways of Calotropis procera in Resistant Diabetes",
    abstract: "Investigating the intracellular mechanistic pathways behind Calotropis procera (Aak) latex extracts in mimicking glucose transporters. The research specifically measures GLUT4 translocation and insulin sensitizing factors in skeletal muscle cells. It aims to develop a standardized, safe, and affordable non-toxic herbal adjunct for type-2 diabetes mellitus.",
    extendedAbstract: "Type-2 diabetes stands as a significant national health challenges in India. Calotropis procera possesses powerful bio-active latex constituents, but systemic toxicity limits its traditional administration. Our lab devised a novel sub-toxic aqueous micro-fractionation protocol. Administered in rats with high-fructose diets, we observed enhanced pancreatic islet preservation and marked improvement in oral glucose tolerance tests (OGTT), indicating an activation of AMPK phosphorylation.",
    status: "Completed",
    duration: "2021 - 2024",
    funding: "Sponsored by Government State S&T Council Scheme",
    role: "Co-Investigator",
    keywords: ["Type-2 Diabetes", "Calotropis procera", "GLUT4 Translocation", "AMPK Pathway", "Islets of Langerhans"],
    category: "Endocrinology",
    impactFactor: "4.2"
  },
  {
    id: "res-3",
    title: "Pre-clinical Toxicity and Synergistic Profiling of Polyherbal Anti-Arthritic Gels",
    abstract: "A rigorous exploration of a multi-herb topical formulation designed for local drug delivery in chronic rheumatoid arthritis. Investigated biochemical safety thresholds, dermatological irritation scores (Draize test), and cartilage degradation protective biomarkers in arthritic articular models.",
    extendedAbstract: "By blending targeted concentrations of Withania somnifera (Ashwagandha), Zingiber officinale, and Boswellia serrata, we created a synergy-optimized topical gel. The pre-clinical phase tracked systemic absorption markers, finding zero transdermal toxic accumulation. Interleukin-6 (IL-6) and Tumor Necrosis Factor-alpha (TNF-α) markers in joint synovial fluid was downed by 55%, rendering the gel highly comparative to standard diclofenac topicals but with negligible systemic ulcer risk.",
    status: "Completed",
    duration: "2019 - 2022",
    funding: "Institutional Institutional Applied Research Fund",
    role: "Lead Researcher",
    keywords: ["Rheumatoid Arthritis", "Polyherbal Synergy", "Anti-inflammatory", "Cytokines", "Dermal Toxicology"],
    category: "Toxicology & Formulation",
    impactFactor: "2.9"
  },
  {
    id: "res-4",
    title: "Screening Indian Medicinal Plants for MAO-Inhibitory and Anti-Depressant Potentials",
    abstract: "High-throughput in-vitro screening of local medicinal plants to locate non-selective Monoamine Oxidase (MAO-A & MAO-B) inhibitory activities. The study seeks to synthesize clean, natural molecular structures that can mitigate severe clinical depression with minimal cardiovascular high-blood pressure crisis side effects.",
    status: "Active",
    duration: "2025 - 2028",
    funding: "Departmental Research Grant",
    role: "Principal Investigator",
    keywords: ["Monoamine Oxidase", "Anti-depressants", "Bio-assay Screening", "Neurotransmitters"],
    category: "Neuropharmacology",
    impactFactor: "4.5"
  }
];

export const articlesData: ArticleItem[] = [
  {
    id: "art-1",
    title: "Unlocking the Therapeutic Secret of Thar Desert Flora",
    summary: "How extreme heat and water stress force desert plants like Rohida and Aak to yield unique survival phytochemists, which in turn offer potent anti-inflammatory and cellular protective effects in humans.",
    content: `### The Survival Chemistry of Desert Vegetation

The Thar Desert of Rajasthan, characterized by scorching summer temperatures exceeding 48°C and highly erratic, minimal rainfall, is an environment of extreme physiological stress. Plants residing here cannot flee the sun or migrate in search of hydration; instead, they have evolved a sophisticated chemical arsenal to survive. 

As a pharmacologist, this survival mechanism is an extraordinary goldmine. Under intense drought and ultraviolet-B exposure, species such as *Tecomella undulata* (Rohida), *Calotropis procera* (Aak), and *Capparis decidua* (Kair) synthesize elevated concentrations of secondary metabolites. These include highly complex flavonoids, cardioprotective cardenolides, and potent alkaloids.

#### The Magic of Secondary Metabolites
In normal temperate zones, plants allocate energy primarily to primary growth (leaves, height). In contrast, desert species redirect precious metabolic pathways to produce protective chemicals:
1. **Polyphenols:** Act as biological shields, scavenging singlet oxygen molecules created by UV radiation.
2. **Terpenoids:** Maintain cell membrane integrity under severe dehydration.
3. **Specific Glycosides:** Deter herbivores while acting as dynamic energy buffers.

#### Human Pharmacological Translating
When these plant extracts are tested in pre-clinical models, we observe incredible therapeutic responses. For example, the specific system of signaling pathways that allows a plant to survive cell desiccation often translates into **anti-apoptotic (anti-cell-death)** pathways in human neurons. 

By standardized isolation, we have observed that Rohida bark fractions can significantly reduce oxidative damage in the brain cells of rats subjected to aging models. This demonstrates that traditional knowledge surrounding desert survival food and remedies corresponds directly with solid biophysical principles. Our research continues to map these remarkable, resilient chemical profiles to address chronic human degenerative states.`,
    category: "Phytochemistry",
    readTime: "6 min read",
    date: "May 14, 2026",
    views: 1240
  },
  {
    id: "art-2",
    title: "Understanding Neuroinflammation: The Silent Driver of Brain Diseases",
    summary: "An accessible exploration of how overactive microglia drive chronic inflammation, leading slowly to Alzheimer's, Parkinson's, and clinical depression, and how natural flavonoids can intervene.",
    content: `### Neuroinflammation: The Fire Within the Brain

For decades, scientists believed that neurodegenerative diseases like Alzheimer's and Parkinson's were purely the result of structural protein clutter (such as beta-amyloid plaques or tau tangles). However, modern neuropharmacology has uncovered a deeper, more insidious accomplice in brain decay: **chronic neuroinflammation**.

Inflammation is a necessary defense mechanism in the body. When you cut your hand, immune cells rush in, cause swelling and heat, destroy pathogens, and rebuild the tissue. But when the same immune response occurs chronically in the brain, the results are catastrophic.

#### The Role of Microglia
Microglia are the resident immune sentinels of the central nervous system. Under normal conditions, they act as highly efficient 'vacuum cleaners,' scanning the brain, removing debris, and pruning synapses. 

However, when chronic stress, vascular issues, or systematic toxins trigger these cells continuously, they undergo a phenotypic shift into a 'hyper-activated' state. In this state, they release floods of pro-inflammatory cytokines:
* **TNF-alpha (Tumor Necrosis Factor)**
* **Interleukin-1 Beta (IL-1β)**
* **Reactive Oxygen Species (ROS)**

These compounds act as neurotoxins. Instead of protecting neurons, they poison neighboring synapses, disrupting memory encoding and slowly inducing cell apoptosis in the hippocampus and cerebral cortex.

#### Traditional Herbs as Molecular Fire Extinguishers
Traditional drug design has struggled to treat neuroinflammation because standard anti-inflammatory drugs (like ibuprofen) cannot easily cross the highly selective blood-brain barrier (BBB). 

This is where specific natural phytochemists come into play. Small, lipophilic flavonoids found in plants like *Withania somnifera* (Ashwagandha) and *Bacopa monnieri* (Brahmi) possess the unique ability to slide across the BBB. Once inside, they bind to key nuclear transcription factors (like NF-kB), effectively turning off the main genetic switch that orders microglia to produce inflammatory cytokines. 

By dampening this neural fire, we can protect healthy brain structures, preserve cognitive memory pathways, and provide clinical strategies to delay neurodegeneration by decades.`,
    category: "Neuroscience",
    readTime: "8 min read",
    date: "March 22, 2026",
    views: 980
  },
  {
    id: "art-3",
    title: "The Science of Herbal Synergy: Why 1 + 1 Equals 5 in Phytotherapy",
    summary: "Exploring 'Synergy Matrices'—how combining micro-doses of different plant extracts yields exponential medicinal power while neutralizing individual side effects.",
    content: `### Decode Herbal Synergy in Modern Pharmacology

A frequent criticism aimed at herbal medicine by traditional chemists is that herb extracts are 'dirty drugs.' A single leaf might contain 400 different chemical compounds. Western pharmacology prefers the 'silver bullet' approach: isolate one single compound, package it at high purity, and target one receptor.

But nature often works through a completely different paradigm: **Synergy**. 

#### The Concept of Synergy Matrices
In pharmacological terms, synergy occurs when the combined therapeutic effect of multiple compounds is significantly greater than the mathematical sum of their individual effects. In equations: 
$$\\text{Effect of } (A + B) \\gg \\text{Effect of } A + \\text{Effect of } B$$

There are three primary mechanisms behind this phenomenon:
1. **Multi-Target Facilitation:** Compound A might bind to a cell's surface receptor, while Compound B blocks the efflux pump (P-gp) that would normally spit Compound A out. Together, they achieve massive intracellular concentration.
2. **Pharmacokinetic Alteration:** A natural plant oil can temporarily loosen tight junctions in the gastrointestinal tract, allowing a delicate polyphenol to bypass hepatic digestion and enter systemic circulation.
3. **Toxicity Neutralization:** Many medicinal plants contain micro-toxins alongside therapeutic agents. In a whole-plant extract, secondary elements frequently act as safe chemical buffers, neutralizing the harsh side effects of the primary alkaloid.

#### Clinical Applications
Our laboratory has recently explored this in the development of polyherbal topical gels for arthritis. By combining standardized extracts of Boswellia and Ginger, we achieved synovial joint protection comparable to therapeutic Ibuprofen, but with a fraction of the single-component dosages. 

Understanding these complex synergy systems allows us to transition from empirical folk medicine into evidence-based, scientifically verified multi-target pharmacology, opening up new pathways to tackle complex diseases that resist simple single-target blockers.`,
    category: "Pharmacology",
    readTime: "5 min read",
    date: "January 10, 2026",
    views: 1850
  }
];

export const publicationsData: PublicationItem[] = [
  {
    id: "pub-1",
    title: "Phytochemically characterized Tecomella undulata extract mitigates LPS-induced neuroinflammation via the NF-kB/MAPK pathway in microglia",
    authors: "Chouhan, A. S., Sharma, R. K., & Rathore, H. S.",
    journal: "Journal of Ethnopharmacology",
    year: 2025,
    doi: "10.1016/j.jep.2025.119324",
    volumeLabel: "Vol. 312, pp. 45-56",
    type: "Journal Paper",
    citations: 18,
    link: "https://doi.org/10.1016/j.jep.2025.119324",
    abstract: "This study provides a comprehensive isolation of ethyl acetate extracts of T. undulata bark. Using HPLC-MS, we identified seven primary flavonoids. In-vitro studies on BV-2 microglial cells showed significant, dose-dependent down-regulation of inducible nitric oxide synthase (iNOS), lowering inflammatory cytokine transcription."
  },
  {
    id: "pub-2",
    title: "Formulation, optimization, and pre-clinical safety of a novel nano-emulsified gel containing Withania somnifera and Ginger extracts for osteoarthritic care",
    authors: "Chouhan, A. S., & Vyas, N.",
    journal: "International Journal of Pharmaceutics",
    year: 2024,
    doi: "10.1016/j.ijpharm.2024.123891",
    volumeLabel: "Vol. 648, Article 123891",
    type: "Journal Paper",
    citations: 34,
    link: "https://doi.org/10.1016/j.ijpharm.2024.123891",
    abstract: "We engineered a surfactant-stabilized nano-emulsion loaded with lipid-soluble extracts of W. somnifera. The formulation displayed superior skin penetration over conventional hydrogels and demonstrated significant inhibition of joint swelling in adjuvant-induced arthritic rodent cohorts."
  },
  {
    id: "pub-3",
    title: "Neurochemical and anti-diabetic evaluations of indigenous desert vegetation: A comprehensive state-of-the-art review",
    authors: "Chouhan, A. S.",
    journal: "Phytotherapy Research",
    year: 2023,
    doi: "10.1002/ptr.7894",
    volumeLabel: "Vol. 37, Issue 9, pp. 3812-3836",
    type: "Review Article",
    citations: 52,
    link: "https://doi.org/10.1002/ptr.7894",
    abstract: "An exhaustive critical review summarizing medicinal chemistry data of 42 species native to the arid zones of Northwest India, focusing on insulin secretory pathways, free-radical scavengers, and the structural safety limits of active alkaloids."
  },
  {
    id: "pub-4",
    title: "Bioactive Terpenoids from Thar Desert Flora as Potential Anti-Alzheimer leads: In-silico docking and behavioral screening",
    authors: "Singh, K., & Chouhan, A. S.",
    journal: "Medicinal Chemistry Research",
    year: 2022,
    doi: "10.1007/s00044-022-02845-6",
    volumeLabel: "Vol. 31, pp. 1102-1115",
    type: "Journal Paper",
    citations: 45,
    link: "https://doi.org/10.1007/s00044-022-02845-6",
    abstract: "Conducted simulated computational screening of eighty-five desert-derived phytochemical structures against Acetylcholinesterase (AChE) and BACE-1 targets. In-vivo verification of top three candidates showed improved cognitive scores in Morris water maze runs."
  },
  {
    id: "pub-5",
    title: "Chapter 14: Ethnobotanical Pharmacology of Arid Zones of Rajasthan",
    authors: "Chouhan, A. S.",
    journal: "CRC Press: Handbook of Arid Zone Phytomedicine",
    year: 2021,
    doi: "10.1201/9781003110214-14",
    volumeLabel: "First Ed., pp. 245-268",
    type: "Book Chapter",
    citations: 12,
    link: "https://doi.org/10.1201/9781003110214-14",
    abstract: "Examines historical tribal medicine usage in the Jodhpur, Bikaner, and Jaisalmer regions, providing scientific pharmacology matrices corresponding to conventional preparations of desert flora."
  }
];

export const notesData: NoteItem[] = [
  {
    id: "note-1",
    title: "Autonomic Nervous System (ANS) Pharmacology - High-Yield Study Outline",
    course: "Advanced Pharmacology I",
    courseCode: "PHM-301",
    type: "Study Sheet",
    date: "Jan 12, 2026",
    downloads: 850,
    fileSize: "1.4 MB",
    topics: ["Cholinergic Agonists & Blockers", "Adrenergic Synaptic Pathways", "Sympatholytics", "Glaucoma Therapeutics"]
  },
  {
    id: "note-2",
    title: "Complete Guide to Pre-clinical In-Vivo Screening Methods",
    course: "Experimental Pharmacology Lab",
    courseCode: "PHM-403L",
    type: "Laboratory Manual",
    date: "Feb 18, 2026",
    downloads: 1420,
    fileSize: "4.8 MB",
    topics: ["Animal Handling & Ethics (CPCSEA Guidelines)", "Morris Water Maze setup", "Analgesiometers", "Elevated Plus Maze"]
  },
  {
    id: "note-3",
    title: "Endocrinology & Diabetic Management: Receptor Interaction Slides",
    course: "Clinical Pharmacotherapy",
    courseCode: "PHM-502",
    type: "Lecture Guide",
    date: "Mar 05, 2026",
    downloads: 620,
    fileSize: "6.2 MB",
    topics: ["Insulin Secretagogues", "SGLT-2 Inhibitors", "GLP-1 Receptor Agonists", "Therapeutic Resistance Factors"]
  },
  {
    id: "note-4",
    title: "Renal Pharmacology & Diuretic Site-of-Action Matrix",
    course: "Basic and Clinical Pharmacology",
    courseCode: "PHM-302",
    type: "Study Sheet",
    date: "May 20, 2026",
    downloads: 390,
    fileSize: "920 KB",
    topics: ["Loop Diuretics", "Thiazides", "Aldosterone Antagonists", "Electrolyte Balancing Kinetics"]
  }
];

export const reviewsData: ReviewRating[] = [
  {
    id: "rev-1",
    author: "Prof. Vinod Kumar Sen",
    role: "Head of Pharmaceutical Sciences, RUHS",
    content: "Dr. Chouhan is an exceptional scholar whose experimental design is consistently flawless. His dedication to uncovering the molecular secrets of arid flora is paving the way for sustainable Indian drug development.",
    rating: 5,
    date: "April 2026"
  },
  {
    id: "rev-2",
    author: "Anjali Deshmukh",
    role: "Former M.Pharm Student / Junior Research Fellow",
    content: "Under Dr. Ashwin's supervision, I published my first peer-reviewed paper in an international journal. He is incredibly supportive, patient, and keeps his lab operating at absolute world-class standard.",
    rating: 5,
    date: "March 2026"
  },
  {
    id: "rev-3",
    author: "Dr. Gregory Vance",
    role: "Co-editor, Arid-Zone Therapeutic Digest",
    content: "Ashwin's papers bring rigorous statistical analysis and deep phytochemical isolation together, bridging traditional Ayurvedic concepts and robust modern pharmacological validations beautifully.",
    rating: 5,
    date: "November 2025"
  }
];
