import { Card, CardContent, Typography, Button, CardActions, Chip } from '@mui/material';
import appStore from '../../redux/store/appStore';

function OrderCard({ order, onEdit }) {
  return (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Typography variant="h6">{order.trackNumber}</Typography>
        <Typography color="text.secondary" sx={{ mb: 1 }}>
          {order.fromCity} → {order.toCity}
        </Typography>
        <Typography variant="body2">Получатель: {order.recipient}</Typography>
        <Typography variant="body2">Вес: {order.weight} кг</Typography>
        <Typography variant="body2">Стоимость: {order.cost ?? 0} ₽</Typography>
        <Typography variant="body2">Дата: {order.createdAt}</Typography>
        <Chip label={order.status} size="small" sx={{ mt: 1 }} />
      </CardContent>
      <CardActions>
        <Button size="small" onClick={() => onEdit?.(order)}>
          Изменить
        </Button>
        <Button size="small" color="error" onClick={() => appStore.removeOrder(order)}>
          Удалить
        </Button>
      </CardActions>
    </Card>
  );
}

export default OrderCard;
