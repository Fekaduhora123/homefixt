
import React from 'react';
import { MaintenanceRequest, MaintenanceCategory } from '../types';
import { CATEGORIES } from '../constants';

interface ReportViewProps {
  requests: MaintenanceRequest[];
}

const getQuarter = (date: Date): { year: number; quarter: number } => {
  const month = date.getMonth();
  const year = date.getFullYear();
  if (month < 3) return { year, quarter: 1 };
  if (month < 6) return { year, quarter: 2 };
  if (month < 9) return { year, quarter: 3 };
  return { year, quarter: 4 };
};

const ReportView: React.FC<ReportViewProps> = ({ requests }) => {
  const now = new Date();
  const quarters = [];
  
  for (let i = 0; i < 4; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() - i * 3, 1);
    quarters.push(getQuarter(d));
  }
  quarters.reverse();

  const reports = quarters.map(({ year, quarter }) => {
    const quarterRequests = requests.filter(req => {
      const reqDate = new Date(req.requestDate);
      return getQuarter(reqDate).year === year && getQuarter(reqDate).quarter === quarter;
    });

    const categoryCounts = CATEGORIES.reduce((acc, category) => {
      acc[category] = quarterRequests.filter(req => req.category === category).length;
      return acc;
    }, {} as Record<MaintenanceCategory, number>);

    return {
      label: `Q${quarter} ${year}`,
      total: quarterRequests.length,
      completed: quarterRequests.filter(r => r.status === 'Completed').length,
      categoryCounts,
    };
  });
  
  const categoryColors: Record<MaintenanceCategory, string> = {
    [MaintenanceCategory.Plumbing]: 'bg-blue-500',
    [MaintenanceCategory.Electrical]: 'bg-yellow-500',
    [MaintenanceCategory.Carpentry]: 'bg-amber-700',
    [MaintenanceCategory.Masonry]: 'bg-gray-600',
    [MaintenanceCategory.Painting]: 'bg-purple-500',
  };


  return (
    <div className="max-w-4xl mx-auto">
      <h2 className="text-3xl font-bold text-gray-900 mb-6">Quarterly Maintenance Reports</h2>
      <p className="mb-8 text-brand-text">Summary of maintenance requests over the last year, grouped by quarter.</p>
      
      {reports.length === 0 || reports.every(r => r.total === 0) ? (
         <div className="text-center py-16 bg-white rounded-lg shadow-md">
            <h2 className="text-xl font-semibold text-gray-700">No data available for reports.</h2>
            <p className="text-brand-text mt-2">New requests will appear here once they are created.</p>
        </div>
      ) : (
        <div className="space-y-8">
            {reports.map(report => (
            <div key={report.label} className="bg-white p-6 rounded-lg shadow-lg">
                <h3 className="text-xl font-semibold text-gray-800">{report.label}</h3>
                <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                <div className="bg-blue-50 p-4 rounded-md">
                    <p className="text-2xl font-bold text-blue-600">{report.total}</p>
                    <p className="text-sm font-medium text-blue-800">Total Requests</p>
                </div>
                <div className="bg-green-50 p-4 rounded-md">
                    <p className="text-2xl font-bold text-green-600">{report.completed}</p>
                    <p className="text-sm font-medium text-green-800">Completed</p>
                </div>
                </div>
                
                <div className="mt-6">
                <h4 className="text-md font-semibold text-gray-700 mb-2">Breakdown by Category</h4>
                {report.total > 0 ? (
                    <div className="w-full bg-gray-200 rounded-full h-6 flex overflow-hidden">
                    {CATEGORIES.map(cat => {
                        const count = report.categoryCounts[cat];
                        if (count === 0) return null;
                        const percentage = (count / report.total) * 100;
                        return (
                        <div
                            key={cat}
                            className={`${categoryColors[cat]} h-full flex items-center justify-center text-white text-xs font-bold`}
                            style={{ width: `${percentage}%` }}
                            title={`${cat}: ${count}`}
                        >
                           {percentage > 10 ? count : ''}
                        </div>
                        );
                    })}
                    </div>
                ) : (
                    <p className="text-sm text-gray-500">No requests in this quarter.</p>
                )}
                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2">
                    {CATEGORIES.map(cat => (
                        <div key={cat} className="flex items-center text-sm">
                            <span className={`w-3 h-3 rounded-full mr-2 ${categoryColors[cat]}`}></span>
                            <span>{cat}</span>
                        </div>
                    ))}
                </div>
                </div>
            </div>
            ))}
        </div>
      )}
    </div>
  );
};

export default ReportView;
