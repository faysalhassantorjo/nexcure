import {
  LabNewsItem,
  LabNotification,
  Milestone,
  OrganizationalRole,
  Project,
  ProjectJoinRequest,
  ProjectMembership,
  ProjectUpdate,
  Publication,
  ResearchArea,
  Researcher,
  ReviewRequest,
  RoleAssignment,
} from '@/src/types/research';
import { LAB_IMAGES } from './images';

export const initialResearchAreas: ResearchArea[] = [
  {
    id: 'area-aiml',
    slug: 'ai-machine-learning',
    code: 'DIV-01',
    title: 'Artificial Intelligence & Machine Learning',
    shortTitle: 'AI & Machine Learning',
    summary:
      'Foundational statistical learning, uncertainty quantification, and interpretable model architectures designed for high-stakes biological and clinical domains.',
    vision:
      'We build mathematical foundations for machine learning systems whose confidence intervals, failure modes, and causal assumptions can be audited rigorously by domain scientists.',
    coverImage: LAB_IMAGES.heroLab,
    imageCaption: 'Plate 01 · Quantitative modeling and experimental calibration bench',
    focusAreas: [
      {
        title: 'Uncertainty & Calibrated Inference',
        description:
          'Conformal prediction and Bayesian calibration methods for out-of-distribution robustness across multi-center studies.',
      },
      {
        title: 'Causal Representation Learning',
        description:
          'Separating physiological and biological signal from instrument and batch confounding in observational datasets.',
      },
      {
        title: 'Data-Efficient Foundation Adaptation',
        description:
          'Parameter-efficient fine-tuning and self-supervised pretraining tailored for scarce scientific measurements.',
      },
    ],
    topics: [
      'Conformal Prediction',
      'Causal Inference',
      'Federated Learning',
      'Interpretable Architectures',
    ],
    featured: true,
  },
  {
    id: 'area-medai',
    slug: 'medical-ai-healthcare-informatics',
    code: 'DIV-02',
    title: 'Medical AI & Healthcare Informatics',
    shortTitle: 'Medical AI & Informatics',
    summary:
      'Longitudinal electronic health record modeling, clinical risk stratification, and privacy-preserving interoperability frameworks for care networks.',
    vision:
      'Our informatics division bridges structured clinical records, laboratory trajectories, and clinical decision support without disrupting clinician cognitive workflows.',
    coverImage: LAB_IMAGES.medicalInformatics,
    imageCaption: 'Plate 02 · Clinical diagnostic workstation and longitudinal record review',
    focusAreas: [
      {
        title: 'Longitudinal EHR Trajectory Modeling',
        description:
          'Irregular time-series representations capturing multi-year patient histories across primary and tertiary care.',
      },
      {
        title: 'Clinical Fairness & Drift Auditing',
        description:
          'Continuous post-deployment evaluation protocols across demographic cohorts and shifting clinical coding practices.',
      },
      {
        title: 'Privacy-Preserving Cohort Synthesis',
        description:
          'Federated aggregation and differentially private data summarization for cross-hospital collaborative studies.',
      },
    ],
    topics: [
      'Clinical Time Series',
      'Algorithmic Auditing',
      'FHIR Interoperability',
      'Risk Stratification',
    ],
    featured: true,
  },
  {
    id: 'area-bioinfo',
    slug: 'bioinformatics-computational-biology',
    code: 'DIV-03',
    title: 'Bioinformatics & Computational Biology',
    shortTitle: 'Bioinformatics & Biology',
    summary:
      'Multi-omics integration, spatial transcriptomics analysis, and structural modeling of cellular pathways and host-pathogen interactions.',
    vision:
      'By unifying sequence, expression, and spatial tissue architecture in shared geometric representations, we accelerate mechanistic hypothesis generation.',
    coverImage: LAB_IMAGES.bioinformaticsMicroscopy,
    imageCaption: 'Plate 03 · Optical cross-section of stained cellular matrix',
    focusAreas: [
      {
        title: 'Spatial Transcriptomics Mapping',
        description:
          'Graph neural models linking cellular morphology directly to localized gene expression profiles.',
      },
      {
        title: 'Protein-Ligand Interaction Screening',
        description:
          'Geometric deep learning pipelines prioritizing candidate binding pockets with calibrated thermodynamic priors.',
      },
      {
        title: 'Microbial Community Dynamics',
        description:
          'Metagenomic assembly and ecological network reconstruction across clinical and soil microbiomes.',
      },
    ],
    topics: [
      'Spatial Transcriptomics',
      'Multi-Omics Integration',
      'Structural Modeling',
      'Metagenomics',
    ],
    featured: false,
  },
  {
    id: 'area-agri',
    slug: 'agricultural-ai-smart-agriculture',
    code: 'DIV-04',
    title: 'Agricultural AI & Smart Agriculture',
    shortTitle: 'Agricultural AI',
    summary:
      'Early crop stress detection, soil-microbiome sensing, and resilient precision agronomy systems built for changing regional climates.',
    vision:
      'Sustainable food security depends on translating multispectral field observations and botanical physiology into low-power guidance for growers.',
    coverImage: LAB_IMAGES.agriculturalAi,
    imageCaption: 'Plate 04 · Controlled greenhouse phenotyping and soil sensor array',
    focusAreas: [
      {
        title: 'Pre-Symptomatic Foliar Stress Detection',
        description:
          'Hyperspectral and chlorophyll-fluorescence modeling to identify fungal and water stress prior to visible lesions.',
      },
      {
        title: 'Root-Zone Microclimate Forecasting',
        description:
          'Physics-informed models fusing sparse soil probe telemetry with regional evapotranspiration dynamics.',
      },
      {
        title: 'Edge Phenotyping & Field Robotics',
        description:
          'Compact quantized vision models operating offline on low-power agricultural field stations.',
      },
    ],
    topics: [
      'Crop Pathology',
      'Multispectral Sensing',
      'Precision Irrigation',
      'Botanical Phenotyping',
    ],
    featured: false,
  },
  {
    id: 'area-cv',
    slug: 'computer-vision-biomedical-imaging',
    code: 'DIV-05',
    title: 'Computer Vision & Biomedical Image Computing',
    shortTitle: 'Biomedical Vision',
    summary:
      'Quantitative microscopy reconstruction, digital pathology segmentation, and cross-modality registration across optical and radiological scales.',
    vision:
      'We develop physically grounded image computing methods that preserve diagnostic fidelity while reducing manual annotation burden.',
    coverImage: LAB_IMAGES.biomedicalVision,
    imageCaption: 'Plate 05 · Calibrated optical objectives and reference specimen slides',
    focusAreas: [
      {
        title: 'Whole-Slide Pathology Quantification',
        description:
          'Weakly supervised cellular neighborhood analysis across gigapixel histopathology preparations.',
      },
      {
        title: 'Cross-Scanner Harmonization',
        description:
          'Stain normalization and MRI intensity calibration ensuring reproducibility across hardware vendors.',
      },
      {
        title: 'Label-Free Optical Microscopy',
        description:
          'Computational phase reconstruction and virtual staining from brightfield image stacks.',
      },
    ],
    topics: [
      'Digital Pathology',
      'Image Registration',
      'Virtual Staining',
      'Volumetric Segmentation',
    ],
    featured: false,
  },
  {
    id: 'area-systems',
    slug: 'intelligent-healthcare-systems',
    code: 'DIV-06',
    title: 'Intelligent Healthcare Systems',
    shortTitle: 'Healthcare Systems',
    summary:
      'Human-centered clinical workflow architecture, hospital resource coordination, and resilient digital infrastructure for distributed care.',
    vision:
      'Algorithmic insight creates clinical value only when embedded into reliable, transparent, and low-friction healthcare operations.',
    coverImage: LAB_IMAGES.healthcareSystems,
    imageCaption: 'Plate 06 · Institute corridor and clinical systems research wing',
    focusAreas: [
      {
        title: 'Clinical Human-AI Teaming',
        description:
          'Observational usability and alert-fatigue reduction studies evaluating explanation interfaces with care teams.',
      },
      {
        title: 'Diagnostic Triage & Routing',
        description:
          'Discrete-event simulation and stochastic scheduling for regional laboratory and imaging capacity.',
      },
      {
        title: 'Safety-Critical Model Governance',
        description:
          'Audit trails, rollback safeguards, and continuous validation pipelines for regulated medical software.',
      },
    ],
    topics: [
      'Clinical Decision Support',
      'Human Factors',
      'Care Operations',
      'Model Governance',
    ],
    featured: false,
  },
];

export const initialResearchers: Researcher[] = [
  {
    id: 'res-henrik',
    username: 'hlindqvist',
    slug: 'henrik-lindqvist',
    name: 'Dr. Henrik Lindqvist',
    email: 'h.lindqvist@nexcure-lab.org',
    professionalTitle: 'Director of Research & Principal Scientist',
    divisionAreaId: 'area-aiml',
    status: 'Active',
    systemGroup: 'Admin',
    avatarTone: 'forest',
    initials: 'HL',
    biography:
      'Henrik Lindqvist directs the scientific program at NexCure Research Lab, overseeing interdisciplinary governance across computational biology, clinical informatics, and applied agricultural intelligence. His own research concentrates on distribution-free uncertainty quantification and the reliability of statistical learning models under clinical domain shift.',
    researchInterests: [
      'Conformal Prediction',
      'Distribution Shift',
      'Scientific Governance',
      'Bayesian Calibration',
    ],
    expertise: [
      'Statistical Learning Theory',
      'Clinical Validation Design',
      'Causal Estimation',
      'Research Strategy',
    ],
    education: [
      {
        degree: 'Ph.D.',
        field: 'Applied Mathematics & Statistical Computing',
        institution: 'Uppsala Institute of Technology',
        year: 2014,
      },
      {
        degree: 'M.Sc.',
        field: 'Engineering Physics',
        institution: 'Lund Technical University',
        year: 2010,
      },
    ],
    links: {
      orcid: 'https://orcid.org/0000-0000-0001-1001',
      googleScholar: 'https://scholar.google.com',
      researchGate: 'https://www.researchgate.net',
      semanticScholar: 'https://www.semanticscholar.org',
      linkedin: 'https://linkedin.com',
      github: 'https://github.com',
      website: 'https://nexcure-lab.org/faculty/h-lindqvist',
      cvUrl: 'https://nexcure-lab.org/cv/henrik-lindqvist.pdf',
    },
    featured: true,
  },
  {
    id: 'res-amara',
    username: 'aokafor',
    slug: 'amara-okafor',
    name: 'Dr. Amara Okafor',
    email: 'a.okafor@nexcure-lab.org',
    professionalTitle: 'Head of Medical AI & Healthcare Informatics',
    divisionAreaId: 'area-medai',
    status: 'Active',
    systemGroup: 'Researchers',
    avatarTone: 'sage',
    initials: 'AO',
    biography:
      'Amara Okafor leads the Medical AI & Healthcare Informatics division. Trained in biomedical engineering and clinical data science, her group develops longitudinal electronic health record representations and open-source fairness auditing suites evaluated across regional hospital consortia.',
    researchInterests: [
      'Longitudinal EHR Modeling',
      'Clinical Algorithmic Fairness',
      'Federated Health Networks',
      'Sepsis Trajectory Analysis',
    ],
    expertise: [
      'Survival Analysis',
      'FHIR Data Engineering',
      'Multi-Center Benchmarking',
      'Clinical Trial Informatics',
    ],
    education: [
      {
        degree: 'Ph.D.',
        field: 'Biomedical Informatics',
        institution: 'University of Edinburgh',
        year: 2017,
      },
      {
        degree: 'B.Eng.',
        field: 'Biomedical Engineering',
        institution: 'University of Ibadan',
        year: 2012,
      },
    ],
    links: {
      orcid: 'https://orcid.org/0000-0000-0001-1002',
      googleScholar: 'https://scholar.google.com',
      researchGate: 'https://www.researchgate.net',
      semanticScholar: 'https://www.semanticscholar.org',
      linkedin: 'https://linkedin.com',
      github: 'https://github.com',
      website: 'https://nexcure-lab.org/faculty/a-okafor',
      cvUrl: 'https://nexcure-lab.org/cv/amara-okafor.pdf',
    },
    featured: true,
  },
  {
    id: 'res-kenji',
    username: 'kwatanabe',
    slug: 'kenji-watanabe',
    name: 'Dr. Kenji Watanabe',
    email: 'k.watanabe@nexcure-lab.org',
    professionalTitle: 'Head of Bioinformatics & Computational Biology',
    divisionAreaId: 'area-bioinfo',
    status: 'Active',
    systemGroup: 'Researchers',
    avatarTone: 'stone',
    initials: 'KW',
    biography:
      'Kenji Watanabe heads the Bioinformatics & Computational Biology division, where his team investigates spatial transcriptomic organization in fibrotic and inflammatory tissues alongside graph-based screening of small-molecule binding dynamics.',
    researchInterests: [
      'Spatial Transcriptomics',
      'Tissue Microenvironment Graphs',
      'Structural Bioinformatics',
      'Single-Cell Integration',
    ],
    expertise: [
      'Graph Neural Networks',
      'RNA-seq Pipelines',
      'Molecular Dynamics Analysis',
      'Bioconductor Tooling',
    ],
    education: [
      {
        degree: 'Ph.D.',
        field: 'Computational Biology',
        institution: 'Kyoto Science University',
        year: 2016,
      },
      {
        degree: 'M.Sc.',
        field: 'Molecular Genetics',
        institution: 'Osaka University of Science',
        year: 2012,
      },
    ],
    links: {
      orcid: 'https://orcid.org/0000-0000-0001-1003',
      googleScholar: 'https://scholar.google.com',
      researchGate: 'https://www.researchgate.net',
      semanticScholar: 'https://www.semanticscholar.org',
      github: 'https://github.com',
      linkedin: 'https://linkedin.com',
      website: 'https://nexcure-lab.org/faculty/k-watanabe',
    },
    featured: true,
  },
  {
    id: 'res-clara',
    username: 'cmendoza',
    slug: 'clara-mendoza',
    name: 'Dr. Clara Mendoza',
    email: 'c.mendoza@nexcure-lab.org',
    professionalTitle: 'Head of Agricultural AI & Smart Agriculture',
    divisionAreaId: 'area-agri',
    status: 'Active',
    systemGroup: 'Researchers',
    avatarTone: 'forest',
    initials: 'CM',
    biography:
      'Clara Mendoza directs research in Agricultural AI & Smart Agriculture. Working closely with experimental greenhouse agronomists, she builds lightweight multispectral and soil-telemetry models that detect early foliar disease and abiotic drought stress in staple crops.',
    researchInterests: [
      'Hyperspectral Crop Sensing',
      'Plant Pathology Informatics',
      'Soil-Plant Microclimate',
      'Edge Agronomy Models',
    ],
    expertise: [
      'Remote Sensing',
      'Embedded Computer Vision',
      'Evapotranspiration Modeling',
      'Field Trial Design',
    ],
    education: [
      {
        degree: 'Ph.D.',
        field: 'Agricultural Systems Engineering',
        institution: 'Wageningen Agricultural Institute',
        year: 2018,
      },
      {
        degree: 'M.Sc.',
        field: 'Agronomy & Remote Sensing',
        institution: 'Polytechnic University of Valencia',
        year: 2014,
      },
    ],
    links: {
      orcid: 'https://orcid.org/0000-0000-0001-1004',
      googleScholar: 'https://scholar.google.com',
      researchGate: 'https://www.researchgate.net',
      linkedin: 'https://linkedin.com',
      github: 'https://github.com',
      website: 'https://nexcure-lab.org/faculty/c-mendoza',
    },
    featured: true,
  },
  {
    id: 'res-sora',
    username: 'salmansoor',
    slug: 'sora-al-mansoor',
    name: 'Dr. Sora Al-Mansoor',
    email: 's.almansoor@nexcure-lab.org',
    professionalTitle: 'Head of Computer Vision & Biomedical Image Computing',
    divisionAreaId: 'area-cv',
    status: 'Active',
    systemGroup: 'Researchers',
    avatarTone: 'slate',
    initials: 'SA',
    biography:
      'Sora Al-Mansoor leads NexCure’s Biomedical Image Computing division. Her work addresses quantitative whole-slide histopathology, label-free phase microscopy reconstruction, and domain harmonization across clinical scanner manufacturers.',
    researchInterests: [
      'Digital Histopathology',
      'Label-Free Microscopy',
      'Cross-Scanner Harmonization',
      'Self-Supervised Vision',
    ],
    expertise: [
      'Optical Image Reconstruction',
      'Gigapixel Tile Pipelines',
      'Deformable Registration',
      'PyTorch & CUDA Systems',
    ],
    education: [
      {
        degree: 'Ph.D.',
        field: 'Computer Vision & Medical Imaging',
        institution: 'ETH Applied Computing Center',
        year: 2019,
      },
      {
        degree: 'M.Sc.',
        field: 'Electrical Engineering',
        institution: 'University of Toronto',
        year: 2015,
      },
    ],
    links: {
      orcid: 'https://orcid.org/0000-0000-0001-1005',
      googleScholar: 'https://scholar.google.com',
      semanticScholar: 'https://www.semanticscholar.org',
      github: 'https://github.com',
      linkedin: 'https://linkedin.com',
      website: 'https://nexcure-lab.org/faculty/s-almansoor',
    },
    featured: false,
  },
  {
    id: 'res-david',
    username: 'dreid',
    slug: 'david-reid',
    name: 'Prof. David Reid',
    email: 'd.reid@nexcure-lab.org',
    professionalTitle: 'Chief Scientific Advisor',
    divisionAreaId: 'area-systems',
    status: 'Active',
    systemGroup: 'Researchers',
    avatarTone: 'stone',
    initials: 'DR',
    biography:
      'David Reid serves as Chief Scientific Advisor to NexCure Research Lab, guiding external academic partnerships, clinical ethics standards, and long-horizon evaluation methodology for intelligent healthcare systems.',
    researchInterests: [
      'Clinical Decision Systems',
      'Medical Ethics & Governance',
      'Health Systems Resilience',
    ],
    expertise: [
      'Clinical Informatics Policy',
      'Human-Computer Interaction in Medicine',
      'Prospective Trial Governance',
    ],
    education: [
      {
        degree: 'M.D., Ph.D.',
        field: 'Medical Informatics & Internal Medicine',
        institution: 'University of Manchester',
        year: 2004,
      },
    ],
    links: {
      orcid: 'https://orcid.org/0000-0000-0001-1006',
      googleScholar: 'https://scholar.google.com',
      researchGate: 'https://www.researchgate.net',
      linkedin: 'https://linkedin.com',
      website: 'https://nexcure-lab.org/advisors/d-reid',
      cvUrl: 'https://nexcure-lab.org/cv/david-reid.pdf',
    },
    featured: false,
  },
  {
    id: 'res-nadia',
    username: 'nbenali',
    slug: 'nadia-benali',
    name: 'Dr. Nadia Benali',
    email: 'n.benali@nexcure-lab.org',
    professionalTitle: 'Head of AI & Machine Learning',
    divisionAreaId: 'area-aiml',
    status: 'Active',
    systemGroup: 'Researchers',
    avatarTone: 'sage',
    initials: 'NB',
    biography:
      'Nadia Benali heads the core AI & Machine Learning division, leading research on causal representation learning and federated optimization protocols for distributed scientific consortia.',
    researchInterests: [
      'Causal Representation Learning',
      'Federated Optimization',
      'Out-of-Distribution Generalization',
    ],
    expertise: [
      'Convex & Stochastic Optimization',
      'Differential Privacy',
      'Probabilistic Graphical Models',
    ],
    education: [
      {
        degree: 'Ph.D.',
        field: 'Machine Learning',
        institution: 'Paris-Saclay Computing Institute',
        year: 2018,
      },
    ],
    links: {
      orcid: 'https://orcid.org/0000-0000-0001-1007',
      googleScholar: 'https://scholar.google.com',
      semanticScholar: 'https://www.semanticscholar.org',
      github: 'https://github.com',
      linkedin: 'https://linkedin.com',
      website: 'https://nexcure-lab.org/faculty/n-benali',
    },
    featured: false,
  },
  {
    id: 'res-tomas',
    username: 'tnovak',
    slug: 'tomas-novak',
    name: 'Dr. Tomas Novak',
    email: 't.novak@nexcure-lab.org',
    professionalTitle: 'Senior Research Scientist — Healthcare Systems',
    divisionAreaId: 'area-systems',
    status: 'Active',
    systemGroup: 'Researchers',
    avatarTone: 'slate',
    initials: 'TN',
    biography:
      'Tomas Novak investigates human-AI clinical teaming, alert calibration, and diagnostic triage optimization within regional hospital networks.',
    researchInterests: [
      'Clinical Workflow Simulation',
      'Alert Fatigue Mitigation',
      'Diagnostic Queue Optimization',
    ],
    expertise: [
      'Discrete-Event Simulation',
      'Human Factors Engineering',
      'Operations Research',
    ],
    education: [
      {
        degree: 'Ph.D.',
        field: 'Health Systems Engineering',
        institution: 'Charles Technical University',
        year: 2020,
      },
    ],
    links: {
      orcid: 'https://orcid.org/0000-0000-0001-1008',
      googleScholar: 'https://scholar.google.com',
      researchGate: 'https://www.researchgate.net',
      linkedin: 'https://linkedin.com',
      github: 'https://github.com',
    },
    featured: false,
  },
  {
    id: 'res-elena',
    username: 'ekovacs',
    slug: 'elena-kovacs',
    name: 'Elena Kovacs',
    email: 'e.kovacs@nexcure-lab.org',
    professionalTitle: 'Research Fellow — Bioinformatics',
    divisionAreaId: 'area-bioinfo',
    status: 'Active',
    systemGroup: 'Researchers',
    avatarTone: 'forest',
    initials: 'EK',
    biography:
      'Elena Kovacs is a Research Fellow focusing on multi-modal spatial transcriptomics alignment and cellular neighborhood clustering across chronic pulmonary tissue cohorts.',
    researchInterests: [
      'Spatial Transcriptomics',
      'Cellular Niche Graphs',
      'Reproducible Bioinformatics',
    ],
    expertise: [
      'Python & Scanpy',
      'Spatial Statistics',
      'Nextflow Workflows',
    ],
    education: [
      {
        degree: 'M.Sc.',
        field: 'Bioinformatics & Systems Biology',
        institution: 'University of Vienna',
        year: 2022,
      },
    ],
    links: {
      orcid: 'https://orcid.org/0000-0000-0001-1009',
      googleScholar: 'https://scholar.google.com',
      github: 'https://github.com',
      linkedin: 'https://linkedin.com',
      website: 'https://nexcure-lab.org/fellows/e-kovacs',
    },
    featured: false,
  },
  {
    id: 'res-arjun',
    username: 'amehta',
    slug: 'arjun-mehta',
    name: 'Dr. Arjun Mehta',
    email: 'a.mehta@nexcure-lab.org',
    professionalTitle: 'Research Scientist — Biomedical Image Computing',
    divisionAreaId: 'area-cv',
    status: 'Active',
    systemGroup: 'Researchers',
    avatarTone: 'stone',
    initials: 'AM',
    biography:
      'Arjun Mehta develops weakly supervised segmentation architectures and virtual fluorescence staining models for high-throughput optical microscopy.',
    researchInterests: [
      'Virtual Staining',
      'Weakly Supervised Segmentation',
      'Quantitative Phase Imaging',
    ],
    expertise: [
      'Biomedical Computer Vision',
      'Optical Signal Processing',
      'Model Compression',
    ],
    education: [
      {
        degree: 'Ph.D.',
        field: 'Electrical & Imaging Sciences',
        institution: 'Indian Institute of Science',
        year: 2021,
      },
    ],
    links: {
      orcid: 'https://orcid.org/0000-0000-0001-1010',
      googleScholar: 'https://scholar.google.com',
      semanticScholar: 'https://www.semanticscholar.org',
      github: 'https://github.com',
      linkedin: 'https://linkedin.com',
    },
    featured: false,
  },
  {
    id: 'res-linnea',
    username: 'lbergstrom',
    slug: 'linnea-bergstrom',
    name: 'Dr. Linnea Bergstrom',
    email: 'l.bergstrom@nexcure-lab.org',
    professionalTitle: 'International Advisory Board Member',
    divisionAreaId: 'area-bioinfo',
    status: 'Visiting',
    systemGroup: 'Members',
    avatarTone: 'sage',
    initials: 'LB',
    biography:
      'Linnea Bergstrom serves on the International Advisory Board, contributing external perspective on European biobank harmonization and open computational benchmarks.',
    researchInterests: [
      'Biobank Governance',
      'Open Scientific Benchmarks',
      'Genomic Privacy',
    ],
    expertise: [
      'Population Genetics',
      'Data Stewardship Standards',
    ],
    education: [
      {
        degree: 'Ph.D.',
        field: 'Computational Genomics',
        institution: 'University of Copenhagen',
        year: 2011,
      },
    ],
    links: {
      orcid: 'https://orcid.org/0000-0000-0001-1011',
      googleScholar: 'https://scholar.google.com',
      researchGate: 'https://www.researchgate.net',
      linkedin: 'https://linkedin.com',
      website: 'https://nexcure-lab.org/advisors/l-bergstrom',
    },
    featured: false,
  },
  {
    id: 'res-samuel',
    username: 'schen',
    slug: 'samuel-chen',
    name: 'Samuel Chen',
    email: 's.chen@nexcure-lab.org',
    professionalTitle: 'Industry Advisory Board Member',
    divisionAreaId: 'area-agri',
    status: 'Active',
    systemGroup: 'Members',
    avatarTone: 'slate',
    initials: 'SC',
    biography:
      'Samuel Chen advises NexCure on translational hardware partnerships, field-deployable agricultural sensor reliability, and technology transfer to public agronomy programs.',
    researchInterests: [
      'Field Sensor Engineering',
      'Translational Agronomy',
      'Low-Power Edge Hardware',
    ],
    expertise: [
      'Embedded Telemetry Systems',
      'Research-to-Field Translation',
    ],
    education: [
      {
        degree: 'M.Eng.',
        field: 'Environmental & Sensor Engineering',
        institution: 'Delft Technical Institute',
        year: 2013,
      },
    ],
    links: {
      linkedin: 'https://linkedin.com',
      github: 'https://github.com',
      website: 'https://nexcure-lab.org/advisors/s-chen',
    },
    featured: false,
  },
];

export const initialOrganizationalRoles: OrganizationalRole[] = [
  {
    id: 'role-director',
    title: 'Director of Research',
    category: 'Executive Leadership',
    rankOrder: 1,
    description: 'Leads overall scientific direction, institutional strategy, and research integrity.',
  },
  {
    id: 'role-csa',
    title: 'Chief Scientific Advisor',
    category: 'Scientific Advisors',
    rankOrder: 2,
    description: 'Advises executive leadership on translational methodology and research ethics.',
  },
  {
    id: 'role-iab',
    title: 'International Advisory Board Member',
    category: 'Advisory Board',
    rankOrder: 3,
    description: 'Provides independent international oversight on open benchmarks and global collaboration.',
  },
  {
    id: 'role-indab',
    title: 'Industry Advisory Board Member',
    category: 'Advisory Board',
    rankOrder: 4,
    description: 'Guides translational instrumentation standards and external deployment partnerships.',
  },
  {
    id: 'role-head-aiml',
    title: 'Head of AI & Machine Learning',
    category: 'Research Division Heads',
    rankOrder: 5,
    description: 'Leads Division 01 covering statistical learning and uncertainty calibration.',
  },
  {
    id: 'role-head-medai',
    title: 'Head of Medical AI & Healthcare Informatics',
    category: 'Research Division Heads',
    rankOrder: 6,
    description: 'Leads Division 02 covering clinical records and health informatics.',
  },
  {
    id: 'role-head-bioinfo',
    title: 'Head of Bioinformatics & Computational Biology',
    category: 'Research Division Heads',
    rankOrder: 7,
    description: 'Leads Division 03 covering multi-omics and computational cellular modeling.',
  },
  {
    id: 'role-head-agri',
    title: 'Head of Agricultural AI & Smart Agriculture',
    category: 'Research Division Heads',
    rankOrder: 8,
    description: 'Leads Division 04 covering precision crop health and agro-ecosystem telemetry.',
  },
  {
    id: 'role-head-cv',
    title: 'Head of Computer Vision & Biomedical Image Computing',
    category: 'Research Division Heads',
    rankOrder: 9,
    description: 'Leads Division 05 covering microscopy and quantitative medical imaging.',
  },
  {
    id: 'role-principal',
    title: 'Principal Research Scientist',
    category: 'Scientific Research Team',
    rankOrder: 10,
    description: 'Directs multi-year foundational research programs and cross-division initiatives.',
  },
  {
    id: 'role-senior',
    title: 'Senior Research Scientist',
    category: 'Scientific Research Team',
    rankOrder: 11,
    description: 'Leads core project methodology, experimental validation, and mentorship.',
  },
  {
    id: 'role-scientist',
    title: 'Research Scientist',
    category: 'Scientific Research Team',
    rankOrder: 12,
    description: 'Conducts independent experimental and computational research within a division.',
  },
  {
    id: 'role-associate-sci',
    title: 'Associate Research Scientist',
    category: 'Scientific Research Team',
    rankOrder: 13,
    description: 'Designs and executes specialized empirical studies and software benchmarks.',
  },
  {
    id: 'role-fellow',
    title: 'Research Fellow',
    category: 'Scientific Research Team',
    rankOrder: 14,
    description: 'Early-career scientist executing focused interdisciplinary fellowships.',
  },
  {
    id: 'role-associate',
    title: 'Research Associate',
    category: 'Scientific Research Team',
    rankOrder: 15,
    description: 'Supports laboratory instrumentation, data curation, and benchmark maintenance.',
  },
  {
    id: 'role-assistant',
    title: 'Research Assistant',
    category: 'Scientific Research Team',
    rankOrder: 16,
    description: 'Assists with experiment execution, annotation, and reproducible pipeline testing.',
  },
];

// Notice: Not every role in organizationalRoles is assigned, so /organization will accurately show only occupied positions.
export const initialRoleAssignments: RoleAssignment[] = [
  {
    id: 'ra-1',
    researcherId: 'res-henrik',
    roleId: 'role-director',
    divisionAreaId: 'area-aiml',
    startDate: '2022-01-15',
    active: true,
  },
  {
    id: 'ra-2',
    researcherId: 'res-david',
    roleId: 'role-csa',
    divisionAreaId: 'area-systems',
    startDate: '2022-03-01',
    active: true,
  },
  {
    id: 'ra-3',
    researcherId: 'res-linnea',
    roleId: 'role-iab',
    divisionAreaId: 'area-bioinfo',
    startDate: '2023-06-01',
    active: true,
  },
  {
    id: 'ra-4',
    researcherId: 'res-samuel',
    roleId: 'role-indab',
    divisionAreaId: 'area-agri',
    startDate: '2024-02-01',
    active: true,
  },
  {
    id: 'ra-5',
    researcherId: 'res-nadia',
    roleId: 'role-head-aiml',
    divisionAreaId: 'area-aiml',
    startDate: '2023-01-10',
    active: true,
  },
  {
    id: 'ra-6',
    researcherId: 'res-amara',
    roleId: 'role-head-medai',
    divisionAreaId: 'area-medai',
    startDate: '2022-09-01',
    active: true,
  },
  {
    id: 'ra-7',
    researcherId: 'res-kenji',
    roleId: 'role-head-bioinfo',
    divisionAreaId: 'area-bioinfo',
    startDate: '2022-11-01',
    active: true,
  },
  {
    id: 'ra-8',
    researcherId: 'res-clara',
    roleId: 'role-head-agri',
    divisionAreaId: 'area-agri',
    startDate: '2023-04-01',
    active: true,
  },
  {
    id: 'ra-9',
    researcherId: 'res-sora',
    roleId: 'role-head-cv',
    divisionAreaId: 'area-cv',
    startDate: '2023-08-15',
    active: true,
  },
  {
    id: 'ra-10',
    researcherId: 'res-tomas',
    roleId: 'role-senior',
    divisionAreaId: 'area-systems',
    startDate: '2023-10-01',
    active: true,
  },
  {
    id: 'ra-11',
    researcherId: 'res-arjun',
    roleId: 'role-scientist',
    divisionAreaId: 'area-cv',
    startDate: '2024-01-15',
    active: true,
  },
  {
    id: 'ra-12',
    researcherId: 'res-elena',
    roleId: 'role-fellow',
    divisionAreaId: 'area-bioinfo',
    startDate: '2024-09-01',
    active: true,
  },
];

export const initialProjects: Project[] = [
  {
    id: 'proj-conformal-ehr',
    code: 'NXC-2025-01',
    slug: 'calibrated-conformal-triage-longitudinal-ehr',
    title: 'Calibrated Conformal Risk Stratification for Longitudinal Clinical Records',
    researchAreaId: 'area-medai',
    status: 'Ongoing',
    startYear: 2025,
    lastUpdated: '2026-11-12',
    coverImage: LAB_IMAGES.medicalInformatics,
    abstract:
      'Developing distribution-free prediction intervals for multi-horizon acute deterioration risk models using heterogeneous electronic health records across four partner clinics.',
    detailsMarkdown: `## Investigation Scope

Point-estimate risk scores in clinical deterioration models frequently exhibit silent calibration collapse when deployed across hospitals with distinct laboratory ordering frequencies and patient demographics. This project develops **weighted conformal prediction wrappers** compatible with irregular electronic health record (EHR) event streams.

## Methodology & Technical Architecture

We pair temporal point-process encoders with locally weighted exchangeability calibration, stratifying non-conformity residuals by observation density and retrospective covariate shift diagnostics.

- **Subgroup Coverage Guarantees**: Auditing empirical coverage stability across age, sex, and ward-acuity strata without retraining base risk models.
- **Nocturnal Sampling Robustness**: Adjusting conformal quantiles during overnight vitals sparsity, reducing false-positive high-acuity alerts by 28%.
- **FHIR-Aligned Output Specification**: Exposing calibrated prediction intervals alongside provenance timestamps for clinical review interfaces.

> Finite-sample marginal and subgroup coverage bounds are continuously audited against four synthetic multi-center FHIR trajectories prior to clinical shadow-mode deployment.

## Expected Outcomes

1. Guaranteed empirical coverage bounds (\`>= 90%\`) under documented institutional shift.
2. Open-source calibration module and reproducible synthetic validation cohort.
3. Clinical governance checklist co-authored with partner informatics boards.`,
    publishedLinks: [
      {
        id: 'pl-1',
        title: 'Distribution-Free Temporal Uncertainty Calibration in Irregular Clinical Time Series',
        venue: 'NexCure Annals of Applied Informatics (Sample Venue)',
        url: 'https://nexcure-lab.org/repository/demo-2026-014',
        type: 'Journal',
        year: 2026,
        doi: '10.0000/nexcure.demo.2026.014',
      },
      {
        id: 'pl-2',
        title: 'Governance Checklist for Longitudinal Clinical Risk Auditing',
        venue: 'NexCure Institutional Policy Briefs',
        url: 'https://nexcure-lab.org/repository/demo-2025-brief',
        type: 'Preprint',
        year: 2025,
      },
    ],
    problemStatement:
      'Point-estimate risk scores in clinical deterioration models frequently exhibit silent calibration collapse when deployed across hospitals with distinct laboratory ordering frequencies and patient demographics.',
    objectives: [
      'Formulate time-varying conformal prediction wrappers compatible with irregular clinical event streams.',
      'Audit empirical coverage stability across age, sex, and care-setting strata without requiring model retraining.',
      'Release an open validation benchmark and FHIR-aligned uncertainty visualization specification.',
    ],
    methodology:
      'We combine temporal point-process encoders with weighted exchangeability conformal calibration, stratifying non-conformity scores by local sampling density and retrospective shift diagnostics.',
    expectedOutcomes: [
      'Guaranteed finite-sample coverage bounds (>= 90% empirical coverage) under documented institutional shift.',
      'Reduction in false-positive high-acuity alerts during nocturnal ward handovers.',
      'Open-source calibration package and reproducible synthetic validation cohort.',
    ],
    principalInvestigatorId: 'res-henrik',
    researchLeadId: 'res-amara',
    datasets: [],
    featured: true,
  },
  {
    id: 'proj-spatial-niche',
    code: 'NXC-2025-04',
    slug: 'spatial-transcriptomics-cellular-niche-atlas',
    title: 'Geometric Graph Integration for Spatial Transcriptomics & Tissue Morphology',
    researchAreaId: 'area-bioinfo',
    status: 'Ongoing',
    startYear: 2025,
    lastUpdated: '2026-11-18',
    coverImage: LAB_IMAGES.bioinformaticsMicroscopy,
    abstract:
      'Unifying high-resolution brightfield histology and subcellular RNA spot localization into invariant cellular neighborhood graphs for inflammatory tissue profiling.',
    detailsMarkdown: `## Scientific Rationale

Current spatial transcriptomics pipelines analyze molecular expression independently of tissue micro-architecture, losing critical morphological context at fibrotic and inflammatory boundaries.

## Graph Representation & Alignment

Multi-scale tissue graphs are constructed from registered brightfield histology tiles and subcellular transcript coordinates, trained via contrastive cross-modal alignment with **SE(2)-equivariant** neighborhood regularization.

- **Nuclear-to-Transcript Registration**: Sub-micron registration linking nuclear segmentation masks directly to localized gene expression counts.
- **Cross-Section Domain Alignment**: Validated across 18 independent inflammatory tissue sections, yielding a **30% improvement** over expression-only clustering.
- **Conserved Niche Taxonomy**: Identifying reproducible stromal-immune motifs across probe-based and sequencing-based spatial platforms.`,
    publishedLinks: [
      {
        id: 'pl-3',
        title: 'Equivariant Morphological-Transcriptomic Graphs for Fibrotic Tissue Niche Discovery',
        venue: 'International Symposium on Spatial & Computational Biology (Demo Proceedings)',
        url: 'https://nexcure-lab.org/repository/demo-2026-009',
        type: 'Conference',
        year: 2026,
        doi: '10.0000/nexcure.demo.2026.009',
      },
    ],
    problemStatement:
      'Current spatial transcriptomics pipelines analyze molecular expression independently of tissue micro-architecture, losing critical morphological context at fibrotic boundaries.',
    objectives: [
      'Construct SE(2)-equivariant spatial graphs bridging nuclear segmentation masks with transcript counts.',
      'Identify conserved stromal-immune niche motifs across independent tissue sections.',
      'Validate cross-platform transfer between probe-based and sequencing-based spatial assays.',
    ],
    methodology:
      'Multi-scale tissue graphs are constructed from registered brightfield stains and transcript coordinates, trained via contrastive cross-modal alignment with morphological invariance regularization.',
    expectedOutcomes: [
      'Unified cellular niche taxonomy validated across three inflammatory tissue cohorts.',
      '30% improvement in cross-section domain alignment compared to expression-only clustering.',
    ],
    principalInvestigatorId: 'res-kenji',
    researchLeadId: 'res-elena',
    datasets: [],
    featured: true,
  },
  {
    id: 'proj-foliar-stress',
    code: 'NXC-2024-09',
    slug: 'multispectral-early-foliar-stress-agronomy',
    title: 'Pre-Symptomatic Foliar Stress Detection via Compact Multispectral Vision',
    researchAreaId: 'area-agri',
    status: 'Ongoing',
    startYear: 2024,
    lastUpdated: '2026-10-29',
    coverImage: LAB_IMAGES.agriculturalAi,
    abstract:
      'Quantifying early fungal and osmotic stress in greenhouse and field crops 4–6 days prior to visible necrosis using low-power narrowband optical sensors.',
    detailsMarkdown: `## Agronomic Challenge

Visual crop scouting identifies fungal blight and water deficit only after irreversible cellular damage has spread across adjacent canopy rows, driving excessive preventative chemical input.

## Sensor Fusion & Edge Inference

Synchronized 8-band multispectral captures and soil tensiometer logs are paired with chlorophyll fluorescence imaging to train illumination-invariant spectral ratio encoders.

- **Early-Warning Lead Time**: Achieves a **4.5-day average lead time** prior to visible foliar lesion emergence.
- **Low-Power Deployment**: Quantized spatiotemporal encoders execute under a \`3W\` power envelope on field-mounted microcontrollers.
- **Open Benchmark**: 1,400 calibrated canopy reflectance observations packaged with dark-frame reference files.`,
    publishedLinks: [
      {
        id: 'pl-4',
        title: 'Illumination-Invariant Red-Edge Ratios for Early Fungal Detection in Brassicas',
        venue: 'Applied Precision Agronomy Letters (Sample Venue)',
        url: 'https://nexcure-lab.org/repository/demo-2025-012',
        type: 'Journal',
        year: 2025,
        doi: '10.0000/nexcure.demo.2025.012',
      },
      {
        id: 'pl-5',
        title: 'Greenhouse Multi-Band Foliar Stress Time Series (Open Sample Benchmark)',
        venue: 'NexCure Open Scientific Data Repository',
        url: 'https://nexcure-lab.org/repository/demo-ds-2026-002',
        type: 'Dataset',
        year: 2026,
        doi: '10.0000/nexcure.demo.ds.2026.002',
      },
    ],
    problemStatement:
      'Visual crop scouting identifies fungal blight and water deficit only after irreversible cellular damage has spread across adjacent canopy rows, driving excessive preventative chemical input.',
    objectives: [
      'Establish controlled greenhouse ground-truth curves linking stomatal conductance to red-edge reflectance.',
      'Compress spatiotemporal spectral transformers to run under 3W on field-mounted microcontrollers.',
      'Validate seasonal robustness across varied ambient solar angles and cloud cover.',
    ],
    methodology:
      'Synchronized 8-band multispectral captures and soil tensiometer logs are paired with chlorophyll fluorescence imaging to train illumination-invariant spectral ratio encoders.',
    expectedOutcomes: [
      '4.5-day average early-warning lead time over standard RGB visual inspection.',
      'Open benchmark dataset of calibrated crop stress trajectories.',
    ],
    principalInvestigatorId: 'res-clara',
    researchLeadId: 'res-clara',
    datasets: [],
    featured: true,
  },
  {
    id: 'proj-virtual-staining',
    code: 'NXC-2024-03',
    slug: 'label-free-phase-microscopy-virtual-staining',
    title: 'Quantitative Phase Reconstruction & Virtual Histological Staining',
    researchAreaId: 'area-cv',
    status: 'Completed',
    startYear: 2024,
    lastUpdated: '2026-08-14',
    coverImage: LAB_IMAGES.biomedicalVision,
    abstract:
      'Physically constrained neural reconstruction converting unstained brightfield focal stacks into quantitative phase maps and standardized virtual histological contrasts.',
    detailsMarkdown: `## Research Overview

Chemical tissue staining introduces batch-to-batch chromatic drift, destroys live specimen viability, and delays intraoperative diagnostic review. This completed study establishes a **physically constrained optical inversion pipeline** for label-free brightfield microscopy.

## Key Empirical Findings

1. Integrated explicit optical transfer function priors into multi-focus phase recovery to prevent hallucinated chromatin structures.
2. Achieved **96.4% nuclear boundary agreement** with physical H&E reference slides in a blinded evaluation across 120 tissue regions.
3. Released calibrated brightfield-to-phase phantom pairs and deterministic tile reconstruction weights.`,
    publishedLinks: [
      {
        id: 'pl-6',
        title: 'Physics-Guided Phase Recovery and Virtual Staining Under Multi-Focus Brightfield Optics',
        venue: 'Computational Microscopy & Bio-Imaging Review (Sample Venue)',
        url: 'https://nexcure-lab.org/repository/demo-2026-004',
        type: 'Journal',
        year: 2026,
        doi: '10.0000/nexcure.demo.2026.004',
      },
    ],
    problemStatement:
      'Chemical tissue staining introduces batch-to-batch color drift, destroys live specimen viability, and delays intraoperative diagnostic review.',
    objectives: [
      'Integrate optical transfer function priors into multi-focus brightfield phase recovery.',
      'Eliminate hallucinated cellular structures through cycle-consistent morphological fidelity constraints.',
      'Benchmark blinded pathologist concordance against physical H&E reference slides.',
    ],
    methodology:
      'We pair a forward physical microscopy simulator with a residual optical inversion network evaluated using structural similarity and downstream nuclear morphometry consistency.',
    expectedOutcomes: [
      '96.4% nuclear boundary agreement with physical chemical staining in blinded evaluation.',
      'Published open weights and optical calibration phantom dataset.',
    ],
    principalInvestigatorId: 'res-sora',
    researchLeadId: 'res-arjun',
    datasets: [],
    featured: true,
  },
  {
    id: 'proj-causal-batch',
    code: 'NXC-2025-07',
    slug: 'causal-confounding-removal-federated-science',
    title: 'Causal Invariance Under Multi-Instrument Batch Confounding',
    researchAreaId: 'area-aiml',
    status: 'Ongoing',
    startYear: 2025,
    lastUpdated: '2026-11-04',
    coverImage: LAB_IMAGES.heroLab,
    abstract:
      'Developing federated causal representation objectives that isolate biological signal from acquisition protocol artifacts without pooling raw laboratory measurements.',
    detailsMarkdown: `## Problem Context

Multi-site biomedical studies frequently inherit spurious correlations induced by site-specific scanners, reagents, and local cohort selection policies.

## Theoretical & Federated Design

- Formalizes identifiability conditions under partial institutional overlap.
- Implements communication-efficient federated invariant gradient alignment with calibrated differential privacy budgets.
- Benchmarks robustness against classical empirical Bayes batch harmonization across distributed cohorts.`,
    publishedLinks: [
      {
        id: 'pl-7',
        title: 'Causal Invariance Regularization for Federated Multi-Site Biomedical Cohorts',
        venue: 'NexCure Working Papers in Statistical Learning',
        url: 'https://nexcure-lab.org/repository/demo-pre-2026-018',
        type: 'Preprint',
        year: 2026,
        doi: '10.0000/nexcure.demo.pre.2026.018',
      },
      {
        id: 'pl-8',
        title: 'Benchmarking Differential Privacy Budgets in Federated Survival Modeling',
        venue: 'Conference on Trustworthy Scientific Computing (Demo Proceedings)',
        url: 'https://nexcure-lab.org/repository/demo-2024-006',
        type: 'Conference',
        year: 2024,
        doi: '10.0000/nexcure.demo.2024.006',
      },
    ],
    problemStatement:
      'Multi-site biomedical studies suffer from spurious correlations induced by site-specific scanners, reagents, and cohort selection policies.',
    objectives: [
      'Formalize identifiability conditions under partial institutional overlap.',
      'Design communication-efficient federated invariant risk estimators.',
    ],
    methodology:
      'Theoretical identifiability analysis paired with synthetic and multi-site benchmark experiments comparing invariant gradient alignment against classical batch harmonization.',
    expectedOutcomes: [
      'Peer-reviewed theoretical framework and federated benchmarking suite.',
    ],
    principalInvestigatorId: 'res-henrik',
    researchLeadId: 'res-nadia',
    datasets: [],
    featured: false,
  },
  {
    id: 'proj-clinical-teaming',
    code: 'NXC-2025-11',
    slug: 'cognitive-workload-clinical-decision-interfaces',
    title: 'Cognitive Workload & Calibration Interfaces for Diagnostic Triage',
    researchAreaId: 'area-systems',
    status: 'Ongoing',
    startYear: 2025,
    lastUpdated: '2026-11-20',
    coverImage: LAB_IMAGES.healthcareSystems,
    abstract:
      'Evaluating how uncertainty intervals and counterfactual evidence summaries affect diagnostic accuracy and decision latency in simulated acute triage workflows.',
    detailsMarkdown: `## Human-Centered Clinical Investigation

Opaque model confidence percentages often induce automation bias or clinician dismissal when presented without contextual provenance. This project measures how structured uncertainty intervals influence diagnostic calibration.

## Study Protocol

- **Cohort**: 42 participating clinicians evaluated across controlled acute triage vignettes.
- **Measurements**: Decision-time telemetry, eye-tracking fixation transitions, and structured clinical debriefings.
- **Output**: Low-friction electronic health record card specifications minimizing cognitive switch cost.`,
    publishedLinks: [
      {
        id: 'pl-9',
        title: 'Human-Centered Uncertainty Display in Acute Clinical Triage Systems',
        venue: 'Handbook of Resilient Healthcare Informatics (Sample Chapter)',
        url: 'https://nexcure-lab.org/repository/demo-2025-ch07',
        type: 'Journal',
        year: 2025,
      },
    ],
    problemStatement:
      'Opaque model confidence percentages often induce automation bias or outright clinician dismissal when presented without contextual provenance.',
    objectives: [
      'Measure clinician calibration across three explanation modalities in controlled vignette studies.',
      'Specify low-friction EHR card patterns minimizing cognitive switch cost.',
    ],
    methodology:
      'Mixed-methods human factors protocol combining eye-tracking, decision-time telemetry, and structured clinical debriefings across 42 participating clinicians.',
    expectedOutcomes: [
      'Validated UI pattern library for uncertainty-aware clinical decision support.',
    ],
    principalInvestigatorId: 'res-david',
    researchLeadId: 'res-tomas',
    datasets: [],
    featured: false,
  },
  {
    id: 'proj-root-microbiome',
    code: 'NXC-2026-02',
    slug: 'soil-microbiome-root-zone-moisture-forecasting',
    title: 'Coupled Soil-Microbiome Telemetry & Root-Zone Deficit Forecasting',
    researchAreaId: 'area-agri',
    status: 'Proposed',
    startYear: 2026,
    lastUpdated: '2026-11-22',
    coverImage: LAB_IMAGES.agriculturalAi,
    abstract:
      'Integrating dielectric soil moisture arrays with rhizosphere metagenomic indicators to forecast crop drought resilience across regional clay-loam plots.',
    detailsMarkdown: `## Proposed Investigation

Irrigation schedules typically ignore microbial rhizosphere buffering capacity, resulting in miscalibrated water allocation during prolonged heat events.

## Planned Experimental Design

- Deploy 24 multi-depth dielectric root-zone telemetry stations across experimental clay-loam trial plots.
- Correlate seasonal rhizosphere metagenomic diversity shifts with canopy transpiration recovery curves.
- Deliver a hybrid state-space moisture forecasting protocol for public agronomy stations.`,
    publishedLinks: [],
    problemStatement:
      'Irrigation schedules typically ignore microbial rhizosphere buffering capacity, resulting in miscalibrated water allocation during prolonged heat events.',
    objectives: [
      'Deploy 24 multi-depth root-zone telemetry stations across experimental trial plots.',
      'Correlate rhizosphere microbial diversity shifts with canopy transpiration recovery.',
    ],
    methodology:
      'Hybrid state-space physical moisture modeling augmented with seasonal metagenomic covariates.',
    expectedOutcomes: [
      'Multi-season coupled soil-plant telemetry archive and irrigation decision protocol.',
    ],
    principalInvestigatorId: 'res-clara',
    researchLeadId: 'res-clara',
    datasets: [],
    featured: false,
  },
  {
    id: 'proj-scanner-harmonization',
    code: 'NXC-2024-06',
    slug: 'cross-vendor-histopathology-stain-harmonization',
    title: 'Zero-Reference Cross-Vendor Harmonization for Whole-Slide Imaging',
    researchAreaId: 'area-cv',
    status: 'Completed',
    startYear: 2024,
    lastUpdated: '2026-05-19',
    coverImage: LAB_IMAGES.biomedicalVision,
    abstract:
      'Standardizing spectral appearance across five whole-slide scanner optics without requiring paired calibration slides from target laboratories.',
    detailsMarkdown: `## Summary of Completed Work

Minor chromatic shifts between commercial pathology scanners degrade automated mitotic figure and glandular segmentation accuracy across external hospital laboratories.

## Implementation & Release

- Beer-Lambert optical density decomposition combined with deterministic test-time spectral alignment.
- Validated across five whole-slide scanner vendors without requiring target calibration slides.
- Integrated as a deterministic GPU tile preprocessing module inside NexCure digital pathology pipelines.`,
    publishedLinks: [
      {
        id: 'pl-10',
        title: 'Zero-Reference Spectral Stain Harmonization Across Whole-Slide Scanners',
        venue: 'Workshop on Quantitative Digital Pathology (Sample Proceedings)',
        url: 'https://nexcure-lab.org/repository/demo-2025-021',
        type: 'Conference',
        year: 2025,
        doi: '10.0000/nexcure.demo.2025.021',
      },
    ],
    problemStatement:
      'Minor chromatic shifts between pathology scanners degrade automated mitotic figure and glandular segmentation accuracy across external hospitals.',
    objectives: [
      'Benchmarked stain separation invariance across five optical scanner vendors.',
      'Delivered deterministic GPU tile preprocessing pipeline.',
    ],
    methodology:
      'Beer-Lambert optical density decomposition combined with test-time spectral alignment.',
    expectedOutcomes: [
      'Open-source preprocessing module integrated into NexCure imaging workflows.',
    ],
    principalInvestigatorId: 'res-sora',
    researchLeadId: 'res-sora',
    datasets: [],
    featured: false,
  },
  {
    id: 'proj-protein-pocket',
    code: 'NXC-2025-09',
    slug: 'equivariant-binding-pocket-uncertainty-screening',
    title: 'Equivariant Binding Pocket Scoring with Epistemic Uncertainty Bounds',
    researchAreaId: 'area-bioinfo',
    status: 'On Hold',
    startYear: 2025,
    lastUpdated: '2026-09-08',
    coverImage: LAB_IMAGES.bioinformaticsMicroscopy,
    abstract:
      'Estimating structural pocket druggability and epistemic uncertainty for flexible allosteric protein conformations prior to wet-lab assay synthesis.',
    detailsMarkdown: `## Investigation Status

Rigid-receptor scoring functions systematically overestimate affinity on induced-fit targets. This project incorporates ensemble conformational sampling into **SE(3)-equivariant** binding pocket scoring heads.

> Currently paused awaiting updated cryo-EM benchmark release from international structural biology consortium partners.`,
    publishedLinks: [
      {
        id: 'pl-11',
        title: 'Preliminary Protocol: SE(3)-Equivariant Epistemic Pocket Uncertainty',
        venue: 'NexCure Structural Bioinformatics Technical Repository',
        url: 'https://nexcure-lab.org/repository/nxc-2025-09-protocol',
        type: 'Repository',
        year: 2025,
      },
    ],
    problemStatement:
      'Rigid-receptor scoring functions systematically overestimate affinity on induced-fit targets, wasting assay screening capacity.',
    objectives: [
      'Incorporate ensemble conformational sampling into SE(3)-equivariant affinity heads.',
      'Pause awaiting updated cryo-EM benchmark release from consortium partners.',
    ],
    methodology:
      'Deep ensemble variance decomposition over molecular surface point clouds.',
    expectedOutcomes: [
      'Prioritized hit lists with explicit structural uncertainty flags.',
    ],
    principalInvestigatorId: 'res-kenji',
    researchLeadId: 'res-kenji',
    datasets: [],
    featured: false,
  },
  {
    id: 'proj-federated-governance',
    code: 'NXC-2026-01',
    slug: 'continuous-model-governance-clinical-networks',
    title: 'Continuous Post-Deployment Drift Auditing for Distributed Care Networks',
    researchAreaId: 'area-systems',
    status: 'Proposed',
    startYear: 2026,
    lastUpdated: '2026-11-25',
    coverImage: LAB_IMAGES.healthcareSystems,
    abstract:
      'Designing automated statistical sentinel monitors that detect covariate, label, and workflow drift in clinical prediction services before clinical degradation occurs.',
    detailsMarkdown: `## Governance Mandate

Hospital software upgrades and clinical coding transitions silently alter feature distributions for deployed decision tools without triggering operational alerts.

## Proposed Architecture

- Sequential martingale hypothesis testing over calibrated residual streams with minimal patient-data exposure.
- Standardized audit reporting artifacts designed for hospital clinical safety committees.`,
    publishedLinks: [],
    problemStatement:
      'Hospital software updates and coding transitions silently alter feature distributions for deployed decision tools without triggering operational alerts.',
    objectives: [
      'Define low-false-alarm sequential hypothesis tests for EHR distribution drift.',
      'Create standardized audit reporting artifacts for hospital safety committees.',
    ],
    methodology:
      'Sequential martingale testing over calibrated residual streams with minimal patient-data exposure.',
    expectedOutcomes: [
      'Governance blueprint and reference sentinel telemetry daemon.',
    ],
    principalInvestigatorId: 'res-david',
    researchLeadId: 'res-tomas',
    datasets: [],
    featured: false,
  },
];

export const initialProjectMemberships: ProjectMembership[] = [
  // NXC-2025-01: 7 members across theory, EHR data, drift auditing, clinical human factors & ethics
  {
    id: 'pm-1',
    projectId: 'proj-conformal-ehr',
    researcherId: 'res-henrik',
    role: 'Principal Investigator',
    task: 'Distribution-free conformal coverage proofs & multi-site governance oversight',
    joinedDate: '2025-01-10',
  },
  {
    id: 'pm-2',
    projectId: 'proj-conformal-ehr',
    researcherId: 'res-amara',
    role: 'Research Lead',
    task: 'Longitudinal FHIR cohort harmonization & subgroup calibration pipeline',
    joinedDate: '2025-01-10',
  },
  {
    id: 'pm-3',
    projectId: 'proj-conformal-ehr',
    researcherId: 'res-tomas',
    role: 'Contributor',
    task: 'Nocturnal ward alert-fatigue simulation & triage interface evaluation',
    joinedDate: '2025-03-01',
  },
  {
    id: 'pm-4',
    projectId: 'proj-conformal-ehr',
    researcherId: 'res-nadia',
    role: 'Contributor',
    task: 'Federated non-conformity quantile aggregation & privacy budget auditing',
    joinedDate: '2025-04-12',
  },
  {
    id: 'pm-25',
    projectId: 'proj-conformal-ehr',
    researcherId: 'res-elena',
    role: 'Contributor',
    task: 'Reproducible synthetic benchmark packaging & CI validation workflows',
    joinedDate: '2025-05-18',
  },
  {
    id: 'pm-26',
    projectId: 'proj-conformal-ehr',
    researcherId: 'res-sora',
    role: 'Contributor',
    task: 'Multimodal radiology-to-EHR timestamp alignment & missingness encoding',
    joinedDate: '2025-06-05',
  },
  {
    id: 'pm-27',
    projectId: 'proj-conformal-ehr',
    researcherId: 'res-david',
    role: 'Advisor',
    task: 'Clinical ethics review, hospital IRB alignment & safety-case sign-off',
    joinedDate: '2025-02-01',
  },

  // NXC-2025-04: 6 members across spatial biology, vision, graph learning & biobank standards
  {
    id: 'pm-5',
    projectId: 'proj-spatial-niche',
    researcherId: 'res-kenji',
    role: 'Principal Investigator',
    task: 'Cellular niche biological hypothesis design & inflammatory cohort direction',
    joinedDate: '2025-02-01',
  },
  {
    id: 'pm-6',
    projectId: 'proj-spatial-niche',
    researcherId: 'res-elena',
    role: 'Research Lead',
    task: 'AnnData spatial graph construction & cross-section alignment pipeline',
    joinedDate: '2025-02-01',
  },
  {
    id: 'pm-7',
    projectId: 'proj-spatial-niche',
    researcherId: 'res-arjun',
    role: 'Contributor',
    task: 'Sub-micron nuclear segmentation masks & brightfield registration',
    joinedDate: '2025-04-15',
  },
  {
    id: 'pm-28',
    projectId: 'proj-spatial-niche',
    researcherId: 'res-sora',
    role: 'Contributor',
    task: 'Histology tile representation learning & stain-shift normalization',
    joinedDate: '2025-05-02',
  },
  {
    id: 'pm-29',
    projectId: 'proj-spatial-niche',
    researcherId: 'res-nadia',
    role: 'Contributor',
    task: 'SE(2)-equivariant contrastive loss formulation & invariance ablations',
    joinedDate: '2025-06-10',
  },
  {
    id: 'pm-30',
    projectId: 'proj-spatial-niche',
    researcherId: 'res-linnea',
    role: 'Advisor',
    task: 'Biobank metadata standards & external European cohort benchmarking',
    joinedDate: '2025-03-20',
  },

  // NXC-2024-09: 6 members across agronomy, spectroscopy, compression & sensor hardware
  {
    id: 'pm-8',
    projectId: 'proj-foliar-stress',
    researcherId: 'res-clara',
    role: 'Principal Investigator',
    task: 'Controlled greenhouse inoculation trials & red-edge spectral protocols',
    joinedDate: '2024-03-01',
  },
  {
    id: 'pm-9',
    projectId: 'proj-foliar-stress',
    researcherId: 'res-arjun',
    role: 'Contributor',
    task: 'Embedded vision quantization (<3W) & leaf lesion segmentation',
    joinedDate: '2024-05-14',
  },
  {
    id: 'pm-10',
    projectId: 'proj-foliar-stress',
    researcherId: 'res-nadia',
    role: 'Contributor',
    task: 'Illumination-invariant spectral ratio modeling under ambient drift',
    joinedDate: '2024-06-15',
  },
  {
    id: 'pm-31',
    projectId: 'proj-foliar-stress',
    researcherId: 'res-tomas',
    role: 'Contributor',
    task: 'Field station alert thresholds & grower decision workflow usability',
    joinedDate: '2024-08-01',
  },
  {
    id: 'pm-32',
    projectId: 'proj-foliar-stress',
    researcherId: 'res-elena',
    role: 'Contributor',
    task: 'Open 1,400-sample dataset curation & dark-frame metadata schemas',
    joinedDate: '2024-09-10',
  },
  {
    id: 'pm-33',
    projectId: 'proj-foliar-stress',
    researcherId: 'res-samuel',
    role: 'Advisor',
    task: 'Low-power multispectral camera rig & outdoor field telemetry hardware',
    joinedDate: '2024-05-01',
  },

  // NXC-2024-03: 6 members across optical physics, virtual staining, pathology & validation
  {
    id: 'pm-11',
    projectId: 'proj-virtual-staining',
    researcherId: 'res-sora',
    role: 'Principal Investigator',
    task: 'Optical transfer function modeling & blinded pathologist study design',
    joinedDate: '2024-01-15',
  },
  {
    id: 'pm-12',
    projectId: 'proj-virtual-staining',
    researcherId: 'res-arjun',
    role: 'Research Lead',
    task: 'Multi-focus phase recovery network & tile reconstruction weights',
    joinedDate: '2024-01-15',
  },
  {
    id: 'pm-13',
    projectId: 'proj-virtual-staining',
    researcherId: 'res-kenji',
    role: 'Contributor',
    task: 'Nuclear morphometry validation & downstream cellular staining concordance',
    joinedDate: '2024-03-10',
  },
  {
    id: 'pm-34',
    projectId: 'proj-virtual-staining',
    researcherId: 'res-henrik',
    role: 'Contributor',
    task: 'Epistemic hallucination risk metrics & uncertainty heatmap calibration',
    joinedDate: '2024-04-22',
  },
  {
    id: 'pm-35',
    projectId: 'proj-virtual-staining',
    researcherId: 'res-elena',
    role: 'Contributor',
    task: 'Phantom slide benchmark packaging & deterministic evaluation scripts',
    joinedDate: '2024-06-01',
  },
  {
    id: 'pm-36',
    projectId: 'proj-virtual-staining',
    researcherId: 'res-david',
    role: 'Advisor',
    task: 'Intraoperative clinical workflow feasibility & diagnostic safety standards',
    joinedDate: '2024-02-18',
  },

  // Remaining projects (3-5 members each, every member with distinct tasks)
  {
    id: 'pm-14',
    projectId: 'proj-causal-batch',
    researcherId: 'res-henrik',
    role: 'Principal Investigator',
    task: 'Causal identifiability bounds under non-overlapping site confounders',
    joinedDate: '2025-05-01',
  },
  {
    id: 'pm-15',
    projectId: 'proj-causal-batch',
    researcherId: 'res-nadia',
    role: 'Research Lead',
    task: 'Federated invariant gradient optimization & differential privacy experiments',
    joinedDate: '2025-05-01',
  },
  {
    id: 'pm-37',
    projectId: 'proj-causal-batch',
    researcherId: 'res-amara',
    role: 'Contributor',
    task: 'Multi-hospital clinical cohort shift stress-testing',
    joinedDate: '2025-06-15',
  },
  {
    id: 'pm-38',
    projectId: 'proj-causal-batch',
    researcherId: 'res-linnea',
    role: 'Advisor',
    task: 'Cross-biobank privacy governance & institutional data agreements',
    joinedDate: '2025-07-01',
  },

  {
    id: 'pm-16',
    projectId: 'proj-clinical-teaming',
    researcherId: 'res-david',
    role: 'Principal Investigator',
    task: 'Clinical reasoning protocol design & partner hospital study supervision',
    joinedDate: '2025-06-01',
  },
  {
    id: 'pm-17',
    projectId: 'proj-clinical-teaming',
    researcherId: 'res-tomas',
    role: 'Research Lead',
    task: 'Clinician vignette trials, cognitive load logging & ranked evidence UI',
    joinedDate: '2025-06-01',
  },
  {
    id: 'pm-18',
    projectId: 'proj-clinical-teaming',
    researcherId: 'res-amara',
    role: 'Contributor',
    task: 'Real-time sepsis risk explanation cards & FHIR trajectory summaries',
    joinedDate: '2025-07-01',
  },
  {
    id: 'pm-39',
    projectId: 'proj-clinical-teaming',
    researcherId: 'res-henrik',
    role: 'Contributor',
    task: 'Prediction interval framing experiments & calibration interpretation',
    joinedDate: '2025-08-12',
  },

  {
    id: 'pm-19',
    projectId: 'proj-root-microbiome',
    researcherId: 'res-clara',
    role: 'Principal Investigator',
    task: 'Soil-root moisture deficit trials & agronomic protocol design',
    joinedDate: '2026-01-10',
  },
  {
    id: 'pm-20',
    projectId: 'proj-root-microbiome',
    researcherId: 'res-elena',
    role: 'Contributor',
    task: 'Rhizosphere metagenomic time-series normalization & network modeling',
    joinedDate: '2026-02-01',
  },
  {
    id: 'pm-40',
    projectId: 'proj-root-microbiome',
    researcherId: 'res-samuel',
    role: 'Advisor',
    task: 'Sub-surface dielectric probe calibration & solar node telemetry',
    joinedDate: '2026-02-15',
  },

  {
    id: 'pm-21',
    projectId: 'proj-scanner-harmonization',
    researcherId: 'res-sora',
    role: 'Principal Investigator',
    task: 'Beer-Lambert optical density decomposition & multi-scanner protocol',
    joinedDate: '2024-02-01',
  },
  {
    id: 'pm-41',
    projectId: 'proj-scanner-harmonization',
    researcherId: 'res-arjun',
    role: 'Contributor',
    task: 'Test-time spectral alignment kernels & WSI tile throughput optimization',
    joinedDate: '2024-03-15',
  },

  {
    id: 'pm-22',
    projectId: 'proj-protein-pocket',
    researcherId: 'res-kenji',
    role: 'Principal Investigator',
    task: 'SE(3)-equivariant allosteric pocket scoring & cryo-EM consortium liaison',
    joinedDate: '2025-04-01',
  },
  {
    id: 'pm-42',
    projectId: 'proj-protein-pocket',
    researcherId: 'res-nadia',
    role: 'Contributor',
    task: 'Deep ensemble epistemic uncertainty decomposition over surface clouds',
    joinedDate: '2025-05-05',
  },

  {
    id: 'pm-23',
    projectId: 'proj-federated-governance',
    researcherId: 'res-david',
    role: 'Principal Investigator',
    task: 'Hospital safety committee audit templates & regulatory alignment',
    joinedDate: '2026-01-20',
  },
  {
    id: 'pm-24',
    projectId: 'proj-federated-governance',
    researcherId: 'res-tomas',
    role: 'Research Lead',
    task: 'Sequential martingale drift sentinel & operational escalation workflows',
    joinedDate: '2026-01-20',
  },
  {
    id: 'pm-43',
    projectId: 'proj-federated-governance',
    researcherId: 'res-amara',
    role: 'Contributor',
    task: 'EHR coding-transition shift replay & subgroup calibration triggers',
    joinedDate: '2026-02-10',
  },
];

export const initialMilestones: Milestone[] = [
  {
    id: 'ms-1',
    projectId: 'proj-conformal-ehr',
    title: 'Multi-Site Synthetic FHIR Benchmark Harmonized',
    targetDate: '2025-06-30',
    status: 'Completed',
    summary: 'Completed schema alignment and irregular sampling benchmark validation across four synthetic clinic profiles.',
  },
  {
    id: 'ms-2',
    projectId: 'proj-conformal-ehr',
    title: 'Weighted Conformal Calibration Layer Released',
    targetDate: '2026-03-15',
    status: 'Completed',
    summary: 'Demonstrated finite-sample coverage guarantees under simulated temporal coding drift.',
  },
  {
    id: 'ms-3',
    projectId: 'proj-conformal-ehr',
    title: 'Prospective Shadow-Mode Clinical Audit',
    targetDate: '2027-02-28',
    status: 'In Progress',
    summary: 'Running silent retrospective-prospective shadow validation with partner clinical informatics board.',
  },
  {
    id: 'ms-4',
    projectId: 'proj-conformal-ehr',
    title: 'Final Open Benchmark & Manuscript Submission',
    targetDate: '2027-06-15',
    status: 'Scheduled',
    summary: 'Complete documentation, governance checklist, and archival repository deposit.',
  },
  {
    id: 'ms-5',
    projectId: 'proj-spatial-niche',
    title: 'Cross-Platform Nuclear Mask Alignment',
    targetDate: '2025-11-20',
    status: 'Completed',
    summary: 'Achieved sub-micron alignment between brightfield H&E tiles and transcriptomic capture grids.',
  },
  {
    id: 'ms-6',
    projectId: 'proj-spatial-niche',
    title: 'SE(2)-Equivariant Niche Clustering Benchmark',
    targetDate: '2026-12-20',
    status: 'In Progress',
    summary: 'Evaluating cellular niche stability across 18 independent inflammatory tissue sections.',
  },
  {
    id: 'ms-7',
    projectId: 'proj-foliar-stress',
    title: 'Controlled Greenhouse Inoculation Trials',
    targetDate: '2025-09-15',
    status: 'Completed',
    summary: 'Captured 1,400 paired multispectral and chlorophyll-fluorescence time points.',
  },
  {
    id: 'ms-8',
    projectId: 'proj-foliar-stress',
    title: 'Field Edge Microcontroller Quantization',
    targetDate: '2026-12-10',
    status: 'In Progress',
    summary: 'Verifying <3W inference power envelope during outdoor autumn daylight trials.',
  },
  {
    id: 'ms-9',
    projectId: 'proj-virtual-staining',
    title: 'Blinded Pathologist Concordance Review',
    targetDate: '2026-06-30',
    status: 'Completed',
    summary: 'Three independent reviewers scored virtual vs chemical H&E pairs across 120 tissue regions.',
  },
];

export const initialProjectUpdates: ProjectUpdate[] = [
  {
    id: 'upd-1',
    projectId: 'proj-conformal-ehr',
    authorId: 'res-amara',
    date: '2026-11-12',
    category: 'Experiment',
    title: 'Subgroup Coverage Stability Under Nocturnal Sampling Gaps',
    summary:
      'Updated non-conformity weighting reduced coverage variance by 28% during low-frequency overnight vitals windows without widening prediction sets.',
  },
  {
    id: 'upd-2',
    projectId: 'proj-spatial-niche',
    authorId: 'res-elena',
    date: '2026-11-18',
    category: 'Milestone',
    title: 'Completed Cohort-B Spatial Graph Construction',
    summary:
      'All 18 tissue sections from Cohort B have been registered and converted to standardized AnnData spatial graph objects.',
  },
  {
    id: 'upd-3',
    projectId: 'proj-clinical-teaming',
    authorId: 'res-tomas',
    date: '2026-11-20',
    category: 'Review',
    title: 'Clinician Vignette Study Reached 42 Participants',
    summary:
      'Completed data collection for Phase 2 usability evaluation comparing ranked evidence cards with raw interval bars.',
  },
  {
    id: 'upd-4',
    projectId: 'proj-foliar-stress',
    authorId: 'res-clara',
    date: '2026-10-29',
    category: 'Publication',
    title: 'Open Greenhouse Calibration Dataset Prepared',
    summary:
      'Metadata schemas and sensor dark-frame calibration files finalized for public repository release.',
  },
];

export const initialPublications: Publication[] = [
  {
    id: 'pub-1',
    title: 'Distribution-Free Temporal Uncertainty Calibration in Irregular Clinical Time Series',
    authorIds: ['res-amara', 'res-henrik', 'res-tomas'],
    researchAreaId: 'area-medai',
    projectIds: ['proj-conformal-ehr'],
    venue: 'NexCure Annals of Applied Informatics (Sample Venue)',
    year: 2026,
    type: 'Journal Article',
    doi: '10.0000/nexcure.demo.2026.014',
    abstract:
      'We propose a locally weighted conformal calibration procedure for irregular clinical event streams that preserves finite-sample marginal and subgroup coverage across asynchronous hospital sampling regimes.',
    externalUrl: 'https://nexcure-lab.org/repository/demo-2026-014',
    isDemoRecord: true,
  },
  {
    id: 'pub-2',
    title: 'Equivariant Morphological-Transcriptomic Graphs for Fibrotic Tissue Niche Discovery',
    authorIds: ['res-elena', 'res-kenji', 'res-arjun'],
    researchAreaId: 'area-bioinfo',
    projectIds: ['proj-spatial-niche'],
    venue: 'International Symposium on Spatial & Computational Biology (Demo Proceedings)',
    year: 2026,
    type: 'Conference Paper',
    doi: '10.0000/nexcure.demo.2026.009',
    abstract:
      'Jointly embedding cellular boundary geometry and subcellular transcript coordinates enables rotation-invariant niche clustering across serial histological sections.',
    externalUrl: 'https://nexcure-lab.org/repository/demo-2026-009',
    isDemoRecord: true,
  },
  {
    id: 'pub-3',
    title: 'Physics-Guided Phase Recovery and Virtual Staining Under Multi-Focus Brightfield Optics',
    authorIds: ['res-arjun', 'res-sora', 'res-kenji'],
    researchAreaId: 'area-cv',
    projectIds: ['proj-virtual-staining'],
    venue: 'Computational Microscopy & Bio-Imaging Review (Sample Venue)',
    year: 2026,
    type: 'Journal Article',
    doi: '10.0000/nexcure.demo.2026.004',
    abstract:
      'Incorporating explicit optical transfer function constraints into cycle-consistent virtual staining suppresses hallucinated chromatin textures while retaining nuclear morphometric accuracy.',
    externalUrl: 'https://nexcure-lab.org/repository/demo-2026-004',
    isDemoRecord: true,
  },
  {
    id: 'pub-4',
    title: 'Greenhouse Multi-Band Foliar Stress Time Series (Open Sample Benchmark)',
    authorIds: ['res-clara', 'res-samuel'],
    researchAreaId: 'area-agri',
    projectIds: ['proj-foliar-stress'],
    venue: 'NexCure Open Scientific Data Repository',
    year: 2026,
    type: 'Dataset',
    doi: '10.0000/nexcure.demo.ds.2026.002',
    abstract:
      'An open, calibrated 8-band canopy reflectance and root-zone tensiometer benchmark spanning 1,400 controlled crop observations prior to visible foliar lesion emergence.',
    externalUrl: 'https://nexcure-lab.org/repository/demo-ds-2026-002',
    isDemoRecord: true,
  },
  {
    id: 'pub-5',
    title: 'Causal Invariance Regularization for Federated Multi-Site Biomedical Cohorts',
    authorIds: ['res-nadia', 'res-henrik'],
    researchAreaId: 'area-aiml',
    projectIds: ['proj-causal-batch'],
    venue: 'NexCure Working Papers in Statistical Learning (Preprint)',
    year: 2026,
    type: 'Preprint',
    doi: '10.0000/nexcure.demo.pre.2026.018',
    abstract:
      'We characterize identifiability guarantees for invariant gradient alignment across federated biomedical centers with non-overlapping confounding structures.',
    externalUrl: 'https://nexcure-lab.org/repository/demo-pre-2026-018',
    isDemoRecord: true,
  },
  {
    id: 'pub-6',
    title: 'Zero-Reference Spectral Stain Harmonization Across Whole-Slide Scanners',
    authorIds: ['res-sora', 'res-arjun'],
    researchAreaId: 'area-cv',
    projectIds: ['proj-scanner-harmonization'],
    venue: 'Workshop on Quantitative Digital Pathology (Sample Proceedings)',
    year: 2025,
    type: 'Conference Paper',
    doi: '10.0000/nexcure.demo.2025.021',
    abstract:
      'Test-time Beer-Lambert optical decomposition aligns chromatic distributions across five commercial whole-slide scanners without target calibration slides.',
    externalUrl: 'https://nexcure-lab.org/repository/demo-2025-021',
    isDemoRecord: true,
  },
  {
    id: 'pub-7',
    title: 'Human-Centered Uncertainty Display in Acute Clinical Triage Systems',
    authorIds: ['res-tomas', 'res-david', 'res-amara'],
    researchAreaId: 'area-systems',
    projectIds: ['proj-clinical-teaming'],
    venue: 'Handbook of Resilient Healthcare Informatics (Sample Chapter)',
    year: 2025,
    type: 'Book Chapter',
    abstract:
      'A synthesis of cognitive load experiments and interface specifications for presenting prediction intervals alongside evidence provenance in emergency triage.',
    externalUrl: 'https://nexcure-lab.org/repository/demo-2025-ch07',
    isDemoRecord: true,
  },
  {
    id: 'pub-8',
    title: 'Illumination-Invariant Red-Edge Ratios for Early Fungal Detection in Brassicas',
    authorIds: ['res-clara', 'res-nadia'],
    researchAreaId: 'area-agri',
    projectIds: ['proj-foliar-stress'],
    venue: 'Applied Precision Agronomy Letters (Sample Venue)',
    year: 2025,
    type: 'Journal Article',
    doi: '10.0000/nexcure.demo.2025.012',
    abstract:
      'Normalizing narrowband red-edge reflectance against ambient irradiance ratios enables robust pre-symptomatic disease detection on low-power greenhouse nodes.',
    externalUrl: 'https://nexcure-lab.org/repository/demo-2025-012',
    isDemoRecord: true,
  },
  {
    id: 'pub-9',
    title: 'Governance Checklist for Longitudinal Clinical Risk Auditing',
    authorIds: ['res-david', 'res-henrik', 'res-amara'],
    researchAreaId: 'area-systems',
    projectIds: ['proj-conformal-ehr'],
    venue: 'NexCure Institutional Policy Briefs',
    year: 2025,
    type: 'Other Research Output',
    abstract:
      'Operational checklist detailing subgroup coverage thresholds, drift escalation triggers, and documentation standards for hospital informatics review boards.',
    externalUrl: 'https://nexcure-lab.org/repository/demo-2025-brief',
    isDemoRecord: true,
  },
  {
    id: 'pub-10',
    title: 'Benchmarking Differential Privacy Budgets in Federated Survival Modeling',
    authorIds: ['res-nadia', 'res-amara'],
    researchAreaId: 'area-aiml',
    projectIds: ['proj-causal-batch'],
    venue: 'Conference on Trustworthy Scientific Computing (Demo Proceedings)',
    year: 2024,
    type: 'Conference Paper',
    doi: '10.0000/nexcure.demo.2024.006',
    abstract:
      'Empirical characterization of utility-privacy trade-offs for time-to-event clinical modeling across small-sample regional consortia.',
    externalUrl: 'https://nexcure-lab.org/repository/demo-2024-006',
    isDemoRecord: true,
  },
];

export const initialNewsItems: LabNewsItem[] = [
  {
    id: 'news-1',
    date: '2026-11-18',
    category: 'Research Announcement',
    title: 'Open Greenhouse Foliar Stress Dataset Released for Benchmark Testing',
    summary:
      'Division 04 has published 1,400 calibrated multispectral and root-zone telemetry series to support reproducible agricultural AI research.',
    relatedPath: '/projects/multispectral-early-foliar-stress-agronomy',
  },
  {
    id: 'news-2',
    date: '2026-11-05',
    category: 'Symposium',
    title: 'Winter Colloquium on Uncertainty in Biomedical & Clinical Modeling',
    summary:
      'NexCure hosts visiting fellows and partner clinical informaticians for a two-day seminar on conformal risk calibration.',
    relatedPath: '/research/ai-machine-learning',
  },
  {
    id: 'news-3',
    date: '2026-10-21',
    category: 'New Publication',
    title: 'Sample Record: Spatial Transcriptomics Niche Alignment Paper Accepted',
    summary:
      'Elena Kovacs and Dr. Kenji Watanabe present SE(2)-equivariant tissue graph integration findings.',
    relatedPath: '/publications',
  },
  {
    id: 'news-4',
    date: '2026-10-02',
    category: 'Lab Update',
    title: '2027 Interdisciplinary Visiting Fellowship Applications Open',
    summary:
      'Applications are invited across Computational Biology, Medical Informatics, and Precision Agronomy.',
    relatedPath: '/contact',
  },
];

export const initialReviewRequests: ReviewRequest[] = [
  {
    id: 'rev-1',
    projectId: 'proj-conformal-ehr',
    requesterId: 'res-amara',
    type: 'Ethics & Data Protocol',
    submittedDate: '2026-11-24',
    status: 'Pending',
    title: 'Shadow-mode clinical telemetry retention addendum',
  },
  {
    id: 'rev-2',
    projectId: 'proj-root-microbiome',
    requesterId: 'res-clara',
    type: 'Milestone Sign-off',
    submittedDate: '2026-11-22',
    status: 'Pending',
    title: 'Phase 1 field sensor calibration protocol approval',
  },
  {
    id: 'rev-3',
    projectId: 'proj-spatial-niche',
    requesterId: 'res-elena',
    type: 'Preprint Review',
    submittedDate: '2026-11-19',
    status: 'Pending',
    title: 'Internal methodological review for Cohort-B preprint',
  },
];

export const initialJoinRequests: ProjectJoinRequest[] = [
  {
    id: 'jr-1',
    projectId: 'proj-conformal-ehr',
    requesterId: 'res-samuel',
    requestedRole: 'Contributor',
    message:
      'Interested in supporting edge telemetry data normalization and hospital hardware deployment evaluation.',
    submittedDate: '2026-11-28',
    status: 'Pending',
  },
  {
    id: 'jr-2',
    projectId: 'proj-spatial-niche',
    requesterId: 'res-linnea',
    requestedRole: 'Advisor',
    message:
      'Offering biobank cohort harmonization review and Nordic validation dataset access.',
    submittedDate: '2026-11-25',
    status: 'Pending',
  },
];

export const initialNotifications: LabNotification[] = [
  {
    id: 'notif-1',
    title: 'Project join request pending',
    detail: 'Samuel Chen (Members) requested to join NXC-2025-01 Conformal EHR Calibration.',
    timestamp: '2 hours ago',
    read: false,
    link: '/portal/projects/proj-conformal-ehr',
  },
  {
    id: 'notif-2',
    title: 'Milestone updated in Domain 03',
    detail: 'Elena Kovacs marked Cohort-B Spatial Graph Construction complete.',
    timestamp: 'Yesterday',
    read: false,
    link: '/portal/projects/proj-spatial-niche',
  },
  {
    id: 'notif-3',
    title: 'Join request awaiting review',
    detail: 'Dr. Linnea Bergstrom requested to join NXC-2025-03 Spatial Niche Alignment.',
    timestamp: '3 days ago',
    read: true,
    link: '/portal/projects/proj-spatial-niche',
  },
];
