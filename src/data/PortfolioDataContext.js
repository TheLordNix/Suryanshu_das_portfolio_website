
import React, { createContext, useContext } from 'react';
import { portfolioData } from './portfolioData';

const PortfolioDataContext = createContext(portfolioData);

export function PortfolioDataProvider({ value, children }) {
  return (
    <PortfolioDataContext.Provider value={value}>
      {children}
    </PortfolioDataContext.Provider>
  );
}

export function usePortfolioData() {
  return useContext(PortfolioDataContext);
}
