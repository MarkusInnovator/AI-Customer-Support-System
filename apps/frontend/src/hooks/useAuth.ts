import { useMutation } from '@tanstack/react-query';
import { useAuthStore } from '@/store/authStore';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

export function useLogin() {
  const { setAuth } = useAuthStore();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: (data: { email: string; password: string }) =>
      api.post('/api/v1/auth/login', data).then((r) => r.data),
    onSuccess: (data) => {
      setAuth(data.token, data.user);
      navigate('/');
      toast.success(`Welcome back, ${data.user.name}!`);
    },
    onError: () => toast.error('Invalid email or password'),
  });
}

export function useRegister() {
  const { setAuth } = useAuthStore();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: (data: { name: string; email: string; password: string }) =>
      api.post('/api/v1/auth/register', data).then((r) => r.data),
    onSuccess: (data) => {
      setAuth(data.token, data.user);
      navigate('/');
      toast.success('Account created!');
    },
    onError: () => toast.error('Registration failed'),
  });
}
