import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import API from '../api/axios';

const getVisitorId = () => {
  let id = localStorage.getItem('rp_visitor_id');
  if (!id) {
    id = (typeof crypto !== 'undefined' && crypto.randomUUID)
      ? crypto.randomUUID()
      : `v-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    localStorage.setItem('rp_visitor_id', id);
  }
  return id;
};

const VisitorTracker = () => {
  const location = useLocation();
  const { userInfo } = useSelector((state) => state.auth);

  useEffect(() => {
    const visitorId = getVisitorId();
    const isNewSession = !sessionStorage.getItem('rp_session_tracked');
    if (isNewSession) {
      sessionStorage.setItem('rp_session_tracked', '1');
    }

    API.post('/visitors/track', {
      visitorId,
      page: location.pathname + location.search,
      referrer: document.referrer || '',
      isNewSession,
    }).catch(() => {
      // Never interrupt browsing if tracking fails
    });
  }, [location.pathname, location.search, userInfo?._id]);

  return null;
};

export default VisitorTracker;
