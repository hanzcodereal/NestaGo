import React, { createContext } from 'react';
export const CFBypassIsOpenContext = createContext({
  isOpen: false,
  url: '',
  setIsOpen: (_isOpen: boolean) => {},
  successCallback: React.createRef<undefined | (() => void)>(),
});
export const setWebViewOpen = {
  openWebViewCF: (_isOpen: boolean, _url: string, _successCallback?: () => void) => {},
};
