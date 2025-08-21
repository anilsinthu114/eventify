import { Box, Link, Typography } from '@mui/material';

const Footer = () => {
  return (
    <Box 
      component="footer" 
      sx={{ 
        py: 3, 
        px: 2, 
        mt: 'auto', 
        backgroundColor: (theme) => 
          theme.palette.mode === 'light'
            ? theme.palette.grey[200]
            : theme.palette.grey[800],
      }}
    >
      <Typography variant="body1" align="center">
        © {new Date().getFullYear()} Event Management System
      </Typography>
      <Typography variant="body2" align="center" color="text.secondary">
        <Link color="inherit" href="/about">
          About
        </Link>{' '}
        |{' '}
        <Link color="inherit" href="/contact">
          Contact
        </Link>{' '}
        |{' '}
        <Link color="inherit" href="/privacy">
          Privacy Policy
        </Link>
      </Typography>
    </Box>
  );
};

export default Footer;