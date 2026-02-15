export interface DropdownCard {
  title: string;
  icon: string;
  description?: string;
}

export interface NavItem {
  label: string;
  hasDropdown?: boolean;
  panelType?: 'cards' | 'list';
  panelItems?: DropdownCard[] | string[];
}

export const NAVBAR_ITEMS: NavItem[] = [
  { label: 'Home' },
  { label: 'About Us' },
  {
    label: 'Repository',
    hasDropdown: true,
    panelItems: [
      {
        title: 'Best Practices',
        icon: 'assets/bestPracticeNavIcon.png',
        description: 'A curated collection of success stories from Tamil Nadu and across India.'
      },
      {
        title: 'Policy',
        icon: 'assets/policesNavIcon.png',
        description: 'A comprehensive repository of state and national policies.'
      },
      {
        title: 'Data',
        icon: 'assets/dataNavIcon.jpg',
        description: 'A centralized hub for open-source national and state datasets'
      }
    ]
  },
  {
    label: 'Sectors',
    hasDropdown: true,
    panelItems: [
      {
        title: 'Agriculture Policy and Planning',
        icon: 'https://images.unsplash.com/photo-1574943320219-553eb213f72d?w=500&h=350&fit=crop&q=80',
        description: 'Policies, schemes, and initiatives for agricultural development and farming practices'
      },
      {
        title: 'Education & Employment',
        icon: 'https://images.unsplash.com/photo-1427504494785-cdfa6e60b537?w=500&h=350&fit=crop&q=80',
        description: 'Educational policies and employment generation programs and initiatives'
      },
      {
        title: 'Health and Social Welfare',
        icon: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=500&h=350&fit=crop&q=80',
        description: 'Healthcare and social welfare schemes for the well-being of citizens'
      },
      {
        title: 'Industries Power and Transport',
        icon: 'https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?w=500&h=350&fit=crop&q=80',
        description: 'Industrial development, power generation, and transportation infrastructure policies'
      },
      {
        title: 'Urban & Land Use',
        icon: 'https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?w=500&h=350&fit=crop&q=80',
        description: 'Urban development and land use planning initiatives and regulations'
      },
      {
        title: 'Economics and public finance',
        icon: 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=500&h=350&fit=crop&q=80',
        description: 'Economic policies, fiscal management, and financial planning strategies'
      },
      {
        title: 'Rural Development & District Planning',
        icon: 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=500&h=350&fit=crop&q=80',
        description: 'Rural development programs and district-level planning initiatives'
      },
      {
        title: 'IT & Deep Tech',
        icon: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=500&h=350&fit=crop&q=80',
        description: 'Information technology and emerging technology adoption and policies'
      }
    ]
  },
  {
    label: 'Resources',
    hasDropdown: true,
    panelItems: [
      {
        title: 'Districts',
        icon: 'https://images.unsplash.com/photo-1524661135-423995f22d0b?w=500&h=350&fit=crop&q=80',
        description: 'District-wise policies, statistics, and administrative resources'
      },
      {
        title: 'Departments',
        icon: 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=500&h=350&fit=crop&q=80',
        description: 'Government departments and their policy documents and initiatives'
      },
      {
        title: 'NITI for States',
        icon: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=500&h=350&fit=crop&q=80',
        description: 'NITI Aayog resources and recommendations for state-level planning'
      },
      {
        title: 'NDAP',
        icon: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=500&h=350&fit=crop&q=80',
        description: 'National Data and Analytics Platform for policy insights'
      }
    ]
  }
];
