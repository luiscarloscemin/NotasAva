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
      // Chamada para autenticar e obter o token
      const response = await axios.get(`https://labinovaaps.avafiocruz.com.br/login/token.php`, {
        params: {
          username: username,
          password: password,
          service: 'moodle_mobile_app' // Serviço padrão para apps
        }
      });

      if (response.data.token) {
        localStorage.setItem('moodle_token', response.data.token);
        onLoginSuccess(response.data.token);
      } else {
        alert('Erro: ' + (response.data.error || 'Credenciais inválidas'));
      }
        } catch (err: any) {
        // Isso vai mostrar o erro real no console (F12)
        console.error("Detalhes do erro:", err);
        
        // Se o Moodle retornar uma resposta, tentamos exibir a mensagem de erro dele
        const mensagem = err.response?.data?.error || err.message || 'Erro de conexão com o Moodle';
        alert('Erro: ' + mensagem);
        } finally {
        setLoading(false);
        }
  };

  return (
    <div style={{ maxWidth: '400px', margin: '50px auto', padding: '20px', border: '1px solid #ccc', borderRadius: '8px' }}>
      <h2>Entrar com sua conta Moodle</h2>
      <form onSubmit={handleLogin}>
        <input placeholder="Usuário" value={username} onChange={e => setUsername(e.target.value)} style={{ width: '100%', padding: '10px', marginBottom: '10px' }} />
        <input type="password" placeholder="Senha" value={password} onChange={e => setPassword(e.target.value)} style={{ width: '100%', padding: '10px', marginBottom: '10px' }} />
        <button type="submit" disabled={loading} style={{ width: '100%', padding: '10px', background: '#001f3f', color: 'white' }}>
          {loading ? 'Autenticando...' : 'Entrar'}
        </button>
      </form>
    </div>
  );
}