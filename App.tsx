
import React, { useState, useEffect, useCallback } from 'react';
import LandingPage from './components/LandingPage';
import ForumPage from './components/ForumPage';
import { getSubmissions } from './services/sheetService';
import type { Submissions } from './types';

type Page = 'landing' | 'forum';

const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<Page>('landing');
  const [submissions, setSubmissions] = useState<Submissions>({ count: 0, names: [] });
  const [isLoadingCount, setIsLoadingCount] = useState<boolean>(true);
  const [username, setUsername] = useState<string>('');

  const fetchSubmissions = useCallback(async () => {
    setIsLoadingCount(true);
    try {
      const subs = await getSubmissions();
      setSubmissions(subs);
    } catch (error) {
      console.error("Failed to fetch submissions:", error);
      // If it's the specific configuration error, alert the developer.
      if (error instanceof Error && error.message.includes("is not configured")) {
          alert(error.message);
      }
      setSubmissions({ count: 0, names: [] }); // Default to empty on error
    } finally {
      setIsLoadingCount(false);
    }
  }, []);

  useEffect(() => {
    fetchSubmissions();
  }, [fetchSubmissions]);

  const handleNavigateToForum = useCallback((name: string) => {
    setUsername(name);
    setCurrentPage('forum');
  }, []);

  const handleFormSubmit = useCallback(() => {
    fetchSubmissions();
    // Optional: navigate back to landing page after a delay
    setTimeout(() => {
      setCurrentPage('landing');
    }, 4000);
  }, [fetchSubmissions]);
  
  const handleDeclineSubmit = useCallback(() => {
    fetchSubmissions();
  }, [fetchSubmissions]);

  const handleBackToHome = useCallback(() => {
    setUsername('');
    setCurrentPage('landing');
  }, []);

  return (
    <div className="bg-amber-50 min-h-screen text-gray-800 flex flex-col items-center justify-center p-4">
      <main className="w-full max-w-2xl mx-auto">
        {currentPage === 'landing' ? (
          <LandingPage
            onNavigateToForum={handleNavigateToForum}
            submissions={submissions}
            isLoadingCount={isLoadingCount}
            onDeclineSubmit={handleDeclineSubmit}
          />
        ) : (
          <ForumPage onFormSubmit={handleFormSubmit} onBack={handleBackToHome} username={username} />
        )}
      </main>
      <footer className="w-full text-center p-4 mt-8">
        <p className="text-sm text-gray-500">Made with ❤️ for Our School Reunion</p>
      </footer>
    </div>
  );
};

export default App;
