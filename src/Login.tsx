import { useState } from 'react';
import axios from 'axios';

export default function Login({ onLoginSuccess }: { onLoginSuccess: (token: string) => void }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await axios.get(
        'https://labinovaaps.avafiocruz.com.br/login/token.php',
        {
          params: {
            username,
            password,
            service: 'moodle_mobile_app',
          },
        }
      );

      if (response.data.token) {
        localStorage.setItem('moodle_token', response.data.token);
        onLoginSuccess(response.data.token);
      } else {
        alert(response.data.error || 'Credenciais inválidas');
      }
    } catch (err: any) {
      alert(err.response?.data?.error || 'Erro de conexão');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.body}>
      <div style={styles.container}>
        <h2 style={styles.title}>Entrar com sua conta Moodle</h2>

        <form onSubmit={handleLogin}>
          <label style={styles.label}>Usuário</label>
          <input
            required
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            style={styles.input}
          />

          <label style={styles.label}>Senha</label>
          <input
            required
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={styles.input}
          />

          <button
            type="submit"
            disabled={loading || !username || !password}
            style={styles.button}
          >
            {loading ? 'Entrando...' : 'Entrar'}
          </button>
        </form>
      </div>
    </div>
  );
}

const styles: any = {
  body: {
    background: '#d3d3d3',
    height: '100vh',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    background: '#e9e9e9',
    padding: '30px 40px',
    borderRadius: '15px',
    width: '380px',
    boxShadow: '0 3px 8px rgba(0,0,0,0.2)',
  },
  title: {
    fontSize: '16px',
    marginBottom: '25px',
    color: '#0a1a33',
  },
  label: {
    display: 'block',
    marginTop: '15px',
    marginBottom: '5px',
    fontSize: '14px',
  },
  input: {
    width: '100%',
    padding: '10px',
    borderRadius: '8px',
    border: '1px solid #ccc',
    background: '#e0e0e0',
    outline: 'none',
    boxShadow: 'inset 0 2px 3px rgba(0,0,0,0.1)',
  },
  button: {
    width: '100%',
    marginTop: '20px',
    padding: '12px',
    background: '#0a1a33',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontWeight: 'bold',
    cursor: 'pointer',
  },
};