import { useState, useEffect } from 'react';
import { Typography, Box, Button, Alert } from '@mui/material';
import type { AlertColor } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import apartmentsService from '../services/apartmentsService';
import ApartmentsTable from '../components/common/ApartmentsTable';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ApartmentFormModal from '../components/common/ApartmentFormModal';
import DeleteConfirmationDialog from '../components/common/DeleteConfirmationDialog';
import type { Apartment } from '../models/models';
interface NotificationState {
  open: boolean;
  message: string;
  severity: AlertColor;
}
const ApartmentsPage: React.FC = () => {
  const [apartments, setApartments] = useState<Apartment[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  const [notification, setNotification] = useState<NotificationState>({
    open: false,
    message: '',
    severity: 'success'
  });
  const [isFormOpen, setIsFormOpen] = useState<boolean>(false);
  const [editingApartment, setEditingApartment] = useState<Apartment | null>(null);
  const [isDeleteOpen, setIsDeleteOpen] = useState<boolean>(false);
  const [deletingApartment, setDeletingApartment] = useState<Apartment | null>(null);
  const [deleteLoading, setDeleteLoading] = useState<boolean>(false);
  const fetchApartments = async (): Promise<void> => {
    try {
      setLoading(true);
      console.log('=== ApartmentsPage - Carregando apartamentos ===');
      const apartamentos = await apartmentsService.getAll();
      console.log('Dados recebidos da API (apartamentos):', apartamentos);
      const convertedApartments: Apartment[] = apartamentos.map(apartamento => ({
        id: apartamento.id.toString(),
        number: apartamento.numero,
        floor: apartamento.andar,
        bedrooms: apartamento.quartos,
        bathrooms: 1, 
        area: apartamento.metragem,
        price: apartamento.preco,
        status: (apartamento.status === 'disponível' ? 'available' : 
                apartamento.status === 'reservado' ? 'reserved' :
                apartamento.status === 'vendido' ? 'sold' : 'maintenance') as 'available' | 'reserved' | 'sold' | 'maintenance',
        description: '', 
        block: '', 
      }));
      console.log('Apartamentos convertidos:', convertedApartments);
      setApartments(convertedApartments);
    } catch (err) {
      console.error('Erro ao carregar apartamentos:', err);
      setError('Falha ao carregar apartamentos.');
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    fetchApartments();
  }, []);
  const handleOpenForm = (apartment: Apartment | null = null): void => {
    setEditingApartment(apartment);
    setIsFormOpen(true);
  };
  const handleCloseForm = (): void => {
    setEditingApartment(null);
    setIsFormOpen(false);
  };
  const handleSaveApartment = async (apartmentData: Apartment): Promise<void> => {
    console.log('=== ApartmentsPage - handleSaveApartment ===');
    console.log('Dados recebidos do modal:', apartmentData);
    try {
      if (editingApartment && editingApartment.id) {
        const updateData = {
          numero: apartmentData.number,
          andar: apartmentData.floor,
          quartos: apartmentData.bedrooms,
          metragem: apartmentData.area,
          preco: apartmentData.price,
        };
        console.log('Dados para atualização:', updateData);
        await apartmentsService.update(parseInt(editingApartment.id), updateData);
        setNotification({
          open: true,
          message: 'Apartamento atualizado com sucesso!',
          severity: 'success'
        });
      } else {
        const createData = {
          numero: apartmentData.number,
          andar: apartmentData.floor,
          quartos: apartmentData.bedrooms,
          metragem: apartmentData.area,
          preco: apartmentData.price,
        };
        console.log('Dados para criação:', createData);
        await apartmentsService.create(createData);
        setNotification({
          open: true,
          message: 'Apartamento criado com sucesso!',
          severity: 'success'
        });
      }
      handleCloseForm();
      fetchApartments();
    } catch (err) {
      console.error('Erro ao salvar apartamento:', err);
      setNotification({
        open: true,
        message: 'Falha ao salvar apartamento.',
        severity: 'error'
      });
    }
  };
  const handleOpenDelete = (apartment: Apartment): void => {
    setDeletingApartment(apartment);
    setIsDeleteOpen(true);
  };
  const handleCloseDelete = (): void => {
    setDeletingApartment(null);
    setIsDeleteOpen(false);
  };
  const handleConfirmDelete = async (): Promise<void> => {
    if (!deletingApartment || !deletingApartment.id) return;
    setDeleteLoading(true);
    try {
      await apartmentsService.delete(parseInt(deletingApartment.id));
      setNotification({
        open: true,
        message: 'Apartamento deletado com sucesso!',
        severity: 'success'
      });
      handleCloseDelete();
      fetchApartments();
    } catch (err) {
      console.error('Erro ao deletar apartamento:', err);
      setNotification({
        open: true,
        message: 'Falha ao deletar apartamento.',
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
            Gerenciar Apartamentos
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => handleOpenForm()}
          >
            Novo Apartamento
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
        <ApartmentsTable
          apartments={apartments}
          onEdit={handleOpenForm}
          onDelete={handleOpenDelete}
        />
      </Box>
      <ApartmentFormModal
        open={isFormOpen}
        onClose={handleCloseForm}
        onSave={handleSaveApartment}
        apartment={editingApartment}
      />
      <DeleteConfirmationDialog
        open={isDeleteOpen}
        onClose={handleCloseDelete}
        onConfirm={handleConfirmDelete}
        loading={deleteLoading}
        title="Deletar Apartamento"
        message={`Você tem certeza que deseja deletar o apartamento "${deletingApartment?.number}"?`}
      />
    </Box>
  );
};
export default ApartmentsPage;
