// Add this new component after the existing performance options

import { useState, useEffect } from 'react';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';

interface ResourceFilteringProps {
  config: {
    searchEnabled: boolean;
    searchQuery: string;
    filterByCategory: boolean;
    selectedCategories: string[];
  };
  onUpdateConfig: (field: string, value: any) => void;
}

export const ResourceFiltering: React.FC<ResourceFilteringProps> = ({
  config,
  onUpdateConfig,
}) => {
  return (
    <div className="space-y-2 pt-4 border-t mt-4">
      <h3 className="font-medium">Resource Filtering</h3>

      <div className="flex items-center space-x-2">
        <Checkbox
          id="searchEnabled"
          checked={config.searchEnabled}
          onCheckedChange={(checked) =>
            onUpdateConfig('searchEnabled', !!checked)
          }
        />
        <Label htmlFor="searchEnabled">Enable Search</Label>
      </div>

      {config.searchEnabled && (
        <div className="space-y-2 ml-6">
          <Label htmlFor="searchQuery">Search Query</Label>
          <Input
            id="searchQuery"
            placeholder="Search resources..."
            value={config.searchQuery}
            onChange={(e) => onUpdateConfig('searchQuery', e.target.value)}
          />
          <p className="text-xs text-gray-500">Filter resources by name</p>
        </div>
      )}

      <div className="flex items-center space-x-2 mt-2">
        <Checkbox
          id="filterByCategory"
          checked={config.filterByCategory}
          onCheckedChange={(checked) =>
            onUpdateConfig('filterByCategory', !!checked)
          }
        />
        <Label htmlFor="filterByCategory">Filter by Category</Label>
      </div>

      {config.filterByCategory && (
        <div className="space-y-2 ml-6">
          <div className="flex items-center space-x-2">
            <Checkbox
              id="staffCategory"
              checked={config.selectedCategories.includes('staff')}
              onCheckedChange={(checked) => {
                const newCategories = checked
                  ? [...config.selectedCategories, 'staff']
                  : config.selectedCategories.filter((c) => c !== 'staff');
                onUpdateConfig('selectedCategories', newCategories);
              }}
            />
            <Label htmlFor="staffCategory">Staff</Label>
          </div>

          <div className="flex items-center space-x-2">
            <Checkbox
              id="clientCategory"
              checked={config.selectedCategories.includes('client')}
              onCheckedChange={(checked) => {
                const newCategories = checked
                  ? [...config.selectedCategories, 'client']
                  : config.selectedCategories.filter((c) => c !== 'client');
                onUpdateConfig('selectedCategories', newCategories);
              }}
            />
            <Label htmlFor="clientCategory">Client</Label>
          </div>

          <div className="flex items-center space-x-2">
            <Checkbox
              id="teamCategory"
              checked={config.selectedCategories.includes('team')}
              onCheckedChange={(checked) => {
                const newCategories = checked
                  ? [...config.selectedCategories, 'team']
                  : config.selectedCategories.filter((c) => c !== 'team');
                onUpdateConfig('selectedCategories', newCategories);
              }}
            />
            <Label htmlFor="teamCategory">Team</Label>
          </div>
        </div>
      )}
    </div>
  );
};
