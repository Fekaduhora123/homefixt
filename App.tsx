
import React, { useState, useEffect } from 'react';
import { MaintenanceRequest, RequestStatus } from './types';
import Header from './components/Header';
import RequestList from './components/RequestList';
import RequestForm from './components/RequestForm';
import RequestDetailsModal from './components/RequestDetailsModal';
import ReportView from './components/ReportView';

type View = 'list' | 'form' | 'reports';

const App: React.FC = () => {
  const [requests, setRequests] = useState<MaintenanceRequest[]>([]);
  const [view, setView] = useState<View>('list');
  const [selectedRequest, setSelectedRequest] = useState<MaintenanceRequest | null>(null);

  useEffect(() => {
    const storedRequests = localStorage.getItem('maintenanceRequests');
    if (storedRequests) {
      const parsedRequests: MaintenanceRequest[] = JSON.parse(storedRequests);
      const oneYearAgo = new Date();
      oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
      
      const recentRequests = parsedRequests.filter(req => new Date(req.requestDate) >= oneYearAgo);
      setRequests(recentRequests);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('maintenanceRequests', JSON.stringify(requests));
  }, [requests]);

  const handleAddRequest = (request: Omit<MaintenanceRequest, 'id' | 'status' | 'requestDate'>) => {
    const newRequest: MaintenanceRequest = {
      ...request,
      id: `REQ-${Date.now()}`,
      status: RequestStatus.Pending,
      requestDate: new Date().toISOString(),
    };
    setRequests(prev => [newRequest, ...prev]);
    setView('list');
  };

  const handleCompleteRequest = (id: string, workDescription: string) => {
    setRequests(prev =>
      prev.map(req =>
        req.id === id
          ? { ...req, status: RequestStatus.Completed, workDescription, completionDate: new Date().toISOString() }
          : req
      )
    );
    setSelectedRequest(prev => prev ? { ...prev, status: RequestStatus.Completed, workDescription, completionDate: new Date().toISOString() } : null);
  };
  
  const handleSelectRequest = (request: MaintenanceRequest) => {
    setSelectedRequest(request);
  };
  
  const handleCloseModal = () => {
    setSelectedRequest(null);
  };

  const renderView = () => {
    switch (view) {
      case 'form':
        return <RequestForm onSubmit={handleAddRequest} />;
      case 'reports':
        return <ReportView requests={requests} />;
      case 'list':
      default:
        return <RequestList requests={requests} onSelectRequest={handleSelectRequest} />;
    }
  };

  return (
    <div className="min-h-screen font-sans text-gray-800">
      <Header currentView={view} setView={setView} />
      <main className="p-4 sm:p-6 md:p-8 max-w-7xl mx-auto">
        {renderView()}
      </main>
      {selectedRequest && (
        <RequestDetailsModal
          request={selectedRequest}
          onClose={handleCloseModal}
          onComplete={handleCompleteRequest}
        />
      )}
    </div>
  );
};

export default App;
