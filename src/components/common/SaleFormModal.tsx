import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Grid,
  CircularProgress,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  FormHelperText
} from '@mui/material';
import type { SelectChangeEvent } from '@mui/material';
import type { Sale, Cliente, Apartamento } from '../../models/models';
import clientsService from '../../services/clientsService';
import apartmentsService from '../../services/apartmentsService';
import reservationsService from '../../services/reservationsService';
interface SalePayload {
  cliente_id: number;
  apartamento_id: number;
  valor_venda: number;
  forma_pagamento: string;
}
interface SaleFormModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (saleData: SalePayload) => Promise<void>;
  sale?: Sale | null;
}
interface FormData {
  cliente_id: number | '';
  apartamento_id: number | '';
  valor_venda: number;
  forma_pagamento: string;
}
interface FormErrors {
  cliente_id?: string;
  apartamento_id?: string;
  valor_venda?: string;
  forma_pagamento?: string;
}
const SaleFormModal = ({ open, onClose, onSave, sale }: SaleFormModalProps) => {
  const [formData, setFormData] = useState<FormData>({
    cliente_id: '',
    apartamento_id: '',
    valor_venda: 0,
    forma_pagamento: '',
  });
  const [clients, setClients] = useState<Cliente[]>([]);
  const [apartments, setApartments] = useState<Apartamento[]>([]);
  const [loadingClients, setLoadingClients] = useState(false);
  const [loadingApartments, setLoadingApartments] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(false);
  const isEditing = !!sale;
  useEffect(() => {
    if (open) {
      setFormData(isEditing && sale ? {
        cliente_id: sale.clientId ? Number(sale.clientId) : '',
        apartamento_id: sale.apartmentId ? Number(sale.apartmentId) : '',
        valor_venda: sale.totalPrice || 0,
        forma_pagamento: 'À vista',
      } : {
        cliente_id: '',
        apartamento_id: '',
        valor_venda: 0,
        forma_pagamento: 'À vista',
      });
      setErrors({});
      loadClients();
      loadApartments();
    }
  }, [open, sale, isEditing]);

  useEffect(() => {
    if (open && formData.cliente_id && typeof formData.cliente_id === 'number' && formData.cliente_id > 0) {
      loadApartments(Number(formData.cliente_id));
    } else if (open) {
      loadApartments();
    }
  }, [formData.cliente_id, open]);

  const loadClients = async () => {
    setLoadingClients(true);
    try {
      const data = await clientsService.getAll();
      setClients(data);
    } catch (error) {
      console.error('Error loading clients:', error);
    } finally {
      setLoadingClients(false);
    }
  };
  const loadApartments = async (clientId?: number) => {
    setLoadingApartments(true);
    try {
      if (clientId) {
        // Buscar apartamentos disponíveis + apartamentos reservados pelo cliente selecionado
        const [availableApartments, reservedByClient] = await Promise.all([
          apartmentsService.getAll(undefined, undefined, 'disponivel'),
          reservationsService.getByClient(clientId)
        ]);

        // Buscar os apartamentos reservados por este cliente
        const reservedApartmentIds = reservedByClient
          .filter(reserva => reserva.status === 'ativa')
          .map(reserva => reserva.apartamento_id);

        const reservedApartments = await Promise.all(
          reservedApartmentIds.map(id => apartmentsService.getById(id))
        );

        // apartamentos disponíveis + apartamentos reservados pelo cliente
        const combinedApartments = [...availableApartments, ...reservedApartments];
        
        // Remover duplicatas (caso um apartamento esteja em ambas as listas)
        const uniqueApartments = combinedApartments.filter((apartment, index, arr) => 
          arr.findIndex(apt => apt.id === apartment.id) === index
        );

        setApartments(uniqueApartments);
      } else {
        // Se não há cliente selecionado, mostrar apenas apartamentos disponíveis
        const data = await apartmentsService.getAll(undefined, undefined, 'disponivel');
        setApartments(data);
      }
    } catch (error) {
      console.error('Error loading apartments:', error);
    } finally {
      setLoadingApartments(false);
    }
  };
  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    if (name === 'valor_venda') {
      setFormData(prev => ({
        ...prev,
        [name]: parseFloat(value) || 0
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
    if (errors[name as keyof FormErrors]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };
  const handleSelectChange = (event: SelectChangeEvent<string>) => {
    const { name, value } = event.target;
    const convertedValue = (name === 'cliente_id' || name === 'apartamento_id') 
      ? (value === '' ? '' : Number(value))
      : value;
    
    setFormData(prev => {
      const newData = {
        ...prev,
        [name]: convertedValue
      };
      
      // Se o cliente foi alterado, limpar a seleção do apartamento
      if (name === 'cliente_id') {
        newData.apartamento_id = '';
      }
      
      return newData;
    });

    if (errors[name as keyof FormErrors]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };
  const validate = () => {
    const newErrors: FormErrors = {};
    if (formData.cliente_id === '' || !formData.cliente_id) newErrors.cliente_id = 'Cliente é obrigatório';
    if (formData.apartamento_id === '' || !formData.apartamento_id) newErrors.apartamento_id = 'Apartamento é obrigatório';
    if (formData.valor_venda <= 0) newErrors.valor_venda = 'Valor da venda deve ser maior que 0';
    if (!formData.forma_pagamento) newErrors.forma_pagamento = 'Forma de pagamento é obrigatória';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  const handleSubmit = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      const clienteId = Number(formData.cliente_id);
      const apartamentoId = Number(formData.apartamento_id);
      if (isNaN(clienteId) || isNaN(apartamentoId)) {
        throw new Error('IDs inválidos selecionados');
      }
      const payload = {
        cliente_id: clienteId,
        apartamento_id: apartamentoId,
        valor_venda: formData.valor_venda,
        forma_pagamento: formData.forma_pagamento
      };
      console.log('Payload sendo enviado para a API:', payload);
      await onSave(payload);
    } finally {
      setLoading(false);
    }
  };
  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>
        {isEditing ? 'Editar Venda' : 'Nova Venda'}
      </DialogTitle>
      <DialogContent>
        <Grid container spacing={2} sx={{ mt: 1 }}>
          <Grid item xs={12} sm={6}>
            <FormControl fullWidth required error={!!errors.cliente_id}>
              <InputLabel>Cliente</InputLabel>
              <Select
                name="cliente_id"
                value={formData.cliente_id.toString() || ''}
                label="Cliente"
                onChange={handleSelectChange}
                disabled={loadingClients}
              >
                {loadingClients ? (
                  <MenuItem disabled>Carregando clientes...</MenuItem>
                ) : (
                  clients.map((client) => (
                    <MenuItem key={client.id} value={client.id?.toString()}>
                      {client.nome}
                    </MenuItem>
                  ))
                )}
              </Select>
              {errors.cliente_id && (
                <FormHelperText>{errors.cliente_id}</FormHelperText>
              )}
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={6}>
            <FormControl fullWidth required error={!!errors.apartamento_id}>
              <InputLabel>Apartamento</InputLabel>
              <Select
                name="apartamento_id"
                value={formData.apartamento_id.toString() || ''}
                label="Apartamento"
                onChange={handleSelectChange}
                disabled={loadingApartments}
              >
                {loadingApartments ? (
                  <MenuItem disabled>Carregando apartamentos...</MenuItem>
                ) : apartments.length === 0 ? (
                  <MenuItem disabled>
                    {formData.cliente_id ? 
                      'Nenhum apartamento disponível para este cliente' : 
                      'Selecione um cliente primeiro'
                    }
                  </MenuItem>
                ) : (
                  apartments.map((apartment) => (
                    <MenuItem key={apartment.id} value={apartment.id?.toString()}>
                      {apartment.numero} - {apartment.andar}º andar 
                      {apartment.status === 'reservado' ? ' (Reservado)' : ' (Disponível)'}
                    </MenuItem>
                  ))
                )}
              </Select>
              {errors.apartamento_id && (
                <FormHelperText>{errors.apartamento_id}</FormHelperText>
              )}
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              name="valor_venda"
              label="Valor da Venda (R$)"
              type="number"
              fullWidth
              required
              value={formData.valor_venda || ''}
              onChange={handleInputChange}
              error={!!errors.valor_venda}
              helperText={errors.valor_venda}
              inputProps={{ min: 0.01, step: 0.01 }}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <FormControl fullWidth required error={!!errors.forma_pagamento}>
              <InputLabel>Forma de Pagamento</InputLabel>
              <Select
                name="forma_pagamento"
                value={formData.forma_pagamento || ''}
                label="Forma de Pagamento"
                onChange={handleSelectChange}
              >
                <MenuItem value="À vista">À vista</MenuItem>
                <MenuItem value="Financiado">Financiado</MenuItem>
                <MenuItem value="Parcelado">Parcelado</MenuItem>
              </Select>
              {errors.forma_pagamento && (
                <FormHelperText>{errors.forma_pagamento}</FormHelperText>
              )}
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
export default SaleFormModal;
