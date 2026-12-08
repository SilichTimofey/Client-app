import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Container,
  Grid,
  Box,
  CircularProgress,
  Alert,
} from '@mui/material';
import OrderCard from '../components/OrderCard';
import OrderForm from '../components/OrderForm';
import OrderTable from '../components/OrderTable';
import appStore from '../../redux/store/appStore';
import { fetchOrders } from '../../services/ordersApi';

// Как Todos: локальный state + subscribe на store
function OrdersPage() {
  const navigate = useNavigate();
  const [user, setUser] = useState(appStore.getUser());
  const [orders, setOrders] = useState(appStore.getOrders());
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [editingOrder, setEditingOrder] = useState(null);

  useEffect(() => {
    const unsubscribe = appStore.subscribe((data) => {
      setOrders(data.orders);
      setUser(data.user);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setLoadError('');

    fetchOrders()
      .then((data) => {
        if (!cancelled) {
          appStore.setOrders(data);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setLoadError('Не удалось загрузить заказы с сервера');
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  if (!user) {
    return <Navigate to="/" replace />;
  }

  const handleLogout = () => {
    appStore.logout();
    navigate('/');
  };

  return (
    <>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            ТрансЛогистик — заказы
          </Typography>
          <Typography sx={{ mr: 2 }}>{user.name}</Typography>
          <Button color="inherit" onClick={handleLogout}>
            Выйти
          </Button>
        </Toolbar>
      </AppBar>

      <Container sx={{ mt: 3, mb: 4 }}>
        <OrderForm
          editingOrder={editingOrder}
          onCancelEdit={() => setEditingOrder(null)}
        />

        <Typography variant="h6" gutterBottom>
          Таблица заказов
        </Typography>

        {loading && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
            <CircularProgress size={22} />
            <Typography variant="body2">Загрузка заказов с сервера...</Typography>
          </Box>
        )}

        {loadError && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {loadError}
          </Alert>
        )}

        {!loading && !loadError && (
          <OrderTable orders={orders} onEdit={setEditingOrder} />
        )}

        <Typography variant="h6" gutterBottom>
          Карточки заказов
        </Typography>
        {!loading && !loadError && (
          <Box sx={{ flexGrow: 1 }}>
            <Grid container spacing={2}>
              {orders.map((order) => (
                <Grid key={order.id} size={{ xs: 12, sm: 6, md: 4 }}>
                  <OrderCard order={order} onEdit={setEditingOrder} />
                </Grid>
              ))}
            </Grid>
          </Box>
        )}
      </Container>
    </>
  );
}

export default OrdersPage;
