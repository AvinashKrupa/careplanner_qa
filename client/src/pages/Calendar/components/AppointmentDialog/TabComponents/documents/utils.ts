import { FieldsType } from './documentForms/types';

export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';

  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
};

export const isValidFileType = (fileName: string): boolean => {
  const validExtensions = [
    '.doc',
    '.docx',
    '.pdf',
    '.png',
    '.jpg',
    '.jpeg',
    '.xls',
    '.xlsx',
    '.pptx',
  ];

  const extension = fileName.toLowerCase().slice(fileName.lastIndexOf('.'));
  return validExtensions.includes(extension);
};

const normalize = (value: string): string =>
  value.toLowerCase().replace(/[^a-z]/g, ''); // remove numbers, spaces, symbols

export const resolveFieldType = (dbType: string): FieldsType | undefined => {
  const value = normalize(dbType);

  if (value.includes('multiselectdropdown') || dbType === 'MSDD_FLDCTRL') {
    return 'multiselectDropdown';
  }

  if (value.includes('singleselectdropdown') || dbType === 'DD_FLDCTRL') {
    return 'singleSelectDropdown';
  }

  if (value.includes('singlelinetext') || dbType === 'TB_FLDCTRL') {
    return 'singleLineText';
  }

  if (value.includes('multiplechoice') || dbType === 'RB_FLDCTRL') {
    return 'multipleChoice';
  }

  if (value.includes('checkbox') || dbType === 'CB_FLDCTRL') {
    return value.includes('checkboxes') ? 'checkboxes' : 'checkbox';
  }

  if (value.includes('paragraph') || dbType === 'TA_FLDCTRL') {
    return 'paragraph';
  }

  if (value.includes('datepicker') || value === 'date' || dbType === 'DTPK_FLDCTRL') {
    return 'date';
  }

  if (value.includes('toggle') || dbType === 'SW_FLDCTRL') {
    return 'toggle';
  }

  if (value.includes('signature') || dbType === 'SIGN_FLDCTRL') {
    return 'signature';
  }

  if (value.includes('description') || dbType === 'DSC_FLDCTRL') {
    return 'description';
  }

  return undefined;
};
