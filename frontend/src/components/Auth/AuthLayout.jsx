import { Box, Grid, useMediaQuery, useTheme } from '@mui/material';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import AuthSidePanel from './AuthSidePanel';
import LoginForm from './Login';
import RegisterForm from './Register';

const AuthLayout = ({ defaultTab = 0 }) => {
  const [tab, setTab] = useState(defaultTab);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  useEffect(() => {
    setTab(defaultTab);
  }, [defaultTab]);

  return (
    <Box
      sx={{
        minHeight: isMobile ? '100vh' : '80vh', // Decreased height for non-mobile
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        p: isMobile ? 0 : 2,
        bgcolor: 'background.default',
      }}
    >
      <Grid
        container
        component={motion.div}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        sx={{
          maxWidth: 1000,
          width: '100%',
          height: isMobile ? '100vh' : '80vh', // Decreased height for non-mobile
          boxShadow: isMobile ? 0 : 3,
          borderRadius: isMobile ? 0 : 4,
          overflow: 'hidden',
        }}
      >
        <Grid
          item
          xs={12}
          md={6}
          sx={{
            p: isMobile ? 2 : 4,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            bgcolor: 'background.paper',
            minHeight: isMobile ? '100%' : '480px', // Decreased minHeight for non-mobile
            overflowY: 'auto',
          }}
        >
          {tab === 0 ? (
            <LoginForm switchToRegister={() => setTab(1)} isMobile={isMobile} />
          ) : (
            <RegisterForm switchToLogin={() => setTab(0)} isMobile={isMobile} />
          )}
        </Grid>
        
        {!isMobile && (
          <Grid item xs={12} md={6}>
            <AuthSidePanel />
          </Grid>
        )}
      </Grid>
    </Box>
  );
};

export default AuthLayout;