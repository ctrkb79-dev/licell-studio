
import { addToStore, getAllFromStore, deleteFromStore, STORES } from './db.ts';

export interface SearchAnalysisItem {
  id: string;
  searchTerm: string;
  fileName: string;
  duration: string;
  speakerCount: number;
  matchCount: number;
  matchTimestamps: string[];
  matchSentences: string[];
  date: string;
  sentiment: 'positive' | 'negative' | 'neutral' | 'pending';
  remarkExplanation?: string;
}

export const saveSearchAnalysis = async (item: SearchAnalysisItem) => {
  await addToStore(STORES.SEARCH_ANALYSIS, item);
  return await getAllFromStore(STORES.SEARCH_ANALYSIS);
};

export const getSearchAnalysisHistory = async (): Promise<SearchAnalysisItem[]> => {
  return await getAllFromStore(STORES.SEARCH_ANALYSIS);
};

export const deleteSearchAnalysisAction = async (id: string) => {
  await deleteFromStore(STORES.SEARCH_ANALYSIS, id);
  return await getAllFromStore(STORES.SEARCH_ANALYSIS);
};
