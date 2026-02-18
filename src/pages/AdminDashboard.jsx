import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

export default function AdminDashboard() {
    const [list, setList] = useState([]);
    const navigate = useNavigate();
    const API_URL = "http://localhost:5000"; // เปลี่ยนเป็น URL Cloudflare ถ้าใช้จริง

    const fetchAll = async () => {
        try {
            const res = await axios.get(`${API_URL}/api/admin/repairs`);
            setList(res.data);
        } catch (err) { console.error(err); }
    };

    const handleUpdate = async (id, status, date) => {
        let finalStatus = status;
        if (date && status === 'รอดำเนินการ') finalStatus = 'อยู่ระหว่างดำเนินการ';
        
        try {
            await axios.put(`${API_URL}/api/admin/update`, { id, status: finalStatus, finish_date: date });
            alert("อัปเดตข้อมูลสำเร็จ");
            fetchAll();
        } catch (err) { alert("เกิดข้อผิดพลาดในการอัปเดต"); }
    };

    // ฟังก์ชันลบรายการ (แก้ไขให้กรองข้อมูลออกทันที)
    const handleDelete = async (id) => {
        if (window.confirm("ยืนยันการลบรายการนี้ออกจากหน้าจอและฐานข้อมูล?")) {
            try {
                const res = await axios.delete(`${API_URL}/api/admin/delete/${id}`);
                if (res.status === 200) {
                    // ลบออกจาก State ทันทีเพื่อให้รายการหายไปจากหน้าจอ
                    setList(prevList => prevList.filter(item => item.id !== id));
                }
            } catch (err) {
                console.error(err);
                alert("ลบไม่สำเร็จ กรุณาลองใหม่");
            }
        }
    };

    useEffect(() => { fetchAll(); }, []);

    return (
        <div className="container" style={{maxWidth: '800px'}}>
            <div className="navbar">
                <h3>👨‍💻 จัดการรายการ (Admin)</h3>
                <button onClick={() => navigate('/logout')} className="btn-red" style={{width:'auto'}}>Logout</button>
            </div>
            {list.map(item => (
                <div key={item.id} className="card" style={{ borderLeftColor: item.status === 'ดำเนินการเรียบร้อย' ? 'var(--green)' : 'var(--blue)' }}>
                    <p><strong>ผู้แจ้ง:</strong> {item.username} | <strong>เรื่อง:</strong> {item.title}</p>
                    <label>วันที่ดำเนินการ/คาดว่าจะเสร็จ:</label>
                    <input type="date" defaultValue={item.finish_date} onChange={e => item.tempDate = e.target.value} />
                    
                    <select defaultValue={item.status} onChange={e => item.tempStatus = e.target.value}>
                        <option value="รอดำเนินการ">รอดำเนินการ</option>
                        <option value="อยู่ระหว่างดำเนินการ">อยู่ระหว่างดำเนินการ</option>
                        <option value="ดำเนินการเรียบร้อย">ดำเนินการเรียบร้อย</option>
                    </select>
                    
                    <div style={{display:'flex', gap:'10px'}}>
                        <button onClick={() => handleUpdate(item.id, item.tempStatus || item.status, item.tempDate || item.finish_date)} className="btn-blue">บันทึก</button>
                        {item.status === 'ดำเนินการเรียบร้อย' && (
                            <button onClick={() => handleDelete(item.id)} className="btn-red">ลบรายการ</button>
                        )}
                    </div>
                </div>
            ))}
            {list.length === 0 && <p style={{textAlign:'center', color:'#999'}}>ไม่มีรายการแจ้งซ่อม</p>}
        </div>
    );
}