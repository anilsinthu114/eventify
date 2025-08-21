import { Alert, AlertTitle, Box, Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';

const Error = ({ message, severity = 'error', retryFn }) => {
  const navigate = useNavigate();

  return (
    <Box sx={{ width: '100%', p: 2 }}>
      <Alert 
        severity={severity}
        action={
          retryFn ? (
            <Button color="inherit" size="small" onClick={retryFn}>
              Retry
            </Button>
          ) : (
            <Button color="inherit" size="small" onClick={() => navigate(-1)}>
              Go Back
            </Button>
          )
        }
      >
        <AlertTitle>Error</AlertTitle>
        {message || 'Something went wrong. Please try again.'}
      </Alert>
    </Box>
  );
};

export default Error;