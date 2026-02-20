import { ADMIN_SECTORS } from '../../models/admin.constants';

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

// Mapping of sector titles to their icons
export const SECTOR_ICON_MAP: { [key: string]: string } = {
  'Agriculture & Allied Sectors': 'assets/sectors/Agriculture.webp',
  'Education and Youth Welfare': 'assets/sectors/Education.webp',
  'Employment and Labour': 'assets/sectors/Employment.webp',
  'Health and Nutrition': 'assets/sectors/Health.webp',
  'Social Welfare': 'assets/sectors/Welfare.webp',
  'Industries': 'assets/sectors/Industries.webp',
  'Energy': 'assets/sectors/Energy.webp',
  'Urban Development & Land Use': 'assets/sectors/Urban.webp',
  'Economics and Public finance': 'assets/sectors/Economics.webp',
  'Rural Development and District Planning': 'assets/sectors/Rural.webp',
  'Water': 'assets/sectors/Water.webp',
  'Tourism and Culture': 'assets/sectors/Tourism.webp',
  'Transport': 'assets/sectors/Transport.webp',
  'IT & Electronics': 'assets/sectors/It.webp'
};

// Sector descriptions
export const SECTOR_DESCRIPTION_MAP: { [key: string]: string } = {
  'Agriculture & Allied Sectors': 'Policies, schemes, and initiatives for agricultural development and farming practices',
  'Education and Youth Welfare': 'Educational policies and youth welfare programs and initiatives',
  'Employment and Labour': 'Employment generation and labor welfare policies',
  'Health and Nutrition': 'Healthcare and nutrition policies and schemes for well-being',
  'Social Welfare': 'Social welfare schemes and support programs for citizens',
  'Industries': 'Industrial development and manufacturing policies',
  'Energy': 'Energy generation and distribution policies',
  'Urban Development & Land Use': 'Urban development and land use planning initiatives and regulations',
  'Economics and Public finance': 'Economic policies, fiscal management, and financial planning strategies',
  'Rural Development and District Planning': 'Rural development programs and district-level planning initiatives',
  'Water': 'Water resources management and irrigation policies',
  'Tourism and Culture': 'Tourism promotion and cultural preservation initiatives',
  'Transport': 'Transportation infrastructure and mobility policies',
  'IT & Electronics': 'Information technology and electronics sector development policies'
};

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
    panelItems: ADMIN_SECTORS.map(sector => ({
      title: sector.label,
      icon: SECTOR_ICON_MAP[sector.label] || 'assets/sectors/default.webp',
      description: SECTOR_DESCRIPTION_MAP[sector.label] || sector.value
    })) as DropdownCard[]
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
