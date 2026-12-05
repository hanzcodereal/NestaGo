import { createContext } from 'react';
import { PromiseResRej } from './comics1sessionfetchercontext';
export const Comics1ChapterSessionFetcherContext = createContext<{
  isOpen: boolean;
  setIsOpen: (_isOpen: boolean) => void;
  promisesCollector: {
    current: PromiseResRej[];
  };
}>({
  isOpen: false,
  setIsOpen: (_isOpen: boolean) => {},
  promisesCollector: <
    {
      current: PromiseResRej[];
    }
  >{
    current: [],
  },
});
export const comics1FetchChapterSession = {
  getChapterSessionPath: (_res: PromiseResRej['resolve'], _rej: PromiseResRej['reject']) => {},
  abortCleanup: () => {},
};
