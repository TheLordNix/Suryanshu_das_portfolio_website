import React from 'react';
import ReactDOM from 'react-dom/client';
import { Amplify } from 'aws-amplify';
import amplifyOutputs from './amplify_outputs.json';

import './index.css';
import App from './App';
import reportWebVitals from './reportWebVitals';

Amplify.configure(amplifyOutputs);

const root = ReactDOM.createRoot(document.getElementById('root'));

root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

reportWebVitals();
