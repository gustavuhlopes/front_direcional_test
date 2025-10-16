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
import type { Client } from '../../models/models';
interface ClientFormModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (client: Client) => Promise<void>;
  client?: Client | null;
}
interface FormData {
  name: string;
  email: string;
  cpf: string;
  phone: string;
}
interface FormErrors {
  name?: string;
  email?: string;
  cpf?: string;
  phone?: string;
}
const ClientFormModal = ({ open, onClose, onSave, client }: ClientFormModalProps) => {
  const [formData, setFormData] = useState<FormData>({
    name: '',
    email: '',
    cpf: '',
    phone: ''
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(false);
  const isEditing = !!client;
  useEffect(() => {
    if (open) {
      setFormData(isEditing && client ? { ...client } : { 
        name: '', 
        email: '', 
        cpf: '', 
        phone: '' 
      });
      setErrors({});
    }
  }, [open, client, isEditing]);
  const unformatCPF = (cpf: string): string => {
  if (!cpf) return '';
  return cpf.replace(/[.-]/g, '');
};
const validateCPF = (cpf: string): boolean => {
  if (!cpf) return false;
  const cleanCPF = unformatCPF(cpf);
  if (cleanCPF.length !== 11) return false;
  if (/^(\d)\1+$/.test(cleanCPF)) return false;
  let sum = 0;
  for (let i = 0; i < 9; i++) {
    sum += parseInt(cleanCPF.charAt(i)) * (10 - i);
  }
  let remainder = sum % 11;
  const digit1 = remainder < 2 ? 0 : 11 - remainder;
  if (parseInt(cleanCPF.charAt(9)) !== digit1) return false;
  sum = 0;
  for (let i = 0; i < 10; i++) {
    sum += parseInt(cleanCPF.charAt(i)) * (11 - i);
  }
  remainder = sum % 11;
  const digit2 = remainder < 2 ? 0 : 11 - remainder;
  return parseInt(cleanCPF.charAt(10)) === digit2;
};
  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };
  const validate = () => {
    const newErrors: FormErrors = {};
    if (!formData.name) newErrors.name = 'Nome é obrigatório';
    if (!formData.email) newErrors.email = 'Email é obrigatório';
    if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Email inválido';
    if (!formData.cpf) newErrors.cpf = 'CPF é obrigatório';
    if (!validateCPF(formData.cpf)) newErrors.cpf = 'CPF inválido';
    if (!formData.phone) newErrors.phone = 'Telefone é obrigatório';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  const handleSubmit = async () => {
    console.log('=== ClientFormModal - handleSubmit ===');
    console.log('FormData original:', formData);
    console.log('CPF formatado:', formData.cpf);
    console.log('CPF sem formatação:', unformatCPF(formData.cpf));
    if (!validate()) return;
    setLoading(true);
    try {
      const dataToSave: Client = {
        ...formData,
        cpf: unformatCPF(formData.cpf),
      };
      console.log('Dados a serem salvos:', dataToSave);
      await onSave(dataToSave);
    } finally {
      setLoading(false);
    }
  };
  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        {isEditing ? 'Editar Cliente' : 'Novo Cliente'}
      </DialogTitle>
      <DialogContent>
        <Grid container spacing={2} sx={{ mt: 1 }}>
          <Grid item xs={12}>
            <TextField
              name="name"
              label="Nome Completo"
              fullWidth
              required
              value={formData.name || ''}
              onChange={handleChange}
              error={!!errors.name}
              helperText={errors.name}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              name="email"
              label="Email"
              type="email"
              fullWidth
              required
              value={formData.email || ''}
              onChange={handleChange}
              error={!!errors.email}
              helperText={errors.email}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              name="cpf"
              label="CPF"
              fullWidth
              required
              value={formData.cpf || ''}
              onChange={handleChange}
              error={!!errors.cpf}
              helperText={errors.cpf}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              name="phone"
              label="Telefone"
              fullWidth
              required
              value={formData.phone || ''}
              onChange={handleChange}
              error={!!errors.phone}
              helperText={errors.phone}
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
export default ClientFormModal;
