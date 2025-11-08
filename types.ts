
export interface FormData {
  name: string;
  availability: string;
  place: string;
  suggestion: string;
}

export interface Question {
  id: keyof Omit<FormData, 'name'>;
  label: string;
  placeholder: string;
  tamilTranslation: string;
}

export interface Submissions {
  count: number;
  names: string[];
}
