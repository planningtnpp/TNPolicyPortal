export interface DropdownCard {
  title: string;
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
  { label: 'About Us' },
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
      },
      {
        title: 'Dashboards',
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
        icon: 'https://images.unsplash.com/photo-1574943320219-553eb213f72d?w=500&h=350&fit=crop&q=80'
      },
      {
        title: 'Education & Employment',
        icon: 'https://images.unsplash.com/photo-1427504494785-cdfa6e60b537?w=500&h=350&fit=crop&q=80'
      },
      {
        title: 'Health and Social Welfare',
        icon: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=500&h=350&fit=crop&q=80'
      },
      {
        title: 'Industries Power and Transport',
        icon: 'https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?w=500&h=350&fit=crop&q=80'
      },
      {
        title: 'Urban & Land Use',
        icon: 'https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?w=500&h=350&fit=crop&q=80'
      },
      {
        title: 'Economics and public finance',
        icon: 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=500&h=350&fit=crop&q=80'
      },
      {
        title: 'Rural Development & District Planning',
        icon: 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=500&h=350&fit=crop&q=80'
      },
      {
        title: 'IT & Deep Tech',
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
        icon: 'https://images.unsplash.com/photo-1524661135-423995f22d0b?w=500&h=350&fit=crop&q=80'
      },
      {
        title: 'Departments',
        icon: 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=500&h=350&fit=crop&q=80'
      },
      {
        title: 'NITI for States',
        icon: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=500&h=350&fit=crop&q=80'
      },
      {
        title: 'NDAP',
        icon: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=500&h=350&fit=crop&q=80'
      }
    ]
  }
];
