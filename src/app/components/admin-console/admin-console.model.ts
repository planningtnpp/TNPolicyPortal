export const ADMIN_CONSOLE_TABS = ['Best Practices',
     'Policies', 'Data'] as const;

export type AdminConsoleTab = (typeof ADMIN_CONSOLE_TABS)[number];
