
import React from 'react';

export const RocketIcon = ({ className = "w-6 h-6" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M4.5 16.5C4.5 16.5 2 19 2 22L5.5 21L7.5 22.5L11.5 18.5M16.5 4.5C16.5 4.5 19 2 22 2L21 5.5L22.5 7.5L18.5 11.5M15 9L18 6M9 15L6 18M11.5 8L16 3.5M8 11.5L3.5 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M12 12C14.2091 12 16 10.2091 16 8C16 5.79086 14.2091 4 12 4C9.79086 4 8 5.79086 8 8C8 10.2091 9.79086 12 12 12Z" stroke="currentColor" strokeWidth="2"/>
  </svg>
);

export const ReactIcon = () => (
  <svg className="w-6 h-6 text-sky-400" viewBox="0 0 24 24" fill="currentColor">
    <circle cx="12" cy="12" r="2" />
    <path d="M12 7c3.31 0 6 2.24 6 5s-2.69 5-6 5-6-2.24-6-5 2.69-5 6-5m0-2c-4.42 0-8 3.13-8 7s3.58 7 8 7 8-3.13 8-7-3.58-7-8-7z" opacity=".3" />
    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8-8-3.59 8-8 8z" />
  </svg>
);

export const NextIcon = () => (
  <svg className="w-6 h-6 text-white" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.176 17.514l-6.524-8.381v8.381H9.204V6.486h1.448l6.524 8.381V6.486h1.448v11.028h-1.448z" />
  </svg>
);

export const HTML5Icon = () => (
  <svg className="w-6 h-6 text-orange-500" viewBox="0 0 24 24" fill="currentColor">
    <path d="M1.5 0h21l-1.91 21.563L12 24l-8.59-2.437L1.5 0zm17.03 18.062l1.37-15.437H4.1l1.37 15.437L12 20.156l6.53-2.094zM6.59 8.719l.25 2.812h7.31l-.28 3.125L12 15.188l-1.87-.531-.13-1.406H7.19l.25 3.125 4.56 1.25 4.56-1.25.56-6.187H6.59z" />
  </svg>
);
