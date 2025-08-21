import {
    Button,
    CircularProgress,
    Container,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Typography
} from '@mui/material';
import { useAuth } from '../../context/AuthContext';
import { useApi } from '../../hooks/useApi';
import eventService from '../../services/events';

const EventManage = () => {
  const { user } = useAuth();
  const { data: events, loading, error, request } = useApi(() => 
    eventService.getEvents({ organizer: user.userId })
  );

  if (loading) return <CircularProgress />;
  if (error) return <Typography color="error">{error}</Typography>;

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h3" gutterBottom>Manage Your Events</Typography>
      <Button 
        variant="contained" 
        href="/events/create"
        sx={{ mb: 3 }}
      >
        Create New Event
      </Button>
      
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Event</TableCell>
              <TableCell>Date</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {events?.map(event => (
              <TableRow key={event.id}>
                <TableCell>{event.title}</TableCell>
                <TableCell>
                  {new Date(event.start_date).toLocaleDateString()}
                </TableCell>
                <TableCell>
                  <Button href={`/events/${event.id}/edit`}>Edit</Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Container>
  );
};

export default EventManage;