
import React, { useState, useCallback } from 'react';
import { submitForm } from '../services/sheetService';
import { generateSpeech } from '../services/geminiService';
import { playAudio } from '../utils/audio';
import { SpeakerIcon } from './icons/SpeakerIcon';
import type { FormData, Question } from '../types';

interface ForumPageProps {
  onFormSubmit: () => void;
  onBack: () => void;
  username: string;
}

const questions: Question[] = [
  {
    id: 'availability',
    label: 'When are you available for the trip?',
    placeholder: 'e.g., Any weekend in July, August 1-15',
    tamilTranslation: 'நீங்கள் எப்போது பயணத்திற்கு வர முடியும்?',
  },
  {
    id: 'place',
    label: 'Which place would you prefer to visit with our friends?',
    placeholder: 'e.g., Goa, Manali, A local resort',
    tamilTranslation: 'நண்பர்களுடன் எந்த இடத்திற்கு செல்ல விரும்புகிறீர்கள்?',
  },
  {
    id: 'suggestion',
    label: 'Is there any suggestion or issue from your side?',
    placeholder: 'e.g., Budget concerns, activity ideas',
    tamilTranslation: 'உங்கள் தரப்பில் இருந்து ஏதேனும் ஆலோசனை அல்லது சிக்கல் உள்ளதா?',
  },
];

const ForumPage: React.FC<ForumPageProps> = ({ onFormSubmit, onBack, username }) => {
  const [formData, setFormData] = useState<Omit<FormData, 'name'>>({ availability: '', place: '', suggestion: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [audioPlaying, setAudioPlaying] = useState<string | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleAudioClick = useCallback(async (question: Question) => {
    if (audioPlaying) return;
    setAudioPlaying(question.id);
    try {
      const audioBase64 = await generateSpeech(question.tamilTranslation);
      await playAudio(audioBase64);
    } catch (error) {
      console.error('Failed to play audio:', error);
      alert('Sorry, could not play the audio right now.');
    } finally {
      setAudioPlaying(null);
    }
  }, [audioPlaying]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.availability || !formData.place) {
      alert('Please fill out the availability and preferred place fields!');
      return;
    }
    setIsSubmitting(true);
    try {
      const fullFormData: FormData = { ...formData, name: username };
      await submitForm(fullFormData);
      setShowSuccess(true);
      onFormSubmit();
    } catch (error) {
      console.error('Submission failed:', error);
      alert('Oops! Something went wrong. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (showSuccess) {
    return (
      <div className="text-center bg-white shadow-2xl rounded-2xl p-8 md:p-12">
        <h2 className="text-3xl font-bold text-green-600 mb-4">Thank you, {username}!</h2>
        <p className="text-lg text-gray-700">
          Thanks for sharing your thoughts! Let’s make this trip awesome together!
        </p>
         <button
            onClick={onBack}
            className="mt-6 text-sm text-blue-600 hover:underline"
          >
            &larr; Back to Home
          </button>
      </div>
    );
  }

  return (
    <div className="bg-white shadow-2xl rounded-2xl p-8 md:p-12 w-full">
      <h1 className="text-3xl md:text-4xl font-black text-center text-transparent bg-clip-text bg-gradient-to-r from-blue-500 to-purple-600 mb-2">
        Reunion Trip – Let’s Plan This Together!
      </h1>
      <p className="text-center text-gray-600 mb-8">Sharing your ideas as: <span className="font-bold">{username}</span></p>
      <form onSubmit={handleSubmit} className="space-y-6">
        {questions.map((q) => (
          <div key={q.id}>
            <label htmlFor={q.id} className="flex items-center text-lg font-bold text-gray-700 mb-2">
              <span>{q.label}</span>
              <button
                type="button"
                onClick={() => handleAudioClick(q)}
                disabled={!!audioPlaying}
                className="ml-3 text-blue-500 hover:text-blue-700 disabled:text-gray-400 disabled:cursor-not-allowed transition-colors"
                aria-label={`Play question in Tamil: ${q.label}`}
              >
                <SpeakerIcon isPlaying={audioPlaying === q.id} />
              </button>
            </label>
            <input
              type="text"
              id={q.id}
              name={q.id}
              value={formData[q.id]}
              onChange={handleChange}
              placeholder={q.placeholder}
              className="w-full px-4 py-3 bg-gray-100 border-2 border-transparent rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-shadow"
              required={q.id !== 'suggestion'}
            />
          </div>
        ))}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-6 rounded-lg shadow-lg transform hover:-translate-y-1 transition-all duration-300 ease-in-out disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center"
        >
          {isSubmitting ? (
            <>
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Submitting...
            </>
          ) : (
            'Submit My Ideas!'
          )}
        </button>
         <button
            type="button"
            onClick={onBack}
            className="w-full text-center mt-4 text-sm text-gray-500 hover:text-gray-700"
          >
           Back to Home
          </button>
      </form>
    </div>
  );
};

export default ForumPage;
