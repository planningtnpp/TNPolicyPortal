export const FILTER_OPTIONS = {
  // Flag to enable/disable hierarchical district filtering
  enableDistrictFilter: true,
  
  // When true, only show districts for Tamil Nadu; when false, disable districts dropdown
  tamilNaduDistrictsOnly: true,
  
  implementation: [
    { label: 'Domestic', value: 'Domestic', selected: false },
    { label: 'International', value: 'International', selected: false }
  ],
  
    states: [
    { name: 'Andaman and Nicobar Islands' },
    { name: 'Andhra Pradesh' },
    { name: 'Arunachal Pradesh' },
    { name: 'Assam' },
    { name: 'Bihar' },
    { name: 'Chandigarh' },
    { name: 'Chhattisgarh' },
    { name: 'Dadra and Nagar Haveli and Daman and Diu' },
    { name: 'Delhi' },
    { name: 'Goa' },
    { name: 'Gujarat' },
    { name: 'Haryana' },
    { name: 'Himachal Pradesh' },
    { name: 'Jammu and Kashmir' },
    { name: 'Jharkhand' },
    { name: 'Karnataka' },
    { name: 'Kerala' },
    { name: 'Ladakh' },
    { name: 'Lakshadweep' },
    { name: 'Madhya Pradesh' },
    { name: 'Maharashtra' },
    { name: 'Manipur' },
    { name: 'Meghalaya' },
    { name: 'Mizoram' },
    { name: 'Nagaland' },
    { name: 'Odisha' },
    { name: 'Puducherry' },
    { name: 'Punjab' },
    { name: 'Rajasthan' },
    { name: 'Sikkim' },
    { name: 'Tamil Nadu' },
    { name: 'Telangana' },
    { name: 'Tripura' },
    { name: 'Uttar Pradesh' },
    { name: 'Uttarakhand' },
    { name: 'West Bengal' }
    ],
  
  districts:[ {
  label: "All Districts",
  value: "All Districts",
  selected: false
},
{
  label: "Ariyalur",
  value: "Ariyalur",
  selected: false
},
{
  label: "Chengalpattu",
  value: "Chengalpattu",
  selected: false
},
{
  label: "Chennai",
  value: "Chennai",
  selected: false
},
{
  label: "Coimbatore",
  value: "Coimbatore",
  selected: false
},
{
  label: "Cuddalore",
  value: "Cuddalore",
  selected: false
},
{
  label: "Dharmapuri",
  value: "Dharmapuri",
  selected: false
},
{
  label: "Dindigul",
  value: "Dindigul",
  selected: false
},
{
  label: "Erode",
  value: "Erode",
  selected: false
},
{
  label: "Kallakurichi",
  value: "Kallakurichi",
  selected: false
},
{
  label: "Kanchipuram",
  value: "Kanchipuram",
  selected: false
},
{
  label: "Kanniyakumari",
  value: "Kanniyakumari",
  selected: false
},
{
  label: "Karur",
  value: "Karur",
  selected: false
},
{
  label: "Krishnagiri",
  value: "Krishnagiri",
  selected: false
},
{
  label: "Madurai",
  value: "Madurai",
  selected: false
},
{
  label: "Mayiladuthurai",
  value: "Mayiladuthurai",
  selected: false
},
{
  label: "Nagapattinam",
  value: "Nagapattinam",
  selected: false
},
{
  label: "Namakkal",
  value: "Namakkal",
  selected: false
},
{
  label: "Nilgiris",
  value: "Nilgiris",
  selected: false
},
{
  label: "Perambalur",
  value: "Perambalur",
  selected: false
},
{
  label: "Pudukkottai",
  value: "Pudukkottai",
  selected: false
},
{
  label: "Ramanathapuram",
  value: "Ramanathapuram",
  selected: false
},
{
  label: "Ranipet",
  value: "Ranipet",
  selected: false
},
{
  label: "Salem",
  value: "Salem",
  selected: false
},
{
  label: "Sivagangai",
  value: "Sivagangai",
  selected: false
},
{
  label: "Tenkasi",
  value: "Tenkasi",
  selected: false
},
{
  label: "Thanjavur",
  value: "Thanjavur",
  selected: false
},
{
  label: "Theni",
  value: "Theni",
  selected: false
},
{
  label: "Thoothukudi",
  value: "Thoothukudi",
  selected: false
},
{
  label: "Tiruchirappalli",
  value: "Tiruchirappalli",
  selected: false
},
{
  label: "Tirunelveli",
  value: "Tirunelveli",
  selected: false
},
{
  label: "Tirupathur",
  value: "Tirupathur",
  selected: false
},
{
  label: "Tiruppur",
  value: "Tiruppur",
  selected: false
},
{
  label: "Tiruvallur",
  value: "Tiruvallur",
  selected: false
},
{
  label: "Tiruvannamalai",
  value: "Tiruvannamalai",
  selected: false
},
{
  label: "Tiruvarur",
  value: "Tiruvarur",
  selected: false
},
{
  label: "Vellore",
  value: "Vellore",
  selected: false
},
{
  label: "Villupuram",
  value: "Villupuram",
  selected: false
},
{
  label: "Virudhunagar",
  value: "Virudhunagar",
  selected: false
}],
  
  sectors: [
    { label: 'Agriculture & Allied Sectors', value: 'Agriculture & Allied Sectors', selected: false },
    { label: 'Education and Youth Welfare', value: 'Education and Youth Welfare', selected: false },
    { label: 'Employment and Labour', value: 'Employment and Labour', selected: false },
    { label: 'Health and Nutrition', value: 'Health and Nutrition', selected: false },
    { label: 'Social Welfare', value: 'Social Welfare', selected: false },
    { label: 'Industries', value: 'Industries', selected: false },
    { label: 'Energy', value: 'Energy', selected: false },
    { label: 'Urban Development & Land Use', value: 'Urban Development & Land Use', selected: false },
    { label: 'Economics and Public finance', value: 'Economics and Public finance', selected: false },
    { label: 'Rural Development and District Planning', value: 'Rural Development and District Planning', selected: false },
    { label: 'Water', value: 'Water', selected: false },
    { label: 'Tourism and Culture', value: 'Tourism and Culture', selected: false },
    { label: 'Transport', value: 'Transport', selected: false },
    { label: 'IT & Electronics', value: 'IT & Electronics', selected: false }
  ],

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
