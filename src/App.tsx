import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Calendar, 
  ClipboardList, 
  Settings, 
  Plus, 
  Trash2, 
  Save, 
  Download, 
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Check,
  X,
  Clock
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Staff, HolidayRequest, MonthlyShift, WeeklyTask, TaskMaster, ShiftTypeMaster } from './types';

// --- Components ---

const ShiftTypeMasterManagement = ({ shiftTypes, onUpdate }: { shiftTypes: ShiftTypeMaster[], onUpdate: () => void }) => {
  const [editingType, setEditingType] = useState<ShiftTypeMaster | null>(null);

  const handleSave = async () => {
    if (!editingType) return;
    await fetch(`/api/shift-type-master/${editingType.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editingType)
    });
    setEditingType(null);
    onUpdate();
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">勤務区分マスタ</h2>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">コード</th>
              <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">時間</th>
              <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">区分</th>
              <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">週間シフト対象</th>
              <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {shiftTypes.map(type => (
              <tr key={type.id} className="hover:bg-gray-50 transition">
                <td className="px-6 py-4 font-medium text-gray-900">{type.code}</td>
                <td className="px-6 py-4 text-gray-600">{type.start_time} ～ {type.end_time}</td>
                <td className="px-6 py-4 text-gray-600">{type.category}</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${type.is_weekly_target ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                    {type.is_weekly_target ? '対象' : '除外'}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <button onClick={() => setEditingType(type)} className="text-indigo-600 hover:text-indigo-900 font-medium">編集</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <AnimatePresence>
        {editingType && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6">
              <h3 className="text-xl font-bold mb-4">勤務区分編集: {editingType.code}</h3>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">開始時刻</label>
                    <input type="time" value={editingType.start_time} onChange={e => setEditingType({...editingType, start_time: e.target.value})} className="mt-1 block w-full border rounded-md p-2" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">終了時刻</label>
                    <input type="time" value={editingType.end_time} onChange={e => setEditingType({...editingType, end_time: e.target.value})} className="mt-1 block w-full border rounded-md p-2" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">区分カテゴリ</label>
                  <select value={editingType.category} onChange={e => setEditingType({...editingType, category: e.target.value})} className="mt-1 block w-full border rounded-md p-2">
                    <option value="デイ">デイ</option>
                    <option value="相談員">相談員</option>
                    <option value="ナイト">ナイト</option>
                    <option value="ヘルパー">ヘルパー</option>
                    <option value="デイ+ナイト">デイ+ナイト</option>
                    <option value="未分類">未分類</option>
                  </select>
                </div>
                <div className="flex items-center gap-2">
                  <input type="checkbox" checked={editingType.is_weekly_target === 1} onChange={e => setEditingType({...editingType, is_weekly_target: e.target.checked ? 1 : 0})} id="is_target" />
                  <label htmlFor="is_target" className="text-sm font-medium text-gray-700">週間シフトの自動配置対象にする</label>
                </div>
              </div>
              <div className="mt-6 flex justify-end gap-3">
                <button onClick={() => setEditingType(null)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">キャンセル</button>
                <button onClick={handleSave} className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">保存</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

const TaskMasterManagement = ({ tasks, staff, shiftTypes, onUpdate }: { tasks: TaskMaster[], staff: Staff[], shiftTypes: ShiftTypeMaster[], onUpdate: () => void }) => {
  const [editingTask, setEditingTask] = useState<TaskMaster | null>(null);

  const handleSave = async () => {
    if (!editingTask) return;
    await fetch(`/api/task-master/${editingTask.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editingTask)
    });
    setEditingTask(null);
    onUpdate();
  };

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">業務配置マスタ管理</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {tasks.map(t => (
          <div key={t.id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
            <div className="flex justify-between items-start mb-2">
              <div>
                <span className="text-[10px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{t.category}</span>
                <h3 className="font-bold text-lg">{t.name}</h3>
              </div>
              <button onClick={() => setEditingTask(t)} className="text-blue-600 hover:bg-blue-50 p-1 rounded"><Settings size={18} /></button>
            </div>
            <div className="text-sm text-gray-500 space-y-1">
              <p>必要人数: {t.required_count}名</p>
              {t.remarks && <p className="italic">備考: {t.remarks}</p>}
            </div>
          </div>
        ))}
      </div>

      <AnimatePresence>
        {editingTask && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl p-6 w-full max-w-lg shadow-2xl"
            >
              <h3 className="text-xl font-bold mb-4">{editingTask.name} の設定</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">必要人数</label>
                  <input 
                    type="number" 
                    value={editingTask.required_count} 
                    onChange={e => setEditingTask({...editingTask, required_count: parseInt(e.target.value)})}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">必須条件 / 優先条件</label>
                  <textarea 
                    value={editingTask.mandatory_conditions} 
                    onChange={e => setEditingTask({...editingTask, mandatory_conditions: e.target.value})}
                    placeholder="必須条件を入力"
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2 h-20"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">備考</label>
                  <input 
                    type="text" 
                    value={editingTask.remarks} 
                    onChange={e => setEditingTask({...editingTask, remarks: e.target.value})}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">配置可能な勤務区分 (限定する場合)</label>
                  <div className="grid grid-cols-3 gap-2 max-h-40 overflow-y-auto p-2 border rounded-md">
                    {shiftTypes.filter(st => st.is_weekly_target).map(st => {
                      const allowedCodes = JSON.parse(editingTask.allowed_shift_codes || '[]');
                      const isChecked = allowedCodes.includes(st.code);
                      return (
                        <label key={st.id} className="flex items-center gap-2 text-sm">
                          <input 
                            type="checkbox" 
                            checked={isChecked}
                            onChange={e => {
                              let newCodes = [...allowedCodes];
                              if (e.target.checked) newCodes.push(st.code);
                              else newCodes = newCodes.filter((c: string) => c !== st.code);
                              setEditingTask({...editingTask, allowed_shift_codes: JSON.stringify(newCodes)});
                            }}
                          />
                          {st.code}
                        </label>
                      );
                    })}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">対応可能スタッフ (限定する場合)</label>
                  <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto p-2 border rounded-md">
                    {staff.map(s => {
                      const capableIds = JSON.parse(editingTask.capable_staff_ids || '[]');
                      const isChecked = capableIds.includes(s.id);
                      return (
                        <label key={s.id} className="flex items-center gap-2 text-sm">
                          <input 
                            type="checkbox" 
                            checked={isChecked}
                            onChange={e => {
                              let newIds = [...capableIds];
                              if (e.target.checked) newIds.push(s.id);
                              else newIds = newIds.filter((id: number) => id !== s.id);
                              setEditingTask({...editingTask, capable_staff_ids: JSON.stringify(newIds)});
                            }}
                          />
                          {s.name}
                        </label>
                      );
                    })}
                  </div>
                </div>
              </div>
              <div className="mt-6 flex justify-end gap-3">
                <button onClick={() => setEditingTask(null)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">キャンセル</button>
                <button onClick={handleSave} className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">保存</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

const StaffManagement = ({ staff, onUpdate }: { staff: Staff[], onUpdate: () => void }) => {
  const [editingStaff, setEditingStaff] = useState<Partial<Staff> | null>(null);

  const handleSave = async () => {
    if (!editingStaff) return;
    const method = editingStaff.id ? 'PUT' : 'POST';
    const url = editingStaff.id ? `/api/staff/${editingStaff.id}` : '/api/staff';
    
    await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editingStaff)
    });
    setEditingStaff(null);
    onUpdate();
  };

  const handleDelete = async (id: number) => {
    if (!confirm('本当に削除しますか？')) return;
    await fetch(`/api/staff/${id}`, { method: 'DELETE' });
    onUpdate();
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">スタッフ管理</h2>
        <button 
          onClick={() => setEditingStaff({
            name: '',
            gender: '女性',
            employment_type: '正社員',
            qualifications: '',
            available_days: JSON.stringify([1,2,3,4,5]),
            max_days_per_month: 20,
            max_consecutive_days: 5,
            can_drive: 0,
            can_bath_assist: 0,
            can_training_assist: 0,
            is_leader: 0,
            can_floor: 1,
            can_record: 1
          })}
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-indigo-700 transition"
        >
          <Plus size={20} /> スタッフ追加
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {staff.map(s => (
          <div key={s.id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition">
            <div className="flex justify-between items-start mb-2">
              <div>
                <h3 className="font-bold text-lg">{s.name}</h3>
                <p className="text-sm text-gray-500">{s.employment_type} | {s.qualifications || '資格なし'}</p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => setEditingStaff(s)} className="text-blue-600 hover:bg-blue-50 p-1 rounded"><Settings size={18} /></button>
                <button onClick={() => handleDelete(s.id)} className="text-red-600 hover:bg-red-50 p-1 rounded"><Trash2 size={18} /></button>
              </div>
            </div>
            <div className="flex flex-wrap gap-1 mt-2">
              {s.can_drive === 1 && <span className="text-[10px] bg-green-100 text-green-700 px-2 py-0.5 rounded-full">送迎</span>}
              {s.can_bath_assist === 1 && <span className="text-[10px] bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">入浴</span>}
              {s.is_leader === 1 && <span className="text-[10px] bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full">リーダー</span>}
            </div>
          </div>
        ))}
      </div>

      <AnimatePresence>
        {editingStaff && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl"
            >
              <h3 className="text-xl font-bold mb-4">{editingStaff.id ? 'スタッフ編集' : '新規スタッフ追加'}</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">氏名</label>
                  <input 
                    type="text" 
                    value={editingStaff.name} 
                    onChange={e => setEditingStaff({...editingStaff, name: e.target.value})}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">性別</label>
                  <select 
                    value={editingStaff.gender} 
                    onChange={e => setEditingStaff({...editingStaff, gender: e.target.value})}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2"
                  >
                    <option value="男性">男性</option>
                    <option value="女性">女性</option>
                    <option value="不明">不明</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">雇用形態</label>
                  <select 
                    value={editingStaff.employment_type} 
                    onChange={e => setEditingStaff({...editingStaff, employment_type: e.target.value})}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2"
                  >
                    <option>正社員</option>
                    <option>パート</option>
                    <option>派遣</option>
                  </select>
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700">資格</label>
                  <input 
                    type="text" 
                    value={editingStaff.qualifications} 
                    onChange={e => setEditingStaff({...editingStaff, qualifications: e.target.value})}
                    placeholder="介護福祉士, 初任者研修など"
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2"
                  />
                </div>
                
                <div className="space-y-2">
                  <label className="flex items-center gap-2">
                    <input type="checkbox" checked={editingStaff.can_drive === 1} onChange={e => setEditingStaff({...editingStaff, can_drive: e.target.checked ? 1 : 0})} />
                    送迎運転可
                  </label>
                  <label className="flex items-center gap-2">
                    <input type="checkbox" checked={editingStaff.can_bath_assist === 1} onChange={e => setEditingStaff({...editingStaff, can_bath_assist: e.target.checked ? 1 : 0})} />
                    入浴介助可
                  </label>
                  <label className="flex items-center gap-2">
                    <input type="checkbox" checked={editingStaff.is_leader === 1} onChange={e => setEditingStaff({...editingStaff, is_leader: e.target.checked ? 1 : 0})} />
                    リーダー可
                  </label>
                </div>
                
                <div className="space-y-2">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">月最大勤務日数</label>
                    <input 
                      type="number" 
                      value={editingStaff.max_days_per_month} 
                      onChange={e => setEditingStaff({...editingStaff, max_days_per_month: parseInt(e.target.value)})}
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">連勤上限</label>
                    <input 
                      type="number" 
                      value={editingStaff.max_consecutive_days} 
                      onChange={e => setEditingStaff({...editingStaff, max_consecutive_days: parseInt(e.target.value)})}
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm border p-2"
                    />
                  </div>
                </div>
              </div>
              <div className="mt-6 flex justify-end gap-3">
                <button onClick={() => setEditingStaff(null)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">キャンセル</button>
                <button onClick={handleSave} className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">保存</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

const MonthlyShiftCalendar = ({ staff, shifts, holidayRequests, shiftTypes, onUpdate }: { staff: Staff[], shifts: MonthlyShift[], holidayRequests: HolidayRequest[], shiftTypes: ShiftTypeMaster[], onUpdate: () => void }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [localShifts, setLocalShifts] = useState<MonthlyShift[]>([]);

  useEffect(() => {
    setLocalShifts(shifts);
  }, [shifts]);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  const updateShift = (staffId: number, day: number, code: string) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const existingIndex = localShifts.findIndex(ls => ls.staff_id === staffId && ls.date === dateStr);
    const newShifts = [...localShifts];
    
    if (existingIndex >= 0) {
      newShifts[existingIndex] = { ...newShifts[existingIndex], shift_code: code };
    } else {
      newShifts.push({ id: 0, staff_id: staffId, date: dateStr, shift_code: code });
    }
    setLocalShifts(newShifts);
  };

  const toggleHolidayRequest = async (staffId: number, day: number) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const isHoliday = holidayRequests.some(hr => hr.staff_id === staffId && hr.date === dateStr);
    
    if (isHoliday) {
      await fetch('/api/holiday-requests', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ staff_id: staffId, date: dateStr })
      });
    } else {
      await fetch('/api/holiday-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ staff_id: staffId, date: dateStr })
      });
    }
    onUpdate();
  };

  const handleAutoGenerate = () => {
    // Simple heuristic: Fill work for all days except holiday requests and Sundays
    const newShifts: MonthlyShift[] = [];
    staff.forEach(s => {
      let consecutiveCount = 0;
      for (let d = 1; d <= daysInMonth; d++) {
        const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
        const isHolidayReq = holidayRequests.some(hr => hr.staff_id === s.id && hr.date === dateStr);
        const dayOfWeek = new Date(year, month, d).getDay();
        
        let shiftCode: string = 'OFF';
        
        if (isHolidayReq || dayOfWeek === 0 || consecutiveCount >= s.max_consecutive_days) {
          shiftCode = 'OFF';
          consecutiveCount = 0;
        } else {
          shiftCode = 'b'; // Default work shift
          consecutiveCount++;
        }
        
        newShifts.push({ id: 0, staff_id: s.id, date: dateStr, shift_code: shiftCode });
      }
    });
    setLocalShifts(newShifts);
  };

  const handleSave = async () => {
    await fetch('/api/monthly-shifts/save', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ shifts: localShifts })
    });
    onUpdate();
    alert('保存しました');
  };

  const handleExportCSV = () => {
    let csv = "スタッフ名," + days.join(",") + "\n";
    staff.forEach(s => {
      csv += s.name;
      days.forEach(d => {
        const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
        const shift = localShifts.find(ls => ls.staff_id === s.id && ls.date === dateStr);
        csv += "," + (shift?.shift_code || "OFF");
      });
      csv += "\n";
    });
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `shift_${year}_${month + 1}.csv`;
    link.click();
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-4">
          <h2 className="text-2xl font-bold text-gray-800">{year}年{month + 1}月 シフト作成</h2>
          <div className="flex gap-1">
            <button onClick={() => setCurrentDate(new Date(year, month - 1, 1))} className="p-1 hover:bg-gray-100 rounded"><ChevronLeft /></button>
            <button onClick={() => setCurrentDate(new Date(year, month + 1, 1))} className="p-1 hover:bg-gray-100 rounded"><ChevronRight /></button>
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={handleAutoGenerate} className="bg-indigo-100 text-indigo-700 px-4 py-2 rounded-lg hover:bg-indigo-200 transition">自動作成</button>
          <button onClick={handleSave} className="bg-indigo-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-indigo-700 transition"><Save size={18} /> 保存</button>
          <button onClick={handleExportCSV} className="bg-emerald-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-emerald-700 transition"><Download size={18} /> CSV出力</button>
        </div>
      </div>

      <div className="overflow-x-auto bg-white rounded-xl shadow-sm border border-gray-100">
        <table className="w-full text-sm text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 border-bottom">
              <th className="p-3 border-r sticky left-0 bg-gray-50 z-10 w-32">スタッフ</th>
              {days.map(d => {
                const date = new Date(year, month, d);
                const isSun = date.getDay() === 0;
                const isSat = date.getDay() === 6;
                return (
                  <th key={d} className={`p-2 border-r text-center min-w-[40px] ${isSun ? 'text-red-500' : isSat ? 'text-blue-500' : ''}`}>
                    {d}<br/><span className="text-[10px]">{(['日','月','火','水','木','金','土'])[date.getDay()]}</span>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {staff.map(s => (
              <tr key={s.id} className="border-b hover:bg-gray-50">
                <td className="p-3 border-r sticky left-0 bg-white z-10 font-medium">{s.name}</td>
                {days.map(d => {
                  const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
                  const shift = localShifts.find(ls => ls.staff_id === s.id && ls.date === dateStr);
                  const isHolidayReq = holidayRequests.some(hr => hr.staff_id === s.id && hr.date === dateStr);
                  
                  return (
                    <td 
                      key={d} 
                      className={`p-1 border-r text-center transition-colors relative group ${
                        shift?.shift_code && shift.shift_code !== 'OFF' ? 'bg-indigo-50 text-indigo-700' : 'bg-white'
                      } ${isHolidayReq ? 'ring-2 ring-red-400 ring-inset' : ''}`}
                    >
                      <div className="flex flex-col items-center gap-1">
                        <select 
                          value={shift?.shift_code || 'OFF'}
                          onChange={(e) => updateShift(s.id, d, e.target.value)}
                          className="w-full bg-transparent text-[10px] text-center focus:outline-none appearance-none cursor-pointer"
                        >
                          <option value="OFF">-</option>
                          {shiftTypes.map(st => (
                            <option key={st.id} value={st.code}>{st.code}</option>
                          ))}
                        </select>
                        <button 
                          onClick={(e) => { e.stopPropagation(); toggleHolidayRequest(s.id, d); }}
                          className={`absolute -top-1 -right-1 w-4 h-4 rounded-full flex items-center justify-center text-[8px] opacity-0 group-hover:opacity-100 transition shadow-sm ${isHolidayReq ? 'bg-red-500 text-white' : 'bg-gray-200 text-gray-600'}`}
                          title="希望休を切り替え"
                        >
                          休
                        </button>
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-4 flex gap-4 text-xs text-gray-500">
        <div className="flex items-center gap-1"><div className="w-3 h-3 border-2 border-red-400"></div> 希望休</div>
        <div className="flex items-center gap-1"><div className="w-3 h-3 bg-indigo-50"></div> 出勤</div>
      </div>
    </div>
  );
};

const WeeklyTaskAllocation = ({ staff, shifts, tasks, taskMaster, shiftTypes, onUpdate }: { staff: Staff[], shifts: MonthlyShift[], tasks: WeeklyTask[], taskMaster: TaskMaster[], shiftTypes: ShiftTypeMaster[], onUpdate: () => void }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [localTasks, setLocalTasks] = useState<WeeklyTask[]>([]);

  useEffect(() => {
    setLocalTasks(tasks);
  }, [tasks]);

  // Get start of week (Monday)
  const startOfWeek = new Date(currentDate);
  const day = startOfWeek.getDay();
  const diff = startOfWeek.getDate() - day + (day === 0 ? -6 : 1);
  startOfWeek.setDate(diff);

  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(startOfWeek);
    d.setDate(startOfWeek.getDate() + i);
    return d;
  });

  const handleAutoAllocate = () => {
    const newTasks: WeeklyTask[] = [];
    
    weekDays.forEach(date => {
      const dateStr = date.toISOString().split('T')[0];
      
      // Filter staff based on their shift type for that day
      const availableStaff = staff.filter(s => {
        const shift = shifts.find(sh => sh.staff_id === s.id && sh.date === dateStr);
        if (!shift || shift.shift_code === 'OFF') return false;
        
        const shiftType = shiftTypes.find(st => st.code === shift.shift_code);
        return shiftType?.is_weekly_target === 1;
      });

      // Track workload
      const staffWorkload: Record<number, number> = {};
      availableStaff.forEach(s => staffWorkload[s.id] = 0);

      const assignedOnDay = new Set<number>();

      // Sort tasks to prioritize important ones (Leaders first)
      const sortedTasks = [...taskMaster].sort((a, b) => {
        if (a.category.includes('リーダー')) return -1;
        if (b.category.includes('リーダー')) return 1;
        return 0;
      });

      sortedTasks.forEach(task => {
        const allowedCodes = JSON.parse(task.allowed_shift_codes || '[]');
        
        for (let i = 0; i < task.required_count; i++) {
          // Find best staff for this task
          let candidates = availableStaff.filter(s => {
            if (assignedOnDay.has(s.id)) return false;
            
            // Check if staff's shift code is allowed for this task
            if (allowedCodes.length > 0) {
              const shift = shifts.find(sh => sh.staff_id === s.id && sh.date === dateStr);
              if (!shift || !allowedCodes.includes(shift.shift_code)) return false;
            }
            
            return true;
          });
          
          if (candidates.length === 0) break;

          // Priority logic
          candidates.sort((a, b) => {
            // 1. Capability check (Explicitly defined in master)
            const capableIds = JSON.parse(task.capable_staff_ids || '[]');
            if (capableIds.length > 0) {
              const aCapable = capableIds.includes(a.id);
              const bCapable = capableIds.includes(b.id);
              if (aCapable && !bCapable) return -1;
              if (!aCapable && bCapable) return 1;
            }

            // 2. Leader priority for leader tasks (Full-time preference)
            if (task.category.includes('リーダー')) {
              // Full-time check
              const aIsFullTime = a.employment_type === '正社員';
              const bIsFullTime = b.employment_type === '正社員';
              if (aIsFullTime && !bIsFullTime) return -1;
              if (!aIsFullTime && bIsFullTime) return 1;

              if (a.is_leader && !b.is_leader) return -1;
              if (!a.is_leader && b.is_leader) return 1;
            }

            // 3. Gender priority
            if (task.category.includes('男性対応')) {
              if (a.gender === '男性' && b.gender !== '男性') return -1;
              if (a.gender !== '男性' && b.gender === '男性') return 1;
            }
            if (task.category.includes('女性対応')) {
              if (a.gender === '女性' && b.gender !== '女性') return -1;
              if (a.gender !== '女性' && b.gender === '女性') return 1;
            }

            // 4. Workload balance
            return staffWorkload[a.id] - staffWorkload[b.id];
          });

          const selected = candidates[0];
          newTasks.push({ id: 0, staff_id: selected.id, date: dateStr, task_name: task.name });
          assignedOnDay.add(selected.id);
          staffWorkload[selected.id]++;
        }
      });
    });
    setLocalTasks(newTasks);
  };

  const handleSave = async () => {
    await fetch('/api/weekly-tasks/save', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tasks: localTasks })
    });
    onUpdate();
    alert('保存しました');
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-4">
          <h2 className="text-2xl font-bold text-gray-800">週間業務配置</h2>
          <div className="flex gap-1">
            <button onClick={() => setCurrentDate(new Date(currentDate.setDate(currentDate.getDate() - 7)))} className="p-1 hover:bg-gray-100 rounded"><ChevronLeft /></button>
            <button onClick={() => setCurrentDate(new Date(currentDate.setDate(currentDate.getDate() + 7)))} className="p-1 hover:bg-gray-100 rounded"><ChevronRight /></button>
          </div>
          <span className="text-gray-500">{weekDays[0].toLocaleDateString()} 〜 {weekDays[6].toLocaleDateString()}</span>
        </div>
        <div className="flex gap-2">
          <button onClick={handleAutoAllocate} className="bg-indigo-100 text-indigo-700 px-4 py-2 rounded-lg hover:bg-indigo-200 transition">自動配置</button>
          <button onClick={handleSave} className="bg-indigo-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-indigo-700 transition"><Save size={18} /> 保存</button>
        </div>
      </div>

      <div className="overflow-x-auto bg-white rounded-xl shadow-sm border border-gray-100">
        <table className="w-full text-sm text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 border-b">
              <th className="p-3 border-r w-48">業務区分</th>
              {weekDays.map(d => (
                <th key={d.toISOString()} className="p-3 border-r text-center min-w-[140px]">
                  {d.toLocaleDateString('ja-JP', { month: 'numeric', day: 'numeric' })}<br/>
                  <span className="text-xs">{(['日','月','火','水','木','金','土'])[d.getDay()]}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {taskMaster.map(task => (
              <tr key={task.id} className="border-b hover:bg-gray-50">
                <td className="p-3 border-r font-medium bg-gray-50">
                  <div className="flex flex-col">
                    <span className="text-[10px] text-gray-400">{task.category}</span>
                    <span>{task.name}</span>
                    {task.required_count > 1 && <span className="text-[10px] text-indigo-500">必要: {task.required_count}名</span>}
                  </div>
                </td>
                {weekDays.map(d => {
                  const dateStr = d.toISOString().split('T')[0];
                  // Handle multiple people per task
                  const dayTasks = localTasks.filter(lt => lt.date === dateStr && lt.task_name === task.name);
                  
                  return (
                    <td key={d.toISOString()} className="p-2 border-r align-top">
                      <div className="space-y-2">
                        {Array.from({ length: task.required_count }).map((_, i) => {
                          const currentTask = dayTasks[i];
                          const shift = currentTask ? shifts.find(sh => sh.staff_id === currentTask.staff_id && sh.date === dateStr) : null;
                          const shiftType = shift ? shiftTypes.find(st => st.code === shift.shift_code) : null;
                          const isWorking = shiftType?.is_weekly_target === 1;
                          
                          return (
                            <div key={i}>
                              <select 
                                value={currentTask?.staff_id || ''} 
                                onChange={e => {
                                  const newStaffId = parseInt(e.target.value);
                                  let newTasks = [...localTasks];
                                  // Find if this specific slot is already filled
                                  const existingIdx = newTasks.findIndex(lt => lt.date === dateStr && lt.task_name === task.name && lt.staff_id === currentTask?.staff_id);
                                  
                                  if (existingIdx >= 0) {
                                    if (newStaffId) newTasks[existingIdx].staff_id = newStaffId;
                                    else newTasks.splice(existingIdx, 1);
                                  } else if (newStaffId) {
                                    newTasks.push({ id: 0, staff_id: newStaffId, date: dateStr, task_name: task.name });
                                  }
                                  setLocalTasks(newTasks);
                                }}
                                className={`w-full p-1 rounded border text-xs ${!isWorking && currentTask?.staff_id ? 'bg-red-50 border-red-300 text-red-600' : 'border-gray-200'}`}
                              >
                                <option value="">未配置</option>
                                {staff.map(s => (
                                  <option key={s.id} value={s.id}>{s.name}</option>
                                ))}
                              </select>
                              {!isWorking && currentTask?.staff_id && (
                                <div className="text-[10px] text-red-500 mt-0.5 flex items-center gap-1">
                                  <AlertCircle size={8} /> 非出勤
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [activeTab, setActiveTab] = useState<'staff' | 'monthly' | 'weekly' | 'master' | 'shift-master'>('staff');
  const [staff, setStaff] = useState<Staff[]>([]);
  const [shifts, setShifts] = useState<MonthlyShift[]>([]);
  const [holidayRequests, setHolidayRequests] = useState<HolidayRequest[]>([]);
  const [tasks, setTasks] = useState<WeeklyTask[]>([]);
  const [taskMaster, setTaskMaster] = useState<TaskMaster[]>([]);
  const [shiftTypeMaster, setShiftTypeMaster] = useState<ShiftTypeMaster[]>([]);

  const fetchData = async () => {
    const [staffRes, shiftRes, holidayRes, taskRes, masterRes, shiftTypeRes] = await Promise.all([
      fetch('/api/staff'),
      fetch('/api/monthly-shifts?month=' + new Date().toISOString().slice(0, 7)),
      fetch('/api/holiday-requests'),
      fetch('/api/weekly-tasks?start_date=2024-01-01&end_date=2026-12-31'),
      fetch('/api/task-master'),
      fetch('/api/shift-type-master')
    ]);
    setStaff(await staffRes.json());
    setShifts(await shiftRes.json());
    setHolidayRequests(await holidayRes.json());
    setTasks(await taskRes.json());
    setTaskMaster(await masterRes.json());
    setShiftTypeMaster(await shiftTypeRes.json());
  };

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <div className="w-64 bg-white border-r border-gray-200 flex flex-col">
        <div className="p-6 border-b border-gray-200">
          <h1 className="text-xl font-bold text-indigo-600 flex items-center gap-2">
            <Calendar className="text-indigo-600" /> シフト管理くん
          </h1>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          <button 
            onClick={() => setActiveTab('staff')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition ${activeTab === 'staff' ? 'bg-indigo-50 text-indigo-700' : 'text-gray-600 hover:bg-gray-50'}`}
          >
            <Users size={20} /> スタッフ管理
          </button>
          <button 
            onClick={() => setActiveTab('monthly')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition ${activeTab === 'monthly' ? 'bg-indigo-50 text-indigo-700' : 'text-gray-600 hover:bg-gray-50'}`}
          >
            <Calendar size={20} /> 月間シフト
          </button>
          <button 
            onClick={() => setActiveTab('weekly')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition ${activeTab === 'weekly' ? 'bg-indigo-50 text-indigo-700' : 'text-gray-600 hover:bg-gray-50'}`}
          >
            <ClipboardList size={20} /> 週間業務配置
          </button>
          <button 
            onClick={() => setActiveTab('master')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition ${activeTab === 'master' ? 'bg-indigo-50 text-indigo-700' : 'text-gray-600 hover:bg-gray-50'}`}
          >
            <Settings size={20} /> 業務マスタ
          </button>
          <button 
            onClick={() => setActiveTab('shift-master')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition ${activeTab === 'shift-master' ? 'bg-indigo-50 text-indigo-700' : 'text-gray-600 hover:bg-gray-50'}`}
          >
            <Clock size={20} /> 勤務区分マスタ
          </button>
        </nav>
        <div className="p-4 border-t border-gray-200">
          <div className="bg-indigo-900 text-white p-4 rounded-2xl">
            <p className="text-xs opacity-70 mb-1">AI Assistant</p>
            <p className="text-sm font-medium">Gemini連携準備中...</p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
        >
          {activeTab === 'staff' && <StaffManagement staff={staff} onUpdate={fetchData} />}
          {activeTab === 'monthly' && <MonthlyShiftCalendar staff={staff} shifts={shifts} holidayRequests={holidayRequests} shiftTypes={shiftTypeMaster} onUpdate={fetchData} />}
          {activeTab === 'weekly' && <WeeklyTaskAllocation staff={staff} shifts={shifts} tasks={tasks} taskMaster={taskMaster} shiftTypes={shiftTypeMaster} onUpdate={fetchData} />}
          {activeTab === 'master' && <TaskMasterManagement tasks={taskMaster} staff={staff} shiftTypes={shiftTypeMaster} onUpdate={fetchData} />}
          {activeTab === 'shift-master' && <ShiftTypeMasterManagement shiftTypes={shiftTypeMaster} onUpdate={fetchData} />}
        </motion.div>
      </main>
    </div>
  );
}
