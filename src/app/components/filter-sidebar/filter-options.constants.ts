import { ADMIN_TN_DISTRICTS, ADMIN_STATES, ADMIN_SECTORS } from '../../models/admin.constants';
export const FILTER_OPTIONS = {
  // Flag to enable/disable hierarchical district filtering
  enableDistrictFilter: true,
  
  // When true, only show districts for Tamil Nadu; when false, disable districts dropdown
  tamilNaduDistrictsOnly: true,

  states: ADMIN_STATES,
  
  districts: ADMIN_TN_DISTRICTS.map(d => ({ ...d, selected: false })),
  
  sectors: ADMIN_SECTORS,

  subSectors: {
    'Agriculture & Allied Sectors': [
      { label: 'Agriculture', value: 'Agriculture', selected: false },
      { label: 'Horticulture', value: 'Horticulture', selected: false },
      { label: 'Animal husbandry', value: 'Animal husbandry', selected: false },
      { label: 'Fisheries', value: 'Fisheries', selected: false }
    ],
    'Education and Youth Welfare': [
      { label: 'School Education', value: 'School Education', selected: false },
      { label: 'Higher Education', value: 'Higher Education', selected: false },
      { label: 'Technical Education', value: 'Technical Education', selected: false },
      { label: 'Sports Development', value: 'Sports Development', selected: false }
    ],
    'Employment and Labour': [
      { label: 'Skilling', value: 'Skilling', selected: false },
      { label: 'Livelihoods', value: 'Livelihoods', selected: false },
      { label: 'Labour Welfare', value: 'Labour Welfare', selected: false }
    ],
    'Health and Nutrition': [
      { label: 'Public Health', value: 'Public Health', selected: false },
      { label: 'Indian Medicine and Homoeopathy', value: 'Indian Medicine and Homoeopathy', selected: false },
      { label: 'Food Safety and Drug Control', value: 'Food Safety and Drug Control', selected: false },
      { label: 'Integrated Child Development Services (ICDS)', value: 'Integrated Child Development Services (ICDS)', selected: false },
      { label: 'Medical Education and Research', value: 'Medical Education and Research', selected: false }
    ],
    'Social Welfare': [
      {
        label: 'Adi Dravidar, Tribal Welfare, Backward Classes',
        value: 'Adi Dravidar, Tribal Welfare, Backward Classes, Other Backward Classes and Minorities Welfare',
        selected: false
      },
      { label: 'Welfare of the Differently Abled Persons', value: 'Welfare of the Differently Abled Persons', selected: false },
      { label: 'Senior Citizens Welfare', value: 'Senior Citizens Welfare', selected: false },
      { label: 'Women and Child Development', value: 'Women and Child Development', selected: false }
    ],
    'Industries': [
      { label: 'IIPC', value: 'IIPC', selected: false },
      { label: 'MSME', value: 'MSME', selected: false }
    ],
    'Energy': [
      { label: 'Conventional Source', value: 'Conventional Source', selected: false },
      { label: 'Renewables Source', value: 'Renewables Source', selected: false }
    ],
    'Urban Development & Land Use': [
      { label: 'Environment', value: 'Environment', selected: false },
      { label: 'Climate Change', value: 'Climate Change', selected: false },
      { label: 'Forest', value: 'Forest', selected: false },
      { label: 'Disaster Management', value: 'Disaster Management', selected: false },
      { label: 'Municipal Administration', value: 'Municipal Administration', selected: false }
    ],
    'Economics and Public finance': [
      // No sub-sectors specified
    ],
    'Rural Development and District Planning': [
      { label: 'Rural Infrastructure', value: 'Rural Infrastructure', selected: false },
      { label: 'Rural Livelihoods', value: 'Rural Livelihoods', selected: false },
      { label: 'Poverty Alleviation', value: 'Poverty Alleviation', selected: false },
      { label: 'Panchayat Raj Institutions', value: 'Panchayat Raj Institutions', selected: false }
    ],
    'Water': [
      { label: 'Groundwater & Surface water Management', value: 'Groundwater & Surface water Management', selected: false },
      { label: 'Reservoirs and Minor Irrigation', value: 'Reservoirs and Minor Irrigation', selected: false }
    ],
    'Tourism and Culture': [
      { label: 'Tourism', value: 'Tourism', selected: false },
      { label: 'Art & Culture', value: 'Art & Culture', selected: false },
      { label: 'Archaeology & Museums', value: 'Archaeology & Museums', selected: false },
      { label: 'Tamil Development', value: 'Tamil Development', selected: false },
      { label: 'Hindu Religious & Charitable Endowment', value: 'Hindu Religious & Charitable Endowment', selected: false }
    ],
    'Transport': [
      { label: 'Urban Transport and Mobility', value: 'Urban Transport and Mobility', selected: false },
      { label: 'Highway and Minor Ports', value: 'Highway and Minor Ports', selected: false }
    ],
    'IT & Electronics': [
      { label: 'Startup Ecosystem & Innovation', value: 'Startup Ecosystem & Innovation', selected: false },
      { label: 'IT Infrastructure & Connectivity', value: 'IT Infrastructure & Connectivity', selected: false },
      { label: 'Digital Government & e-Governance', value: 'Digital Government & e-Governance', selected: false },
      { label: 'Cybersecurity & Data Protection', value: 'Cybersecurity & Data Protection', selected: false }
    ]
  },
  
  themes: [
    { label: 'Climate', value: 'Climate', selected: false },
    { label: 'Digital Tech', value: 'Digital Tech', selected: false },
    { label: 'Innovation', value: 'Innovation', selected: false },
    { label: 'M&E', value: 'M&E', selected: false },
    { label: 'SDG', value: 'SDG', selected: false },
    { label: 'Gender & Social inclusion', value: 'Gender & Social inclusion', selected: false }
  ],
  
  contentType: [
    { label: 'Case Study', value: 'Case Study', selected: false },
    { label: 'Best Practice', value: 'Best Practice', selected: false },
    { label: 'Policy Brief', value: 'Policy Brief', selected: false },
    { label: 'Research Paper', value: 'Research Paper', selected: false },
    { label: 'Guide', value: 'Guide', selected: false }
  ],
  
  caseStudy: [
    { label: 'Type A', value: 'Type A', selected: false },
    { label: 'Type B', value: 'Type B', selected: false },
    { label: 'Type C', value: 'Type C', selected: false }
  ]
};
