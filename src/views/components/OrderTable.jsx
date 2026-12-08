import { useMemo, useState } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Button,
  Paper,
  TableContainer,
  TablePagination,
  TableSortLabel,
  TextField,
  Checkbox,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  OutlinedInput,
  ListItemText,
  Box,
  Typography,
  Toolbar,
} from '@mui/material';
import appStore from '../../redux/store/appStore';

const ALL_COLUMNS = [
  { id: 'trackNumber', label: 'Трек-номер', type: 'text' },
  { id: 'fromCity', label: 'Откуда', type: 'text' },
  { id: 'toCity', label: 'Куда', type: 'text' },
  { id: 'recipient', label: 'Получатель', type: 'text' },
  { id: 'weight', label: 'Вес (кг)', type: 'number' },
  { id: 'cost', label: 'Стоимость (₽)', type: 'number' },
  { id: 'status', label: 'Статус', type: 'text' },
  { id: 'createdAt', label: 'Дата', type: 'date' },
];

function compareValues(a, b, type) {
  if (a == null && b == null) return 0;
  if (a == null) return -1;
  if (b == null) return 1;

  if (type === 'number') {
    return Number(a) - Number(b);
  }
  if (type === 'date') {
    return new Date(a).getTime() - new Date(b).getTime();
  }
  return String(a).localeCompare(String(b), 'ru');
}

function formatCell(order, columnId) {
  if (columnId === 'weight') return `${order.weight} кг`;
  if (columnId === 'cost') return `${order.cost ?? 0} ₽`;
  return order[columnId];
}

function OrderTable({ orders, onEdit }) {
  const [orderBy, setOrderBy] = useState('createdAt');
  const [orderDir, setOrderDir] = useState('desc');
  const [filter, setFilter] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [visibleColumns, setVisibleColumns] = useState(
    ALL_COLUMNS.map((col) => col.id)
  );
  const [selected, setSelected] = useState([]);

  const activeColumns = useMemo(
    () => ALL_COLUMNS.filter((col) => visibleColumns.includes(col.id)),
    [visibleColumns]
  );

  const filteredSorted = useMemo(() => {
    const query = filter.trim().toLowerCase();
    let rows = orders;

    if (query) {
      rows = rows.filter((item) =>
        [
          item.trackNumber,
          item.fromCity,
          item.toCity,
          item.recipient,
          item.status,
          item.weight,
          item.cost,
          item.createdAt,
        ]
          .join(' ')
          .toLowerCase()
          .includes(query)
      );
    }

    const columnMeta = ALL_COLUMNS.find((col) => col.id === orderBy);
    const type = columnMeta?.type || 'text';

    return [...rows].sort((a, b) => {
      const result = compareValues(a[orderBy], b[orderBy], type);
      return orderDir === 'asc' ? result : -result;
    });
  }, [orders, filter, orderBy, orderDir]);

  const pageRows = filteredSorted.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  const totalWeight = filteredSorted.reduce(
    (sum, item) => sum + Number(item.weight || 0),
    0
  );
  const totalCost = filteredSorted.reduce(
    (sum, item) => sum + Number(item.cost || 0),
    0
  );

  const handleSort = (columnId) => {
    if (orderBy === columnId) {
      setOrderDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setOrderBy(columnId);
      setOrderDir('asc');
    }
  };

  const handleSelectAll = (event) => {
    if (event.target.checked) {
      setSelected(pageRows.map((row) => row.id));
      return;
    }
    setSelected([]);
  };

  const handleSelectOne = (id) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleDeleteSelected = () => {
    if (selected.length === 0) return;
    appStore.removeOrders(selected);
    setSelected([]);
  };

  const selectedOnPage = pageRows.filter((row) => selected.includes(row.id));

  return (
    <Paper sx={{ mb: 3 }}>
      <Toolbar sx={{ gap: 2, flexWrap: 'wrap', py: 1 }}>
        <TextField
          size="small"
          label="Фильтр"
          placeholder="Город, трек, статус..."
          value={filter}
          onChange={(e) => {
            setFilter(e.target.value);
            setPage(0);
          }}
          sx={{ minWidth: 220 }}
        />

        <FormControl size="small" sx={{ minWidth: 220 }}>
          <InputLabel id="columns-label">Колонки</InputLabel>
          <Select
            labelId="columns-label"
            multiple
            value={visibleColumns}
            onChange={(e) => setVisibleColumns(e.target.value)}
            input={<OutlinedInput label="Колонки" />}
            renderValue={(selectedIds) =>
              ALL_COLUMNS.filter((col) => selectedIds.includes(col.id))
                .map((col) => col.label)
                .join(', ')
            }
          >
            {ALL_COLUMNS.map((col) => (
              <MenuItem key={col.id} value={col.id}>
                <Checkbox checked={visibleColumns.includes(col.id)} />
                <ListItemText primary={col.label} />
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <Box sx={{ flexGrow: 1 }} />

        <Button
          color="error"
          variant="outlined"
          disabled={selected.length === 0}
          onClick={handleDeleteSelected}
        >
          Удалить выбранные ({selected.length})
        </Button>
      </Toolbar>

      <TableContainer>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell padding="checkbox">
                <Checkbox
                  indeterminate={
                    selectedOnPage.length > 0 &&
                    selectedOnPage.length < pageRows.length
                  }
                  checked={
                    pageRows.length > 0 &&
                    selectedOnPage.length === pageRows.length
                  }
                  onChange={handleSelectAll}
                />
              </TableCell>
              {activeColumns.map((col) => (
                <TableCell key={col.id} sortDirection={orderBy === col.id ? orderDir : false}>
                  <TableSortLabel
                    active={orderBy === col.id}
                    direction={orderBy === col.id ? orderDir : 'asc'}
                    onClick={() => handleSort(col.id)}
                  >
                    {col.label}
                  </TableSortLabel>
                </TableCell>
              ))}
              <TableCell width={180}>Действия</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {pageRows.map((order, index) => {
              const isSelected = selected.includes(order.id);
              return (
                <TableRow
                  key={order.id}
                  hover
                  selected={isSelected}
                  sx={{
                    bgcolor: index % 2 === 1 ? 'action.hover' : 'inherit',
                  }}
                >
                  <TableCell padding="checkbox">
                    <Checkbox
                      checked={isSelected}
                      onChange={() => handleSelectOne(order.id)}
                    />
                  </TableCell>
                  {activeColumns.map((col) => (
                    <TableCell key={col.id}>{formatCell(order, col.id)}</TableCell>
                  ))}
                  <TableCell>
                    <Button size="small" onClick={() => onEdit?.(order)} sx={{ mr: 1 }}>
                      Изменить
                    </Button>
                    <Button
                      size="small"
                      color="error"
                      onClick={() => appStore.removeOrder(order)}
                    >
                      Удалить
                    </Button>
                  </TableCell>
                </TableRow>
              );
            })}

            <TableRow sx={{ bgcolor: 'grey.100' }}>
              <TableCell />
              {activeColumns.map((col, idx) => {
                if (idx === 0) {
                  return (
                    <TableCell key={col.id}>
                      <Typography variant="subtitle2">Итого</Typography>
                    </TableCell>
                  );
                }
                if (col.id === 'weight') {
                  return (
                    <TableCell key={col.id}>
                      <strong>{totalWeight.toFixed(1)} кг</strong>
                    </TableCell>
                  );
                }
                if (col.id === 'cost') {
                  return (
                    <TableCell key={col.id}>
                      <strong>{totalCost.toLocaleString('ru-RU')} ₽</strong>
                    </TableCell>
                  );
                }
                return <TableCell key={col.id} />;
              })}
              <TableCell>
                <Typography variant="caption" color="text.secondary">
                  записей: {filteredSorted.length}
                </Typography>
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </TableContainer>

      <TablePagination
        component="div"
        count={filteredSorted.length}
        page={page}
        onPageChange={(_, newPage) => setPage(newPage)}
        rowsPerPage={rowsPerPage}
        onRowsPerPageChange={(e) => {
          setRowsPerPage(parseInt(e.target.value, 10));
          setPage(0);
        }}
        rowsPerPageOptions={[3, 5, 10, 25]}
        labelRowsPerPage="Строк на странице"
        labelDisplayedRows={({ from, to, count }) => `${from}–${to} из ${count}`}
      />
    </Paper>
  );
}

export default OrderTable;
