import React from 'react';import ReactDOM from 'react-dom/client';import App from './App';import './index.css';import './pages/workflowDetails.css';import './presentation.css';import './premium-v2.css';
import './desktop-premium.css';
import './csp-porcelain.css';
import './csp-v62.css';
import './csp-pill-sidebar.css';
import {readCspDarkTheme} from './cspTheme';

document.documentElement.classList.toggle('dark-theme',readCspDarkTheme());

ReactDOM.createRoot(document.getElementById('root')).render(<React.StrictMode><App/></React.StrictMode>);
