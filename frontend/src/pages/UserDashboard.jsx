import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

export default function UserDashboard() {
    const [title, setTitle] = useState('');
    const [desc, setDesc] = useState('');
    const [history, setHistory] = useState([]);
    const navigate = useNavigate();
    const token = localStorage.getItem('token');
    const API_URL = "http://localhost:5000";

    const fetchHistory = async () => {
        const res = await axios.get(`${API_URL}/api/my-repairs`, { headers: { Authorization: token } });
        setHistory(res.data);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        await axios.post(`${API_URL}/api/report`, { title, description: desc, token });
        alert("ส่งข้อมูลสำเร็จ");
        setTitle(''); setDesc(''); fetchHistory();
    };

    useEffect(() => { if (!token) navigate('/'); fetchHistory(); }, []);

    return (
        <div className="container">
            <div className="navbar">
                <h3>🛠 แจ้งซ่อม</h3>
                <button onClick={() => navigate('/logout')} className="btn-red" style={{ width: 'auto' }}>Logout</button>
            </div>
            <form onSubmit={handleSubmit}>
                <input placeholder="ชื่ออุปกรณ์ / หัวข้อ" value={title} onChange={e => setTitle(e.target.value)} required />
                <textarea placeholder="รายละเอียด" value={desc} onChange={e => setDesc(e.target.value)} required />
                <button type="submit" className="btn-green">ยืนยันส่งข้อมูล</button>
            </form>
            <hr />
            {history.map(item => (
                <div key={item.id} className="card" style={{ borderLeftColor: item.status === 'ดำเนินการเรียบร้อย' ? 'var(--green)' : item.status === 'อยู่ระหว่างดำเนินการ' ? 'var(--blue)' : 'var(--red)' }}>
                    <strong>{item.title}</strong>
                    <p>สถานะ:
                        <span className={item.status === 'ดำเนินการเรียบร้อย' ? 'text-success' : item.status === 'อยู่ระหว่างดำเนินการ' ? 'text-process' : 'text-pending'}> {item.status}</span>
                    </p>

                    {item.finish_date && (
                        <div style={{ background: item.status === 'ดำเนินการเรียบร้อย' ? '#f0fff4' : '#eef6ff', padding: '10px', borderRadius: '8px', marginTop: '10px' }}>
                            <span style={{ color: item.status === 'ดำเนินการเรียบร้อย' ? 'var(--green)' : 'var(--blue)', fontWeight: 'bold' }}>
                                🗓 {item.status === 'ดำเนินการเรียบร้อย' ? 'วันที่ดำเนินการเรียบร้อย' : 'วันที่คาดว่าจะเสร็จ'}:
                            </span>
                            {" "}{new Date(item.finish_date).toLocaleDateString('th-TH')}
                        </div>
                    )}
                </div>
            ))}
        </div>
    );
}