import React from 'react';
import { FilterDropdown } from './FilterDropdown';
import './ItemsPerPageSelector.css';

interface ItemsPerPageSelectorProps {
  itemsPerPage: number;
  onItemsPerPageChange: (itemsPerPage: number) => void;
  onPageChange?: (page: number) => void;
}

const SIZES = ['5', '10', '20', '50', '100'];

/** «إظهار … عنصر»: the app's dropdown (not the browser's) */
export const ItemsPerPageSelector: React.FC<ItemsPerPageSelectorProps> = ({
  itemsPerPage,
  onItemsPerPageChange,
  onPageChange
}) => {
  return (
    <div className="items-per-page-container">
      <span className="ipp-label">إظهار</span>
      <div className="ipp-dropdown">
        <FilterDropdown<string>
          value={String(itemsPerPage)}
          options={SIZES.map(v => ({ value: v, label: v }))}
          onChange={v => {
            onItemsPerPageChange(Number(v));
            if (onPageChange) onPageChange(1);
          }}
        />
      </div>
      <span className="ipp-label">عنصر</span>
    </div>
  );
};
