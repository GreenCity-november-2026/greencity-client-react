import React from 'react';
import { useNavigate, useLocation, useParams } from 'react-router-dom';
import './MyEcoFriendsPage.scss';

const MyEcoFriendsPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { userId } = useParams();

  const basePath = `/profile/${userId}/friends`;

  const getActiveTab = () => {
    if (location.pathname.endsWith('/recommended')) {
      return 'find';
    }

    if (location.pathname.endsWith('/requests')) {
      return 'requests';
    }

    return 'all';
  };

  const activeTab = getActiveTab();

  const tabs = [
    { id: 'all', label: 'All friends', path: basePath },
    { id: 'find', label: 'Find friends', path: `${basePath}/recommended` },
    { id: 'requests', label: 'Requests', path: `${basePath}/requests` }
  ];

  return (
    <div className="my-eco-friends-page">
      <div className="container">
        <h1>My Eco Friends</h1>

        <div className="friends-tabs">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              className={`tab-button ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => navigate(tab.path)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="friends-content">
          {activeTab === 'all' && <h2>All friends</h2>}
          {activeTab === 'find' && <h2>Find friends</h2>}
          {activeTab === 'requests' && <h2>Requests</h2>}
        </div>
      </div>
    </div>
  );
};

export default MyEcoFriendsPage;
