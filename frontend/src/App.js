import { CssBaseline, ThemeProvider } from '@mui/material';
import { useEffect } from 'react';
import {
  Route,
  BrowserRouter as Router,
  Routes
} from 'react-router-dom';
import AuthLayout from './components/Auth/AuthLayout';
import EventCreate from './components/Events/EventCreate';
import EventDetail from './components/Events/EventDetail';
import EventList from './components/Events/EventList';
import EventManage from './components/Events/EventManage';
import Layout from './components/Layout';
import PrivateRoute from './components/Layout/PrivateRoute';
import { AuthProvider } from './context/AuthContext';
import HomePage from './pages/HomePage';
import NotFound from './pages/NotFound';
import Profile from './pages/Profile';
import Unauthorized from './pages/UnAuthorized';
import theme from './theme';
import { initFacebookSDK } from './utils/facebookSdk';

function App() {
  useEffect(() => {
    initFacebookSDK();
  }, []);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <AuthProvider>
          <Layout>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/login" element={<AuthLayout defaultTab={0} />} />
            <Route path="/register" element={<AuthLayout defaultTab={1} />} />
            <Route path='/user/profile' element={<Profile/>}/>

              <Route path="/events" element={<EventList />} />
              <Route path="/events/:id" element={<EventDetail />} />

              {/* Protected Routes */}
              <Route element={<PrivateRoute />}>
                <Route path="/events/create" element={<EventCreate />} />
                <Route path = "/manage-event" element={<EventManage/>}/>
              </Route>

              <Route path="/unauthorized" element={<Unauthorized />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Layout>
        </AuthProvider>
      </Router>
    </ThemeProvider>
  );
}

export default App;