import { useState, useEffect } from 'react';
import { Typography, Box, Button, Alert } from '@mui/material';
import type { AlertColor } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import salesService from '../services/salesService';
import SalesTable from '../components/common/SalesTable';
import LoadingSpinner from '../components/common/LoadingSpinner';
import SaleFormModal from '../components/common/SaleFormModal';
import DeleteConfirmationDialog from '../components/common/DeleteConfirmationDialog';
import type { Sale } from '../models/models';
interface NotificationState {
  open: boolean;
  message: string;
  severity: AlertColor;
}
const SalesPage: React.FC = () => {
  const [sales, setSales] = useState<Sale[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  const [notification, setNotification] = useState<NotificationState>({
    open: false,
    message: '',
    severity: 'success'
  });
  const [isFormOpen, setIsFormOpen] = useState<boolean>(false);
  const [editingSale, setEditingSale] = useState<Sale | null>(null);
  const [isDeleteOpen, setIsDeleteOpen] = useState<boolean>(false);
  const [deletingSale, setDeletingSale] = useState<Sale | null>(null);
  const [deleteLoading, setDeleteLoading] = useState<boolean>(false);
  const fetchSales = async (): Promise<void> => {
    try {
      setLoading(true);
      const vendas = await salesService.getAll();
      const convertedSales: Sale[] = vendas.map(venda => ({
        id: venda.id.toString(),
        clientId: venda.cliente_id.toString(),
        apartmentId: venda.apartamento_id.toString(),
        saleDate: venda.data_venda,
        totalPrice: venda.valor_venda,
        downPayment: 0, 
        financing: false, 
        paymentMethod: venda.forma_pagamento || 'N/A',
        status: 'completed' as 'pending' | 'completed' | 'cancelled', 
        notes: '',
      }));
      setSales(convertedSales);
    } catch (err) {
      console.error('Erro ao carregar vendas:', err);
      setError('Falha ao carregar vendas.');
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    fetchSales();
  }, []);
  const handleOpenForm = (sale: Sale | null = null): void => {
    setEditingSale(sale);
    setIsFormOpen(true);
  };
  const handleCloseForm = (): void => {
    setEditingSale(null);
    setIsFormOpen(false);
  };
  const handleSaveSale = async (saleData: { cliente_id: number; apartamento_id: number; valor_venda: number; forma_pagamento: string }): Promise<void> => {
    try {
      if (editingSale && editingSale.id) {
        setNotification({
          open: true,
          message: 'Atualização de vendas não está disponível no momento.',
          severity: 'warning'
        });
      } else {
        await salesService.create(saleData);
        setNotification({
          open: true,
          message: 'Venda criada com sucesso!',
          severity: 'success'
        });
      }
      handleCloseForm();
      fetchSales();
    } catch (err) {
      console.error('Erro ao salvar venda:', err);
      setNotification({
        open: true,
        message: 'Falha ao salvar venda.',
        severity: 'error'
      });
    }
  };
  const handleOpenDelete = (sale: Sale): void => {
    setDeletingSale(sale);
    setIsDeleteOpen(true);
  };
  const handleCloseDelete = (): void => {
    setDeletingSale(null);
    setIsDeleteOpen(false);
  };
  const handleConfirmDelete = async (): Promise<void> => {
    if (!deletingSale || !deletingSale.id) return;
    setDeleteLoading(true);
    try {
      await salesService.delete(parseInt(deletingSale.id));
      setNotification({
        open: true,
        message: 'Venda deletada com sucesso!',
        severity: 'success'
      });
      handleCloseDelete();
      fetchSales();
    } catch (err) {
      console.error('Erro ao deletar venda:', err);
      setNotification({
        open: true,
        message: 'Falha ao deletar venda.',
        severity: 'error'
      });
    } finally {
      setDeleteLoading(false);
    }
  };
  const handleCloseNotification = (): void => {
    setNotification({ ...notification, open: false });
  };
  if (loading) return <LoadingSpinner />;
  if (error) return <Typography color="error">{error}</Typography>;
  return (
    <Box sx={{ 
      width: '100%', 
      display: 'flex', 
      flexDirection: 'column', 
      alignItems: 'center' 
    }}>
      <Box sx={{ width: '100%', maxWidth: '1000px' }}>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            mb: 3
          }}
        >
          <Typography variant="h4" component="h1">
            Gerenciar Vendas
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => handleOpenForm()}
          >
            Nova Venda
          </Button>
        </Box>
        {notification.open && (
          <Alert
            severity={notification.severity}
            onClose={handleCloseNotification}
            sx={{ mb: 2 }}
          >
            {notification.message}
          </Alert>
        )}
        <SalesTable
          sales={sales}
          onEdit={handleOpenForm}
          onDelete={handleOpenDelete}
        />
      </Box>
      <SaleFormModal
        open={isFormOpen}
        onClose={handleCloseForm}
        onSave={handleSaveSale}
        sale={editingSale}
      />
      <DeleteConfirmationDialog
        open={isDeleteOpen}
        onClose={handleCloseDelete}
        onConfirm={handleConfirmDelete}
        loading={deleteLoading}
        title="Deletar Venda"
        message={`Você tem certeza que deseja deletar esta venda?`}
      />
    </Box>
  );
};
export default SalesPage;
