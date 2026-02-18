import { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

export default function Register() {
    const [form, setForm] = useState({ username: '', password: '', role: 'user' });
    const navigate = useNavigate();

    const handleRegister = async (e) => {
        e.preventDefault();
        try {
            await axios.post('http://localhost:5000/register', form);
            alert("สมัครสมาชิกสำเร็จ!");
            navigate('/');
        } catch (err) { alert("เกิดข้อผิดพลาด!"); }
    };

    return (
        <div className="container">
            <h2>📝 สมัครสมาชิก</h2>
            <form onSubmit={handleRegister}>
                <input placeholder="Username" onChange={e => setForm({...form, username: e.target.value})} required />
                <input type="password" placeholder="Password" onChange={e => setForm({...form, password: e.target.value})} required />
                <select onChange={e => setForm({...form, role: e.target.value})}>
                    <option value="user">User (ผู้แจ้งซ่อม)</option>
                    <option value="admin">Admin (เจ้าหน้าที่)</option>
                </select>
                <button type="submit" className="btn-green">ยืนยันการสมัคร</button>
                <button onClick={() => navigate('/')} className="btn-red">ยกเลิก</button>
            </form>
        </div>
    );
}