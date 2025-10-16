import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Grid,
  CircularProgress,
  MenuItem,
  FormControl,
  InputLabel,
  Select
} from '@mui/material';
import type { SelectChangeEvent } from '@mui/material';
import type { Reservation, Cliente, Apartamento } from '../../models/models';
import clientsService from '../../services/clientsService';
import apartmentsService from '../../services/apartmentsService';
interface ReservationFormModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (reservation: Reservation) => Promise<void>;
  reservation?: Reservation | null;
}
interface FormData {
  cliente_id: string;
  apartamento_id: string;
}
interface FormErrors {
  cliente_id?: string;
  apartamento_id?: string;
}
const ReservationFormModal = ({ open, onClose, onSave, reservation }: ReservationFormModalProps) => {
  const [formData, setFormData] = useState<FormData>({
    cliente_id: '',
    apartamento_id: ''
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(false);
  const [clients, setClients] = useState<Cliente[]>([]);
  const [apartments, setApartments] = useState<Apartamento[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const isEditing = !!reservation;
  useEffect(() => {
    if (open) {
      loadData();
    }
  }, [open]);
  useEffect(() => {
    if (open) {
      setFormData(isEditing && reservation ? {
        cliente_id: reservation.clientId || '',
        apartamento_id: reservation.apartmentId || ''
      } : { 
        cliente_id: '',
        apartamento_id: ''
      });
      setErrors({});
    }
  }, [open, reservation, isEditing]);
  const loadData = async () => {
    setLoadingData(true);
    try {
      const clientsData = await clientsService.getAll(0, 1000); 
      console.log('Clientes carregados:', clientsData);
      setClients(clientsData);
      const apartmentsData = await apartmentsService.getAll(0, 1000); 
      console.log('Apartamentos retornados da API:', apartmentsData);
      const availableApartments = apartmentsData.filter(apt => 
        apt.status === 'disponivel' || apt.status === 'reservado'
      );
      console.log('Apartamentos filtrados:', availableApartments);
      const finalApartments = availableApartments.length > 0 ? availableApartments : apartmentsData;
      console.log('Apartamentos finais que serão exibidos:', finalApartments);
      setApartments(finalApartments);
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    } finally {
      setLoadingData(false);
    }
  };
  const handleClientChange = (event: SelectChangeEvent<string>) => {
    const cliente_id = event.target.value;
    setFormData(prev => ({
      ...prev,
      cliente_id
    }));
  };
  const handleApartmentChange = (event: SelectChangeEvent<string>) => {
    const apartamento_id = event.target.value;
    setFormData(prev => ({
      ...prev,
      apartamento_id
    }));
  };
  const validate = () => {
    const newErrors: FormErrors = {};
    if (!formData.cliente_id) newErrors.cliente_id = 'Cliente é obrigatório';
    if (!formData.apartamento_id) newErrors.apartamento_id = 'Apartamento é obrigatório';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  const handleSubmit = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      const dataToSave: Reservation = {
        clientId: formData.cliente_id,
        apartmentId: formData.apartamento_id,
        clientName: '',
        apartmentNumber: '',
        reservationDate: new Date().toISOString(),
        expirationDate: new Date().toISOString(),
        amount: 0,
        status: 'active',
        notes: ''
      };
      await onSave(dataToSave);
    } finally {
      setLoading(false);
    }
  };
  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>
        {isEditing ? 'Editar Reserva' : 'Nova Reserva'}
      </DialogTitle>
      <DialogContent>
        <Grid container spacing={2} sx={{ mt: 1 }}>
          <Grid item xs={12} sm={6}>
            <FormControl fullWidth required error={!!errors.cliente_id}>
              <InputLabel>Cliente</InputLabel>
              <Select
                name="cliente_id"
                value={formData.cliente_id || ''}
                label="Cliente"
                onChange={handleClientChange}
                disabled={loadingData}
              >
                {loadingData ? (
                  <MenuItem disabled>
                    <CircularProgress size={24} />
                    Carregando clientes...
                  </MenuItem>
                ) : clients.length === 0 ? (
                  <MenuItem disabled>
                    Nenhum cliente cadastrado
                  </MenuItem>
                ) : (
                  clients.map((client) => (
                    <MenuItem key={client.id} value={client.id.toString()}>
                      {client.nome} - {client.cpf}
                    </MenuItem>
                  ))
                )}
              </Select>
              {errors.cliente_id && <div style={{ color: '#d32f2f', fontSize: '0.75rem', marginTop: '3px', marginLeft: '14px' }}>{errors.cliente_id}</div>}
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={6}>
            <FormControl fullWidth required error={!!errors.apartamento_id}>
              <InputLabel>Apartamento</InputLabel>
              <Select
                name="apartamento_id"
                value={formData.apartamento_id || ''}
                label="Apartamento"
                onChange={handleApartmentChange}
                disabled={loadingData}
              >
                {loadingData ? (
                  <MenuItem disabled>
                    <CircularProgress size={24} />
                    Carregando apartamentos...
                  </MenuItem>
                ) : apartments.length === 0 ? (
                  <MenuItem disabled>
                    Nenhum apartamento disponível
                  </MenuItem>
                ) : (
                  apartments.map((apartment) => (
                    <MenuItem key={apartment.id} value={apartment.id.toString()}>
                      Apt {apartment.numero} - Andar {apartment.andar} - {apartment.quartos} quartos - R$ {apartment.preco.toLocaleString('pt-BR')}
                    </MenuItem>
                  ))
                )}
              </Select>
              {errors.apartamento_id && <div style={{ color: '#d32f2f', fontSize: '0.75rem', marginTop: '3px', marginLeft: '14px' }}>{errors.apartamento_id}</div>}
            </FormControl>
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions sx={{ p: '16px 24px' }}>
        <Button onClick={onClose} disabled={loading}>
          Cancelar
        </Button>
        <Button onClick={handleSubmit} variant="contained" disabled={loading}>
          {loading ? <CircularProgress size={24} /> : 'Salvar'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
export default ReservationFormModal;
