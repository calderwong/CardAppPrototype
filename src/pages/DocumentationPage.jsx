import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm'; 

import prdContent from '../ReferenceDocs/CardApp_ProductRequirementDoc.md?raw';
import designContent from '../ReferenceDocs/CardApp_DesignBrief.md?raw';
import researchContent from '../ReferenceDocs/CardApp_research.md?raw';
import journalContent from '../ReferenceDocs/Development_Journal.md?raw';
import backendContent from '../ReferenceDocs/Connecting_to_a_backend.md?raw';

const docsMetadata = [
  {
    id: 'prd',
    title: 'Product Requirement Doc',
    summary: 'This document outlines the core requirements, features, user personas, and non-functional specifications for the Credit and Debit Card Management App. It covers aspects like card management, security features, transaction history, budget tracking, and user authentication. It serves as the foundational guide for development.',
    content: prdContent,
  },
  {
    id: 'design',
    title: 'Design Brief',
    summary: 'Provides guidance on the visual identity, user experience (UX) principles, and overall aesthetic for the application. It includes details on color palettes, typography, key screen layouts, and desired brand feel (trustworthy, modern). This brief ensures a consistent and user-friendly design.',
    content: designContent,
  },
  {
    id: 'research',
    title: 'Competitive Research',
    summary: 'Contains analysis of existing card management applications and competitor features. It highlights common functionalities, user priorities (like security and convenience), and potential areas for differentiation. This research informs feature prioritization and design decisions.',
    content: researchContent,
  },
  {
    id: 'journal',
    title: 'Development Journal',
    summary: 'A chronological log detailing the development process. It records user requests verbatim and summarizes the actions taken by the AI assistant (Cascade) to implement those features or address issues. This document tracks progress and provides context for the project evolution.',
    content: journalContent,
  },
  {
    id: 'backend',
    title: 'Connecting to a Backend',
    summary: 'A comprehensive guide detailing all the points where the frontend application would need to connect to backend services. Includes API endpoint specifications, request/response examples, and implementation considerations for authentication, card management, transactions, analytics, rewards, payments, and security features.',
    content: backendContent,
  },
];

function DocumentationPage() {
  const [selectedDocId, setSelectedDocId] = useState(null);
  const [docContent, setDocContent] = useState('');

  const selectDocument = (docId) => {
    const selected = docsMetadata.find(d => d.id === docId);
    if (selected) {
      setSelectedDocId(selected.id);
      setDocContent(selected.content);
    } else {
      setSelectedDocId(null);
      setDocContent('');
    }
  };

  const handleSelectDoc = (doc) => {
    selectDocument(doc.id);
  };

  const handleGoBack = () => {
    setSelectedDocId(null);
    setDocContent('');
  };

  const selectedDoc = selectedDocId ? docsMetadata.find(d => d.id === selectedDocId) : null;

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl space-y-6">
      <h1 className="hapa-title">
        {selectedDoc ? selectedDoc.title.toUpperCase() : 'REFERENCE ARCHIVE'}
      </h1>

      {selectedDocId ? (
        <div className="space-y-4">
          <button
            onClick={handleGoBack}
            className="hapa-btn text-xs font-bold uppercase tracking-wider px-4 flex items-center justify-center"
            data-intent="ghost"
            style={{ minHeight: '34px' }}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" />
            </svg>
            Back to List
          </button>

          {docContent && (
            <div className="hapa-panel" data-variant="notch">
              <div className="p-6 text-white font-mono text-xs uppercase tracking-wider leading-relaxed prose prose-invert max-w-none">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{docContent}</ReactMarkdown>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {docsMetadata.map((doc) => (
            <div key={doc.id} className="hapa-panel flex flex-col justify-between" data-variant="notch">
              <header className="hapa-panel-head">
                <h4>{doc.title.toUpperCase()}</h4>
              </header>
              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <p className="text-[11px] text-[var(--hapa-muted)] font-mono uppercase tracking-wider leading-relaxed normal-case">
                  {doc.summary}
                </p>
                <button
                  onClick={() => handleSelectDoc(doc)}
                  className="hapa-btn self-start text-xs font-bold uppercase tracking-wider px-4 mt-auto"
                  data-intent="primary"
                  style={{ minHeight: '32px' }}
                >
                  ACCESS RECORD
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default DocumentationPage;
