import { useState, useEffect } from 'react';
import { Typography, Box, Button, Alert } from '@mui/material';
import type { AlertColor } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import clientsService from '../services/clientsService';
import ClientsTable from '../components/common/ClientsTable';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ClientFormModal from '../components/common/ClientFormModal';
import DeleteConfirmationDialog from '../components/common/DeleteConfirmationDialog';
import type { Client } from '../models/models';
interface NotificationState {
  open: boolean;
  message: string;
  severity: AlertColor;
}
const ClientsPage: React.FC = () => {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  const [notification, setNotification] = useState<NotificationState>({
    open: false,
    message: '',
    severity: 'success'
  });
  const [isFormOpen, setIsFormOpen] = useState<boolean>(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [isDeleteOpen, setIsDeleteOpen] = useState<boolean>(false);
  const [deletingClient, setDeletingClient] = useState<Client | null>(null);
  const [deleteLoading, setDeleteLoading] = useState<boolean>(false);
  const fetchClients = async (): Promise<void> => {
    try {
      setLoading(true);
      const clients = await clientsService.getAll();
      const convertedClients = clients.map(cliente => ({
        id: cliente.id.toString(),
        name: cliente.nome,
        email: cliente.email,
        cpf: cliente.cpf,
        phone: cliente.telefone || '',
      }));
      setClients(convertedClients);
    } catch (err) {
      console.error('Erro ao carregar clientes:', err);
      setError('Falha ao carregar clientes.');
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    fetchClients();
  }, []);
  const handleOpenForm = (client: Client | null = null): void => {
    setEditingClient(client);
    setIsFormOpen(true);
  };
  const handleCloseForm = (): void => {
    setEditingClient(null);
    setIsFormOpen(false);
  };
  const handleSaveClient = async (clientData: Client): Promise<void> => {
    try {
      if (editingClient && editingClient.id) {
        const updateData = {
          nome: clientData.name,
          email: clientData.email,
          cpf: clientData.cpf,
          telefone: clientData.phone || undefined,
        };
        await clientsService.update(parseInt(editingClient.id), updateData);
        setNotification({
          open: true,
          message: 'Cliente atualizado com sucesso!',
          severity: 'success'
        });
      } else {
        const createData = {
          nome: clientData.name,
          email: clientData.email,
          cpf: clientData.cpf,
          telefone: clientData.phone || undefined,
        };
        await clientsService.create(createData);
        setNotification({
          open: true,
          message: 'Cliente criado com sucesso!',
          severity: 'success'
        });
      }
      handleCloseForm();
      fetchClients();
    } catch (err) {
      console.error('Erro ao salvar cliente:', err);
      console.error('Detalhes do erro:', err instanceof Error ? err.message : err);
      setNotification({
        open: true,
        message: 'Falha ao salvar cliente.',
        severity: 'error'
      });
    }
  };
  const handleOpenDelete = (client: Client): void => {
    setDeletingClient(client);
    setIsDeleteOpen(true);
  };
  const handleCloseDelete = (): void => {
    setDeletingClient(null);
    setIsDeleteOpen(false);
  };
  const handleConfirmDelete = async (): Promise<void> => {
    if (!deletingClient || !deletingClient.id) return;
    setDeleteLoading(true);
    try {
      await clientsService.delete(parseInt(deletingClient.id));
      setNotification({
        open: true,
        message: 'Cliente deletado com sucesso!',
        severity: 'success'
      });
      handleCloseDelete();
      fetchClients();
    } catch (err) {
      console.error('Erro ao deletar cliente:', err);
      setNotification({
        open: true,
        message: 'Falha ao deletar cliente.',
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
            Gerenciar Clientes
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => handleOpenForm()}
          >
            Novo Cliente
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
        <ClientsTable
          clients={clients}
          onEdit={handleOpenForm}
          onDelete={handleOpenDelete}
        />
      </Box>
      <ClientFormModal
        open={isFormOpen}
        onClose={handleCloseForm}
        onSave={handleSaveClient}
        client={editingClient}
      />
      <DeleteConfirmationDialog
        open={isDeleteOpen}
        onClose={handleCloseDelete}
        onConfirm={handleConfirmDelete}
        loading={deleteLoading}
        title="Deletar Cliente"
        message={`Você tem certeza que deseja deletar o cliente "${deletingClient?.name}"?`}
      />
    </Box>
  );
};
export default ClientsPage;
