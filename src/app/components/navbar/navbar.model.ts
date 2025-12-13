export interface DropdownCard {
  title: string;
  desc?: string;
  icon: string;
}

export interface NavItem {
  label: string;
  hasDropdown?: boolean;
  panelType?: 'cards' | 'list';
  panelItems?: DropdownCard[] | string[];
}

export const NAVBAR_ITEMS: NavItem[] = [
  { label: 'Home' },
  {
    label: 'Repository',
    hasDropdown: true,
    panelItems: [
      {
        title: 'Best Practices',
        icon: 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=500&h=350&fit=crop&q=80'
      },
      {
        title: 'Policy',
        icon: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=500&h=350&fit=crop&q=80'
      },
      {
        title: 'Data',
        icon: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=500&h=350&fit=crop&q=80'
      }
    ]
  },
  {
    label: 'Sectors',
    hasDropdown: true,
    panelItems: [
      {
        title: 'Agriculture Policy and Planning',
        desc: 'Agricultural policies and planning initiatives.',
        icon: 'https://images.unsplash.com/photo-1574943320219-553eb213f72d?w=500&h=350&fit=crop&q=80'
      },
      {
        title: 'Education & Employment',
        desc: 'Education and employment development programs.',
        icon: 'https://images.unsplash.com/photo-1427504494785-cdfa6e60b537?w=500&h=350&fit=crop&q=80'
      },
      {
        title: 'Health and Social Welfare',
        desc: 'Health and social welfare initiatives.',
        icon: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=500&h=350&fit=crop&q=80'
      },
      {
        title: 'Industries Power and Transport',
        desc: 'Industrial development and transport infrastructure.',
        icon: 'https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?w=500&h=350&fit=crop&q=80'
      },
      {
        title: 'Urban & Land Use',
        desc: 'Urban development and land use policies.',
        icon: 'https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?w=500&h=350&fit=crop&q=80'
      },
      {
        title: 'Plan Coordination',
        desc: 'Planning and coordination strategies.',
        icon: 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=500&h=350&fit=crop&q=80'
      },
      {
        title: 'Rural Development & District Planning',
        desc: 'Rural development and district planning initiatives.',
        icon: 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=500&h=350&fit=crop&q=80'
      },
      {
        title: 'IT & Deep Tech',
        desc: 'Information technology and deep tech innovations.',
        icon: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=500&h=350&fit=crop&q=80'
      }
    ]
  },
  {
    label: 'Resources',
    hasDropdown: true,
    panelItems: [
      {
        title: 'Districts',
        desc: 'District-level resources and information.',
        icon: 'https://images.unsplash.com/photo-1524661135-423995f22d0b?w=500&h=350&fit=crop&q=80'
      },
      {
        title: 'Departments',
        desc: 'Government departments and their resources.',
        icon: 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=500&h=350&fit=crop&q=80'
      },
      {
        title: 'NITI for States',
        desc: 'NITI Aayog resources and policies for states.',
        icon: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=500&h=350&fit=crop&q=80'
      },
      {
        title: 'NDAP',
        desc: 'National Development Action Plan resources.',
        icon: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=500&h=350&fit=crop&q=80'
      }
    ]
  }
];
