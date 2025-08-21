import { Box, Typography } from '@mui/material';
import { motion } from 'framer-motion';

const CalendarSVG = () => (
  <svg width="200" height="200" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path 
      d="M3 9H21M7 3V5M17 3V5M6 12H8M11 12H13M16 12H18M6 15H8M11 15H13M16 15H18M6 18H8M11 18H13M16 18H18M6.2 21H17.8C18.9201 21 19.4802 21 19.908 20.782C20.2843 20.5903 20.5903 20.2843 20.782 19.908C21 19.4802 21 18.9201 21 17.8V7.2C21 6.0799 21 5.51984 20.782 5.09202C20.5903 4.71569 20.2843 4.40973 19.908 4.21799C19.4802 4 18.9201 4 17.8 4H6.2C5.0799 4 4.51984 4 4.09202 4.21799C3.71569 4.40973 3.40973 4.71569 3.21799 5.09202C3 5.51984 3 6.07989 3 7.2V17.8C3 18.9201 3 19.4802 3.21799 19.908C3.40973 20.2843 3.71569 20.5903 4.09202 20.782C4.51984 21 5.07989 21 6.2 21Z" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round"
    />
  </svg>
);

const AuthSidePanel = () => {
  return (
    <Box
      component={motion.div}
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.2, duration: 0.5 }}
      sx={{
        display: { xs: 'none', md: 'flex' },
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        p: 4,
        minHeight: 600,
        background: 'linear-gradient(135deg, rgba(25, 118, 210, 0.8) 0%, rgba(66, 165, 245, 0.8) 100%)',
        color: '#fff',
        textShadow: '0 1px 2px rgba(0,0,0,0.4)',
        borderRadius: 2,
      }}
    >
      <Box sx={{ textAlign: 'center', maxWidth: 400 }}>
        <Typography variant="h4" fontWeight={700} gutterBottom>
          Event Management System
        </Typography>
        <Typography variant="body1" sx={{ mb: 4 }}>
          Join thousands of organizers and attendees creating amazing experiences
        </Typography>
        <Box sx={{ 
          display: 'flex',
          justifyContent: 'center',
          '& svg': {
            width: 120,
            height: 120,
            filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.2))'
          }
        }}>
          <CalendarSVG />
        </Box>
        <Typography variant="caption" sx={{ mt: 3, display: 'block', opacity: 0.9 }}>
          Secure & Reliable Event Management
        </Typography>
      </Box>
    </Box>
  );
};

export default AuthSidePanel;