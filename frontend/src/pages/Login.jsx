import { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

export default function Login() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        try {
            const res = await axios.post('http://localhost:5000/login', { username, password });
            localStorage.setItem('token', res.data.token);
            if (res.data.role === 'admin') navigate('/admin');
            else navigate('/user');
        } catch (err) { alert("ชื่อผู้ใช้หรือรหัสผ่านผิด!"); }
    };

    return (
        <div className="container">
            <h2>🔐 เข้าสู่ระบบแจ้งซ่อม</h2>
            <form onSubmit={handleLogin}>
                <input placeholder="Username" onChange={e => setUsername(e.target.value)} required />
                <input type="password" placeholder="Password" onChange={e => setPassword(e.target.value)} required />
                <button type="submit" className="btn-blue">Login</button>
            </form>
            <button onClick={() => navigate('/register')} className="btn-green" style={{marginTop:'10px'}}>สมัครสมาชิก</button>
        </div>
    );
}