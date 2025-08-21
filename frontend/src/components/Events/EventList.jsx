// components/Events/EventList.jsx
import { useEffect, useState } from 'react';
import eventService from '../../services/events';
import Pagination from '../Shared/Pagination';
import EventCard from './EventCard';

// CSS-in-JS styles for enhanced UI/UX
const styles = {
  container: {
    maxWidth: 1200,
    margin: '0 auto',
    padding: '32px 16px',
    background: '#f7f9fa',
    minHeight: '100vh',
    fontFamily: 'Inter, Arial, sans-serif',
  },
  filterBox: {
    background: '#fff',
    borderRadius: 16,
    boxShadow: '0 4px 24px rgba(0,0,0,0.10)',
    padding: 32,
    marginBottom: 32,
    display: 'flex',
    flexDirection: 'column',
    gap: 24,
  },
  filterTitle: {
    fontSize: 32,
    fontWeight: 700,
    color: '#1976d2',
    marginBottom: 8,
    letterSpacing: '-1px',
  },
  filterRow: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 20,
    alignItems: 'center',
  },
  filterField: {
    flex: '1 1 180px',
    minWidth: 160,
    display: 'flex',
    flexDirection: 'column',
    gap: 6,
  },
  label: {
    fontWeight: 500,
    color: '#1976d2',
    marginBottom: 2,
    fontSize: 15,
  },
  input: {
    padding: '10px 14px',
    borderRadius: 8,
    border: '1px solid #cfd8dc',
    fontSize: 16,
    outline: 'none',
    background: '#f5faff',
    transition: 'border 0.2s',
  },
  select: {
    padding: '10px 14px',
    borderRadius: 8,
    border: '1px solid #cfd8dc',
    fontSize: 16,
    outline: 'none',
    background: '#f5faff',
    transition: 'border 0.2s',
    appearance: 'none',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
    gap: 32,
    marginTop: 8,
  },
  loadingBox: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 200,
    fontSize: 22,
    color: '#1976d2',
    fontWeight: 500,
    letterSpacing: '1px',
  },
  error: {
    color: '#d32f2f',
    background: '#fff0f0',
    border: '1px solid #ffcdd2',
    borderRadius: 8,
    padding: 16,
    margin: '32px auto',
    maxWidth: 500,
    textAlign: 'center',
    fontWeight: 600,
    fontSize: 18,
  },
  paginationBox: {
    marginTop: 40,
    display: 'flex',
    justifyContent: 'center',
  },
  noEvents: {
    color: '#888',
    fontSize: 20,
    textAlign: 'center',
    margin: '48px 0',
    fontWeight: 500,
  },
  spinner: {
    width: 48,
    height: 48,
    border: '5px solid #e3eafc',
    borderTop: '5px solid #1976d2',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
    margin: '0 auto',
  },
  '@keyframes spin': {
    to: { transform: 'rotate(360deg)' }
  }
};

const categories = [
  'concert',
  'conference',
  'workshop',
  'sports',
  'other'
];

const sortOptions = [
  { value: 'date-asc', label: 'Date (Oldest)' },
  { value: 'date-desc', label: 'Date (Newest)' },
  { value: 'popular', label: 'Most Popular' }
];

function sortEvents(events, sort) {
  if (!Array.isArray(events)) return [];
  switch (sort) {
    case 'date-asc':
      return [...events].sort((a, b) => new Date(a.start_date) - new Date(b.start_date));
    case 'date-desc':
      return [...events].sort((a, b) => new Date(b.start_date) - new Date(a.start_date));
    case 'popular':
      return [...events].sort((a, b) => (b.attendees_count || 0) - (a.attendees_count || 0));
    default:
      return events;
  }
}

const EventList = () => {
  const [filters, setFilters] = useState({
    search: '',
    category: '',
    location: '',
    sort: 'date-desc',
    page: 1,
    limit: 9
  });

  const [allEvents, setAllEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Fetch all events once
  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    setError('');
    eventService.getEvents({})
      .then(data => {
        if (isMounted) {
          setAllEvents(data?.events || []);
          setLoading(false);
        }
      })
      .catch(err => {
        setError(err?.message || 'Failed to load events');
        setLoading(false);
      });
    return () => { isMounted = false; };
  }, []);

  // Filtering and sorting logic
  const getFilteredEvents = () => {
    let filtered = allEvents;

    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter(event =>
        event.title.toLowerCase().includes(searchLower) ||
        (event.description && event.description.toLowerCase().includes(searchLower))
      );
    }
    if (filters.category) {
      filtered = filtered.filter(event => event.category === filters.category);
    }
    if (filters.location) {
      const locLower = filters.location.toLowerCase();
      filtered = filtered.filter(event =>
        event.location && event.location.toLowerCase().includes(locLower)
      );
    }

    filtered = sortEvents(filtered, filters.sort);

    return filtered;
  };

  const filteredEvents = getFilteredEvents();

  // Pagination
  const totalEvents = filteredEvents.length;
  const totalPages = Math.ceil(totalEvents / filters.limit) || 1;
  const paginatedEvents = filteredEvents.slice(
    (filters.page - 1) * filters.limit,
    filters.page * filters.limit
  );

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value,
      page: 1 // Reset to first page when filters change
    }));
  };

  const handlePageChange = (newPage) => {
    setFilters(prev => ({
      ...prev,
      page: newPage
    }));
  };

  // Spinner animation keyframes (for inline style)
  const spinnerKeyframes = `
    @keyframes spin {
      to { transform: rotate(360deg); }
    }
  `;

  if (error) return (
    <div style={styles.error}>{error}</div>
  );

  return (
    <div style={styles.container}>
      <style>{spinnerKeyframes}</style>
      <div style={styles.filterBox}>
        <div style={styles.filterTitle}>Discover Events</div>
        <form
          style={styles.filterRow}
          onSubmit={e => e.preventDefault()}
          autoComplete="off"
        >
          <div style={styles.filterField}>
            <label style={styles.label} htmlFor="search">Search</label>
            <input
              style={styles.input}
              type="text"
              id="search"
              name="search"
              placeholder="Search by title or description"
              value={filters.search}
              onChange={handleFilterChange}
              autoComplete="off"
            />
          </div>
          <div style={styles.filterField}>
            <label style={styles.label} htmlFor="category">Category</label>
            <select
              style={styles.select}
              id="category"
              name="category"
              value={filters.category}
              onChange={handleFilterChange}
            >
              <option value="">All Categories</option>
              {categories.map(cat => (
                <option key={cat} value={cat}>
                  {cat.charAt(0).toUpperCase() + cat.slice(1)}
                </option>
              ))}
            </select>
          </div>
          <div style={styles.filterField}>
            <label style={styles.label} htmlFor="location">Location</label>
            <input
              style={styles.input}
              type="text"
              id="location"
              name="location"
              placeholder="Enter location"
              value={filters.location}
              onChange={handleFilterChange}
              autoComplete="off"
            />
          </div>
          <div style={styles.filterField}>
            <label style={styles.label} htmlFor="sort">Sort By</label>
            <select
              style={styles.select}
              id="sort"
              name="sort"
              value={filters.sort}
              onChange={handleFilterChange}
            >
              {sortOptions.map(opt => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </form>
      </div>

      {loading ? (
        <div style={styles.loadingBox}>
          <div style={styles.spinner}></div>
        </div>
      ) : (
        <>
          {paginatedEvents.length === 0 ? (
            <div style={styles.noEvents}>
              No events found. Try adjusting your filters!
            </div>
          ) : (
            <div style={styles.grid}>
              {paginatedEvents.map(event => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>
          )}

          {totalPages > 1 && (
            <div style={styles.paginationBox}>
              <Pagination
                currentPage={filters.page}
                totalPages={totalPages}
                onPageChange={handlePageChange}
              />
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default EventList;