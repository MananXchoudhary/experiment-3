import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Container, 
  Typography, 
  Box, 
  Card, 
  CardContent, 
  Grid, 
  Button, 
  CircularProgress,
  CssBaseline,
  ThemeProvider,
  createTheme,
  Alert
} from '@mui/material';

import { useRegisterSW } from 'virtual:pwa-register/react'

const theme = createTheme({
  palette: {
    primary: { main: '#4A00E0' },
    background: { default: '#f4f7fe' }
  },
  typography: {
    fontFamily: '"Inter", sans-serif',
  },
  shape: { borderRadius: 12 }
});

const App = () => {
  // Setup PWA update logic
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    offlineReady: [offlineReady, setOfflineReady],
  } = useRegisterSW({
    onRegistered(r) {
      console.log('SW Registered: ' + r)
    },
    onRegisterError(error) {
      console.log('SW registration error', error)
    }
  })

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isOffline, setIsOffline] = useState(!navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      // This will hit the network normally, but if offline, Workbox will intercept
      // and serve it from 'api-users-cache' if we previously fetched it.
      const response = await axios.get('https://jsonplaceholder.typicode.com/users');
      
      // Map placeholder data to modern Indian names and emails as requested
      const indianNames = ["Aarav Sharma", "Diya Patel", "Reyansh Singh", "Ananya Gupta", "Vihaan Kumar", "Ishita Reddy", "Kabir Joshi", "Myra Desai", "Advik Verma", "Kavya Iyer"];
      const companies = ["Reliance Digital", "Tata Tech", "Infosys", "Wipro", "HCL", "Tech Mahindra", "Zomato", "Flipkart", "Ola", "Paytm"];
      
      const localizedData = response.data.map((user, index) => {
        const fallbackIndex = index % indianNames.length;
        const name = indianNames[fallbackIndex];
        const email = `${name.split(' ')[0].toLowerCase()}.${name.split(' ')[1].toLowerCase()}@example.in`;
        return {
          ...user,
          name: name,
          email: email,
          company: { ...user.company, name: companies[fallbackIndex] },
          website: `${name.split(' ')[0].toLowerCase()}portfolio.in`
        };
      });

      setUsers(localizedData);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ minHeight: '100vh', pb: 8 }}>
        <Box sx={{ background: '#4A00E0', color: 'white', py: 4, mb: 4, textAlign: 'center', boxShadow: '0 4px 20px rgba(74,0,224,0.3)' }}>
          <Typography variant="h3" fontWeight={800} gutterBottom>PWA Explorer</Typography>
          <Typography variant="subtitle1">Experiment 3: Offline Caching & Workbox</Typography>
        </Box>

        <Container maxWidth="md">
          {offlineReady && (
            <Alert severity="success" sx={{ mb: 3 }} onClose={() => setOfflineReady(false)}>
              App is ready to work offline!
            </Alert>
          )}

          {isOffline && (
            <Alert severity="warning" sx={{ mb: 3 }}>
              You are currently offline. Data is being served from the local Service Worker cache!
            </Alert>
          )}

          <Box sx={{ display: 'flex', justifyContent: 'center', mb: 4 }}>
            <Button 
              variant="contained" 
              size="large" 
              onClick={fetchUsers}
              disabled={loading}
              sx={{ px: 4, py: 1.5, fontSize: '1.1rem' }}
            >
              {loading ? <CircularProgress size={26} color="inherit" /> : 'Fetch Users Data'}
            </Button>
          </Box>

          <Grid container spacing={3}>
            {users.map(user => (
              <Grid item xs={12} sm={6} key={user.id}>
                <Card sx={{ height: '100%', border: '1px solid rgba(0,0,0,0.05)', boxShadow: '0 10px 30px -10px rgba(0,0,0,0.1)' }}>
                  <CardContent>
                    <Typography variant="h6" fontWeight={700} gutterBottom color="primary">
                      {user.name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      <strong>Email:</strong> {user.email}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      <strong>Company:</strong> {user.company.name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      <strong>Website:</strong> {user.website}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
          
          {users.length === 0 && !loading && (
            <Box textAlign="center" sx={{ mt: 8, color: 'text.secondary', opacity: 0.7 }}>
              <Typography variant="h6">No data loaded.</Typography>
              <Typography>Click "Fetch Users Data" to pull from API and cache it.</Typography>
              <Typography>Then disconnect your internet and try again!</Typography>
            </Box>
          )}
        </Container>
      </Box>
    </ThemeProvider>
  );
};

export default App;
