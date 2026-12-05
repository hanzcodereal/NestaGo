import { createContext } from 'react';
export type PromiseResRej = {
  resolve: (value: string) => void;
  reject: (reason?: any) => void;
};
export const Comics1SessionFetcherContext = createContext({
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
export const comics1FetchSession = {
  getSessionPath: (_res: PromiseResRej['resolve'], _rej: PromiseResRej['reject']) => {},
  abortCleanup: () => {},
};
