
import React, { useState } from 'react';
import { submitForm } from '../services/sheetService';
import type { FormData, Submissions } from '../types';


interface LandingPageProps {
  onNavigateToForum: (name: string) => void;
  submissions: Submissions;
  isLoadingCount: boolean;
  onDeclineSubmit: () => void;
}

const declineMessages = [
  "Alright, enjoy your sensible, quiet weekend. We'll be busy making questionable decisions and blaming it on nostalgia. We'll miss you!",
  "We understand. Someone has to be the responsible adult. Thanks for volunteering! We'll dedicate a toast to your maturity.",
  "No worries! We'll just have to tell all the embarrassing stories about you behind your back. Kidding... mostly. You'll be missed!",
  "Sad to see you pass! We'll make sure to take blurry photos and create inside jokes you won't understand. Hope you reconsider next time!",
  "Okay, party pooper. While you're enjoying your peace and quiet, we'll be reliving our glory days. Have fun being a grown-up, we guess!",
];


const LandingPage: React.FC<LandingPageProps> = ({ onNavigateToForum, submissions, isLoadingCount, onDeclineSubmit }) => {
  const [showNoMessage, setShowNoMessage] = useState(false);
  const [noMessage, setNoMessage] = useState('');
  const [isDeclining, setIsDeclining] = useState(false);
  const [name, setName] = useState('');

  const handleNoClick = async () => {
    if (isDeclining || !name) return;
    setIsDeclining(true);

    const declineData: FormData = {
      name,
      availability: 'Declined',
      place: 'Declined',
      suggestion: "User clicked 'NO, I'll pass'",
    };

    try {
      await submitForm(declineData);
      onDeclineSubmit();
      
      const randomIndex = Math.floor(Math.random() * declineMessages.length);
      setNoMessage(declineMessages[randomIndex]);
      setShowNoMessage(true);
    } catch (error) {
      console.error('Failed to submit decline:', error);
      alert('Oops! Could not record your response. Please try again.');
    } finally {
      setIsDeclining(false);
    }
  };
  
  const handleYesClick = () => {
    if (!name) {
        alert("Please enter your name first!");
        return;
    }
    onNavigateToForum(name);
  }

  const renderNames = () => {
    if (!submissions.names || submissions.names.length === 0) {
      return null;
    }
    const displayNames = submissions.names.slice(0, 5).join(', ');
    const hasMore = submissions.names.length > 5;
    return (
        <p className="text-sm text-gray-500 mt-2">
            Already responded: {displayNames}{hasMore && '... and more!'}
        </p>
    );
  }

  return (
    <div className="text-center bg-white shadow-2xl rounded-2xl p-8 md:p-12 transform transition-all duration-500 hover:scale-105">
      <h1 className="text-4xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-rose-500 mb-6 leading-tight">
        Remember When Our Backs Didn't Hurt?
      </h1>
      <p className="text-lg md:text-xl text-gray-600 mb-8">
        Let's trade our 9-to-5s for some good old 24/7 chaos. Reunion trip, anyone?
      </p>

      {!showNoMessage && (
        <div className="mb-8">
            <label htmlFor="name" className="sr-only">Your Name</label>
            <input
                type="text"
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your name first..."
                className="w-full max-w-sm mx-auto px-4 py-3 bg-gray-100 border-2 border-transparent rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-shadow"
                required
            />
        </div>
      )}


      {!showNoMessage ? (
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button
            onClick={handleYesClick}
            disabled={!name}
            className="w-full sm:w-auto bg-green-500 hover:bg-green-600 text-white font-bold py-3 px-8 rounded-full shadow-lg transform hover:-translate-y-1 transition-all duration-300 ease-in-out disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            YES, I’m in!
          </button>
          <button
            onClick={handleNoClick}
            disabled={!name || isDeclining}
            className="w-full sm:w-auto bg-red-500 hover:bg-red-600 text-white font-bold py-3 px-8 rounded-full shadow-lg transform hover:-translate-y-1 transition-all duration-300 ease-in-out disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center"
          >
            {isDeclining ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Saving...
              </>
            ) : (
              'NO, I’ll pass'
            )}
          </button>
        </div>
      ) : (
        <div className="bg-blue-100 text-blue-800 p-6 rounded-lg border border-blue-200 shadow-inner">
          <p className="font-semibold italic">{noMessage}</p>
        </div>
      )}

      <div className="mt-12 bg-amber-100 border-l-4 border-amber-500 text-amber-800 p-4 rounded-r-lg">
        <p className="text-lg font-bold">
          {isLoadingCount ? (
            <span className="animate-pulse">Loading...</span>
          ) : (
            <>
              <span className="text-3xl font-black text-amber-600">{submissions.count}</span> friends have already responded!
            </>
          )}
        </p>
         {!isLoadingCount && renderNames()}
      </div>
    </div>
  );
};

export default LandingPage;
