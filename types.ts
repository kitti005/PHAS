
export interface ProgramCriteria {
  minGPAX: number;
  minScience: number;
  minMath: number;
  minEnglish: number;
}

export interface Program {
  id: string;
  name: string;
  colleges: string[];
  criteria: ProgramCriteria;
}

export interface Submission {
  id: string;
  timestamp: string;
  name: string;
  gpax: number;
  scienceGrade: number;
  mathGrade: number;
  englishGrade: number;
  tgatScore: number;
  calculatedScores: {
    gpax: number;
    science: number;
    math: number;
    english: number;
    tgat: number;
    total: number;
  };
  ranks: {
    rank1: { program: string; college: string; eligible: boolean };
    rank2: { program: string; college: string; eligible: boolean };
    rank3: { program: string; college: string; eligible: boolean };
  };
}

export type ViewType = 'form' | 'dashboard';
