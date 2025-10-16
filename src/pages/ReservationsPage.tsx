import { useState, useEffect } from 'react';
import { Typography, Box, Button, Alert } from '@mui/material';
import type { AlertColor } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import reservationsService from '../services/reservationsService';
import ReservationsTable from '../components/common/ReservationsTable';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ReservationFormModal from '../components/common/ReservationFormModal';
import DeleteConfirmationDialog from '../components/common/DeleteConfirmationDialog';
import type { Reservation } from '../models/models';
interface NotificationState {
  open: boolean;
  message: string;
  severity: AlertColor;
}
const ReservationsPage: React.FC = () => {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  const [notification, setNotification] = useState<NotificationState>({
    open: false,
    message: '',
    severity: 'success'
  });
  const [isFormOpen, setIsFormOpen] = useState<boolean>(false);
  const [editingReservation, setEditingReservation] = useState<Reservation | null>(null);
  const [isDeleteOpen, setIsDeleteOpen] = useState<boolean>(false);
  const [deletingReservation, setDeletingReservation] = useState<Reservation | null>(null);
  const [deleteLoading, setDeleteLoading] = useState<boolean>(false);
  const fetchReservations = async (): Promise<void> => {
    try {
      setLoading(true);
      const reservas = await reservationsService.getAll();
      const convertedReservations: Reservation[] = reservas.map(reserva => ({
        id: reserva.id.toString(),
        clientId: reserva.cliente_id.toString(),
        apartmentId: reserva.apartamento_id.toString(),
        reservationDate: reserva.data_reserva,
        expirationDate: '', 
        amount: 0, 
        status: (reserva.status === 'ativa' ? 'active' : 
                reserva.status === 'expirada' ? 'expired' :
                reserva.status === 'cancelada' ? 'cancelled' : 'converted') as 'active' | 'expired' | 'cancelled' | 'converted',
        notes: '',
      }));
      setReservations(convertedReservations);
    } catch (err) {
      console.error('Erro ao carregar reservas:', err);
      setError('Falha ao carregar reservas.');
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    fetchReservations();
  }, []);
  const handleOpenForm = (reservation: Reservation | null = null): void => {
    setEditingReservation(reservation);
    setIsFormOpen(true);
  };
  const handleCloseForm = (): void => {
    setEditingReservation(null);
    setIsFormOpen(false);
  };
  const handleSaveReservation = async (reservationData: Reservation): Promise<void> => {
    try {
      if (editingReservation && editingReservation.id) {
        setNotification({
          open: true,
          message: 'Atualização de reservas não está disponível no momento.',
          severity: 'warning'
        });
      } else {
        const createData = {
          cliente_id: parseInt(reservationData.clientId),
          apartamento_id: parseInt(reservationData.apartmentId),
        };
        await reservationsService.create(createData);
        setNotification({
          open: true,
          message: 'Reserva criada com sucesso!',
          severity: 'success'
        });
      }
      handleCloseForm();
      fetchReservations();
    } catch (err) {
      console.error('Erro ao salvar reserva:', err);
      setNotification({
        open: true,
        message: 'Falha ao salvar reserva.',
        severity: 'error'
      });
    }
  };
  const handleOpenDelete = (reservation: Reservation): void => {
    setDeletingReservation(reservation);
    setIsDeleteOpen(true);
  };
  const handleCloseDelete = (): void => {
    setDeletingReservation(null);
    setIsDeleteOpen(false);
  };
  const handleConfirmDelete = async (): Promise<void> => {
    if (!deletingReservation || !deletingReservation.id) return;
    setDeleteLoading(true);
    try {
      await reservationsService.cancel(parseInt(deletingReservation.id));
      setNotification({
        open: true,
        message: 'Reserva deletada com sucesso!',
        severity: 'success'
      });
      handleCloseDelete();
      fetchReservations();
    } catch (err) {
      console.error('Erro ao deletar reserva:', err);
      setNotification({
        open: true,
        message: 'Falha ao deletar reserva.',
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
            Gerenciar Reservas
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => handleOpenForm()}
          >
            Nova Reserva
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
        <ReservationsTable
          reservations={reservations}
          onEdit={(reservation) => handleOpenForm(reservation)}
          onDelete={handleOpenDelete}
        />
      </Box>
      <ReservationFormModal
        open={isFormOpen}
        onClose={handleCloseForm}
        onSave={handleSaveReservation}
        reservation={editingReservation}
      />
      <DeleteConfirmationDialog
        open={isDeleteOpen}
        onClose={handleCloseDelete}
        onConfirm={handleConfirmDelete}
        loading={deleteLoading}
        title="Deletar Reserva"
        message={`Você tem certeza que deseja deletar esta reserva?`}
      />
    </Box>
  );
};
export default ReservationsPage;
