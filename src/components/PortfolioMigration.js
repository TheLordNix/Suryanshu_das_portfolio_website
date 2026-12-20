
import React, { useState } from 'react';
import { migrateDefaultPortfolio } from '../data/portfolioService';

export default function PortfolioMigration() {
  const [running, setRunning] = useState(false);
  const [report, setReport] = useState(null);
  const [error, setError] = useState('');

  const runMigration = async () => {
    setRunning(true);
    setError('');
    setReport(null);

    try {
      const result = await migrateDefaultPortfolio();
      setReport(result);
    } catch (err) {
      console.error('Portfolio migration failed:', err);
      setError(err.message || 'Migration failed.');
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#ebc686] flex items-center justify-center p-6">
      <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-xl">
        <h1 className="text-2xl font-bold text-gray-800">
          Portfolio Cloud Migration
        </h1>

        <p className="text-gray-600 mt-3">
          This will copy your default portfolio profile, projects,
          experience, education and skills into AWS.
        </p>

        <p className="text-sm text-gray-500 mt-2">
          Existing records with matching IDs will be updated rather than
          duplicated.
        </p>

        <button
          onClick={runMigration}
          disabled={running}
          className="mt-6 w-full rounded-lg bg-[#1c1c1c] text-white py-3 font-semibold disabled:opacity-50"
        >
          {running ? 'Migrating...' : 'Migrate portfolio to AWS'}
        </button>

        {error && (
          <div className="mt-5 p-4 rounded-lg bg-red-50 text-red-700">
            <strong>Migration error</strong>
            <p className="mt-1">{error}</p>
          </div>
        )}

        {report && (
          <div className="mt-5 p-4 rounded-lg bg-green-50 text-green-800">
            <strong>Migration completed</strong>
            <ul className="mt-2 space-y-1">
              <li>Profile: {report.profile ? 'Saved' : 'Not saved'}</li>
              <li>Projects: {report.projects}</li>
              <li>Experience & certifications: {report.experiences}</li>
              <li>Education: {report.education}</li>
              <li>Skills: {report.skills}</li>
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
