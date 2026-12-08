import { useEffect, useRef, useState } from 'react';
import { useFormik } from 'formik';
import {
  Box,
  Button,
  TextField,
  Typography,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemText,
  CircularProgress,
  Paper,
  Alert,
} from '@mui/material';
import appStore from '../../redux/store/appStore';
import { fetchValidationRules } from '../../services/validationApi';

const emptyValues = {
  fromCity: '',
  toCity: '',
  recipient: '',
  weight: '',
  cost: '',
  status: 'На складе',
  createdAt: '',
};

function buildValues(order) {
  if (!order) return emptyValues;
  return {
    fromCity: order.fromCity,
    toCity: order.toCity,
    recipient: order.recipient,
    weight: String(order.weight),
    cost: String(order.cost ?? ''),
    status: order.status,
    createdAt: order.createdAt || '',
  };
}

function OrderForm({ editingOrder, onCancelEdit }) {
  const [rules, setRules] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogErrors, setDialogErrors] = useState([]);
  const formRef = useRef(null);

  useEffect(() => {
    fetchValidationRules().then(setRules);
  }, []);

  // При нажатии «Изменить» поднимаем форму в видимую область
  useEffect(() => {
    if (editingOrder && formRef.current) {
      formRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [editingOrder]);

  const formik = useFormik({
    initialValues: buildValues(editingOrder),
    enableReinitialize: true,
    validate: (values) => {
      const errors = {};
      if (!rules) return errors;

      if (!values.fromCity) {
        errors.fromCity = 'Укажите город отправления';
      } else if (!rules.cities.includes(values.fromCity)) {
        errors.fromCity = `Город должен быть из списка: ${rules.cities.join(', ')}`;
      }

      if (!values.toCity) {
        errors.toCity = 'Укажите город назначения';
      } else if (!rules.cities.includes(values.toCity)) {
        errors.toCity = `Город должен быть из списка: ${rules.cities.join(', ')}`;
      } else if (values.fromCity && values.fromCity === values.toCity) {
        errors.toCity = 'Город назначения не должен совпадать с городом отправления';
      }

      if (!values.recipient) {
        errors.recipient = 'Укажите получателя';
      } else if (!rules.recipientPattern.test(values.recipient.trim())) {
        errors.recipient = 'ФИО: только буквы, минимум 3 символа';
      }

      const weight = Number(values.weight);
      if (values.weight === '' || Number.isNaN(weight)) {
        errors.weight = 'Укажите вес';
      } else if (weight < rules.minWeight || weight > rules.maxWeight) {
        errors.weight = `Вес должен быть от ${rules.minWeight} до ${rules.maxWeight} кг`;
      }

      const cost = Number(values.cost);
      if (values.cost === '' || Number.isNaN(cost)) {
        errors.cost = 'Укажите стоимость';
      } else if (cost < rules.minCost || cost > rules.maxCost) {
        errors.cost = `Стоимость должна быть от ${rules.minCost} до ${rules.maxCost} ₽`;
      }

      if (!rules.statuses.includes(values.status)) {
        errors.status = 'Недопустимый статус';
      }

      if (editingOrder) {
        if (!values.createdAt) {
          errors.createdAt = 'Укажите дату';
        } else if (!/^\d{4}-\d{2}-\d{2}$/.test(values.createdAt)) {
          errors.createdAt = 'Формат даты: ГГГГ-ММ-ДД';
        }
      }

      return errors;
    },
    onSubmit: (values, { resetForm }) => {
      if (editingOrder) {
        appStore.updateOrder({
          ...editingOrder,
          fromCity: values.fromCity,
          toCity: values.toCity,
          recipient: values.recipient.trim(),
          weight: Number(values.weight),
          cost: Number(values.cost),
          status: values.status,
          createdAt: values.createdAt,
        });
        onCancelEdit?.();
      } else {
        appStore.addOrder(
          values.fromCity,
          values.toCity,
          values.recipient.trim(),
          values.weight,
          values.status,
          values.cost
        );
        resetForm();
      }
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    formik.validateForm().then((errors) => {
      const messages = Object.values(errors);
      if (messages.length > 0) {
        formik.setTouched({
          fromCity: true,
          toCity: true,
          recipient: true,
          weight: true,
          cost: true,
          status: true,
          createdAt: true,
        });
        setDialogErrors(messages);
        setDialogOpen(true);
        return;
      }
      formik.handleSubmit();
    });
  };

  if (!rules) {
    return (
      <Box sx={{ mb: 3, display: 'flex', alignItems: 'center', gap: 1 }}>
        <CircularProgress size={20} />
        <Typography variant="body2">Загрузка правил валидации...</Typography>
      </Box>
    );
  }

  return (
    <>
      <Paper
        ref={formRef}
        component="form"
        onSubmit={handleSubmit}
        noValidate
        elevation={editingOrder ? 4 : 1}
        sx={{
          mb: 3,
          p: 2,
          border: editingOrder ? '2px solid' : '1px solid',
          borderColor: editingOrder ? 'primary.main' : 'divider',
          bgcolor: editingOrder ? 'primary.50' : 'background.paper',
        }}
      >
        <Typography variant="h6" gutterBottom>
          {editingOrder
            ? `Редактирование ${editingOrder.trackNumber}`
            : 'Новый заказ'}
        </Typography>

        {editingOrder && (
          <Alert severity="info" sx={{ mb: 2 }}>
            Измените поля и нажмите «Сохранить». Чтобы выйти без изменений — «Отмена».
          </Alert>
        )}

        <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 1 }}>
          Города и лимиты загружаются с сервиса. Вес: {rules.minWeight}–{rules.maxWeight} кг,
          стоимость: {rules.minCost}–{rules.maxCost} ₽. Города отправления и назначения не
          должны совпадать.
        </Typography>
        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          <TextField
            select
            name="fromCity"
            label="Откуда"
            value={formik.values.fromCity}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={formik.touched.fromCity && Boolean(formik.errors.fromCity)}
            helperText={formik.touched.fromCity && formik.errors.fromCity}
            required
            size="small"
            sx={{ minWidth: 160 }}
          >
            {rules.cities.map((city) => (
              <MenuItem key={city} value={city}>
                {city}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            select
            name="toCity"
            label="Куда"
            value={formik.values.toCity}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={formik.touched.toCity && Boolean(formik.errors.toCity)}
            helperText={formik.touched.toCity && formik.errors.toCity}
            required
            size="small"
            sx={{ minWidth: 160 }}
          >
            {rules.cities.map((city) => (
              <MenuItem key={city} value={city}>
                {city}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            name="recipient"
            label="Получатель"
            value={formik.values.recipient}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={formik.touched.recipient && Boolean(formik.errors.recipient)}
            helperText={formik.touched.recipient && formik.errors.recipient}
            required
            size="small"
            inputProps={{ minLength: 3, pattern: '[А-Яа-яЁёA-Za-z.\\-\\s]+' }}
          />

          <TextField
            name="weight"
            label="Вес (кг)"
            type="number"
            value={formik.values.weight}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={formik.touched.weight && Boolean(formik.errors.weight)}
            helperText={formik.touched.weight && formik.errors.weight}
            required
            size="small"
            sx={{ width: 120 }}
            inputProps={{
              step: 0.1,
              min: rules.minWeight,
              max: rules.maxWeight,
            }}
          />

          <TextField
            name="cost"
            label="Стоимость (₽)"
            type="number"
            value={formik.values.cost}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={formik.touched.cost && Boolean(formik.errors.cost)}
            helperText={formik.touched.cost && formik.errors.cost}
            required
            size="small"
            sx={{ width: 140 }}
            inputProps={{
              step: 50,
              min: rules.minCost,
              max: rules.maxCost,
            }}
          />

          <TextField
            select
            name="status"
            label="Статус"
            value={formik.values.status}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={formik.touched.status && Boolean(formik.errors.status)}
            helperText={formik.touched.status && formik.errors.status}
            size="small"
            sx={{ minWidth: 140 }}
          >
            {rules.statuses.map((s) => (
              <MenuItem key={s} value={s}>
                {s}
              </MenuItem>
            ))}
          </TextField>

          {editingOrder && (
            <TextField
              name="createdAt"
              label="Дата"
              type="date"
              value={formik.values.createdAt}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.createdAt && Boolean(formik.errors.createdAt)}
              helperText={formik.touched.createdAt && formik.errors.createdAt}
              required
              size="small"
              InputLabelProps={{ shrink: true }}
            />
          )}

          <Button type="submit" variant="contained">
            {editingOrder ? 'Сохранить' : 'Добавить'}
          </Button>
          {editingOrder && (
            <Button type="button" variant="outlined" onClick={onCancelEdit}>
              Отмена
            </Button>
          )}
        </Box>
      </Paper>

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)}>
        <DialogTitle>Ошибки заполнения формы</DialogTitle>
        <DialogContent>
          <List dense>
            {dialogErrors.map((msg) => (
              <ListItem key={msg}>
                <ListItemText primary={msg} />
              </ListItem>
            ))}
          </List>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)} autoFocus>
            Понятно
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}

export default OrderForm;
