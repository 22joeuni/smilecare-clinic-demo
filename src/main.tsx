import React from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import { App } from './App';
import './base.css';
import './style.css';

// GitHub Pages build: hash routing so every page (#/, #/account, #/admin)
// has its own shareable link on static hosting.
createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
        <HashRouter>
            <App />
        </HashRouter>
    </React.StrictMode>,
);
