import { useContext } from 'react';
import { LayoutContext } from '@/pages/Calendar/contextProvider/LayoutProvider';

export const useOrganization = (): { organizationId: string } => {
  const context = useContext(LayoutContext);
  if (context === undefined) {
    throw new Error('useOrganization must be used within a LayoutProvider');
  }
  return {
    organizationId: context.selectedOrganization,
  };
};
