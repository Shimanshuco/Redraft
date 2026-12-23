import { useState } from 'react';
import { LogOut } from 'lucide-react';
import { useNavigate } from 'react-router';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Button } from '../ui';

export function SignOutButton(props) {
  const { signOut } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const [working, setWorking] = useState(false);

  const handleClick = async () => {
    setWorking(true);
    try {
      // Leave the protected page first, otherwise its guard would send us to the sign in page
      await navigate('/');
      await signOut();
      toast.success('You are signed out.');
    } catch (error) {
      toast.error(error.message);
    } finally {
      setWorking(false);
    }
  };

  return <Button variant="secondary" icon={LogOut} loading={working} onClick={handleClick} {...props}>Sign out</Button>;
}
