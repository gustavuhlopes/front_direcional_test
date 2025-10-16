import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Grid,
  CircularProgress
} from '@mui/material';
import type { Apartment } from '../../models/models';
interface ApartmentFormModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (apartment: Apartment) => Promise<void>;
  apartment?: Apartment | null;
}
interface FormData {
  numero: string;
  andar: number;
  quartos: number;
  metragem: number;
  preco: number;
}
interface FormErrors {
  numero?: string;
  andar?: string;
  quartos?: string;
  metragem?: string;
  preco?: string;
}
const ApartmentFormModal = ({ open, onClose, onSave, apartment }: ApartmentFormModalProps) => {
  const [formData, setFormData] = useState<FormData>({
    numero: '',
    andar: 1,
    quartos: 1,
    metragem: 0,
    preco: 0
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(false);
  const isEditing = !!apartment;
  useEffect(() => {
    if (open) {
      setFormData(isEditing && apartment ? {
        numero: apartment.number || '',
        andar: apartment.floor || 1,
        quartos: apartment.bedrooms || 1,
        metragem: apartment.area || 0,
        preco: apartment.price || 0
      } : { 
        numero: '',
        andar: 1,
        quartos: 1,
        metragem: 0,
        preco: 0
      });
      setErrors({});
    }
  }, [open, apartment, isEditing]);
  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    if (name === 'andar' || name === 'quartos' || name === 'metragem' || name === 'preco') {
      setFormData(prev => ({ ...prev, [name]: Number(value) }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };
  const validate = () => {
    const newErrors: FormErrors = {};
    if (!formData.numero) newErrors.numero = 'Número é obrigatório';
    if (formData.andar < 1) newErrors.andar = 'Andar deve ser maior que 0';
    if (formData.quartos < 1) newErrors.quartos = 'Quartos deve ser maior que 0';
    if (formData.metragem <= 0) newErrors.metragem = 'Metragem deve ser maior que 0';
    if (formData.preco <= 0) newErrors.preco = 'Preço deve ser maior que 0';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  const handleSubmit = async () => {
    if (!validate()) return;
    console.log('=== ApartmentFormModal - handleSubmit ===');
    console.log('Form data antes da validação:', formData);
    setLoading(true);
    try {
      const dataToSave: Apartment = {
        number: formData.numero,
        floor: formData.andar,
        bedrooms: formData.quartos,
        bathrooms: 1, 
        area: formData.metragem,
        price: formData.preco,
        status: 'available', 
        description: '', 
      };
      console.log('Dados que serão enviados para ApartmentsPage:', dataToSave);
      await onSave(dataToSave);
    } finally {
      setLoading(false);
    }
  };
  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>
        {isEditing ? 'Editar Apartamento' : 'Novo Apartamento'}
      </DialogTitle>
      <DialogContent>
        <Grid container spacing={2} sx={{ mt: 1 }}>
          <Grid item xs={12} sm={6}>
            <TextField
              name="numero"
              label="Número"
              fullWidth
              required
              value={formData.numero || ''}
              onChange={handleChange}
              error={!!errors.numero}
              helperText={errors.numero}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              name="andar"
              label="Andar"
              type="number"
              fullWidth
              required
              value={formData.andar || ''}
              onChange={handleChange}
              error={!!errors.andar}
              helperText={errors.andar}
              inputProps={{ min: 1 }}
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField
              name="quartos"
              label="Quartos"
              type="number"
              fullWidth
              required
              value={formData.quartos || ''}
              onChange={handleChange}
              error={!!errors.quartos}
              helperText={errors.quartos}
              inputProps={{ min: 1 }}
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField
              name="metragem"
              label="Metragem (m²)"
              type="number"
              fullWidth
              required
              value={formData.metragem || ''}
              onChange={handleChange}
              error={!!errors.metragem}
              helperText={errors.metragem}
              inputProps={{ min: 0.01, step: 0.01 }}
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <TextField
              name="preco"
              label="Preço (R$)"
              type="number"
              fullWidth
              required
              value={formData.preco || ''}
              onChange={handleChange}
              error={!!errors.preco}
              helperText={errors.preco}
              inputProps={{ min: 0.01, step: 0.01 }}
            />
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
export default ApartmentFormModal;
