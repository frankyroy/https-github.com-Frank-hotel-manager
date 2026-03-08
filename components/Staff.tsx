
import React, { useState } from 'react';
import { StaffMember, StaffRole, StaffShift, StaffNote, StaffTask } from '../types';

// ─── helpers ────────────────────────────────────────────────────────────────

const uid = () => Math.random().toString(36).slice(2);
const today = () => new Date().toISOString().split('T')[0];

const ROLE_COLORS: Record<StaffRole, string> = {
    Empleado: 'bg-indigo-900 text-white',
    Administrador: 'bg-gray-900 text-white',
};

const SHIFT_COLORS: Record<StaffShift, string> = {
    Mañana: 'text-amber-500',
    Tarde: 'text-indigo-500',
    Noche: 'text-slate-500',
};

const INITIAL_STAFF: StaffMember[] = [
    {
        id: uid(), name: 'Elsa Hernández', role: 'Administrador', phone: '+593984502014',
        shift: 'Tarde',
        notes: [{ id: uid(), text: 'Revisar facturas del mes', createdAt: today() }],
        tasks: [
            { id: uid(), title: 'Cuadrar caja', done: true, createdAt: today() },
            { id: uid(), title: 'Confirmar reservas pendientes', done: true, createdAt: today() },
            { id: uid(), title: 'Comprar insumos limpieza', done: true, createdAt: today() },
            { id: uid(), title: 'Enviar reporte semanal', done: true, createdAt: today() },
        ],
    },
    {
        id: uid(), name: 'Frank Hidalgo', role: 'Administrador', phone: '+593987654321',
        shift: 'Mañana',
        notes: [],
        tasks: [],
    },
];

// ─── sub-types ───────────────────────────────────────────────────────────────

interface StaffFormData {
    name: string;
    role: StaffRole;
    phone: string;
    shift: StaffShift;
}

const EMPTY_FORM: StaffFormData = { name: '', role: 'Empleado', phone: '', shift: 'Mañana' };

// ─── Modal: Notas & Tareas ────────────────────────────────────────────────────

const NotasModal: React.FC<{
    member: StaffMember;
    onClose: () => void;
    onUpdate: (m: StaffMember) => void;
}> = ({ member, onClose, onUpdate }) => {
    const [noteText, setNoteText] = useState('');
    const [taskTitle, setTaskTitle] = useState('');
    const [editingNote, setEditingNote] = useState<StaffNote | null>(null);
    const [editingTask, setEditingTask] = useState<StaffTask | null>(null);

    const addNote = () => {
        if (!noteText.trim()) return;
        onUpdate({ ...member, notes: [...member.notes, { id: uid(), text: noteText.trim(), createdAt: today() }] });
        setNoteText('');
    };

    const saveNote = () => {
        if (!editingNote || !editingNote.text.trim()) return;
        onUpdate({ ...member, notes: member.notes.map(n => n.id === editingNote.id ? editingNote : n) });
        setEditingNote(null);
    };

    const deleteNote = (id: string) => onUpdate({ ...member, notes: member.notes.filter(n => n.id !== id) });

    const addTask = () => {
        if (!taskTitle.trim()) return;
        onUpdate({ ...member, tasks: [...member.tasks, { id: uid(), title: taskTitle.trim(), done: false, createdAt: today() }] });
        setTaskTitle('');
    };

    const saveTask = () => {
        if (!editingTask || !editingTask.title.trim()) return;
        onUpdate({ ...member, tasks: member.tasks.map(t => t.id === editingTask.id ? editingTask : t) });
        setEditingTask(null);
    };

    const toggleTask = (id: string) =>
        onUpdate({ ...member, tasks: member.tasks.map(t => t.id === id ? { ...t, done: !t.done } : t) });

    const deleteTask = (id: string) => onUpdate({ ...member, tasks: member.tasks.filter(t => t.id !== id) });

    const doneCount = member.tasks.filter(t => t.done).length;

    return (
        <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/40 backdrop-blur-sm p-0 md:p-4"
            onClick={onClose}>
            <div className="bg-white w-full md:max-w-lg md:rounded-3xl rounded-t-3xl shadow-2xl max-h-[90vh] overflow-y-auto"
                onClick={e => e.stopPropagation()}>
                {/* Header */}
                <div className="sticky top-0 bg-white px-5 pt-5 pb-3 border-b border-gray-100 flex items-center justify-between">
                    <div>
                        <h2 className="font-black text-gray-800 text-lg">{member.name}</h2>
                        <p className="text-xs text-gray-400 font-medium">Notas y Tareas</p>
                    </div>
                    <button onClick={onClose}
                        className="w-9 h-9 rounded-xl bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors">
                        <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                <div className="p-5 space-y-6">
                    {/* ── TAREAS ─────────────────────────────── */}
                    <section>
                        <div className="flex items-center justify-between mb-3">
                            <h3 className="font-black text-gray-800 text-base">Tareas</h3>
                            <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">
                                {doneCount}/{member.tasks.length}
                            </span>
                        </div>

                        {/* Add task */}
                        <div className="flex gap-2 mb-3">
                            <input
                                value={taskTitle}
                                onChange={e => setTaskTitle(e.target.value)}
                                onKeyDown={e => e.key === 'Enter' && addTask()}
                                placeholder="Nueva tarea..."
                                className="flex-1 border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                            />
                            <button onClick={addTask}
                                className="bg-indigo-600 text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-indigo-700 active:scale-95 transition-all">
                                +
                            </button>
                        </div>

                        <div className="space-y-2">
                            {member.tasks.length === 0 && (
                                <p className="text-sm text-gray-400 text-center py-3">Sin tareas aún</p>
                            )}
                            {member.tasks.map(task => (
                                <div key={task.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-2xl group">
                                    {editingTask?.id === task.id ? (
                                        <>
                                            <input
                                                autoFocus
                                                value={editingTask.title}
                                                onChange={e => setEditingTask({ ...editingTask, title: e.target.value })}
                                                onKeyDown={e => e.key === 'Enter' && saveTask()}
                                                className="flex-1 border border-indigo-300 rounded-lg px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                                            />
                                            <button onClick={saveTask}
                                                className="text-indigo-600 font-bold text-sm hover:text-indigo-800">✓</button>
                                            <button onClick={() => setEditingTask(null)}
                                                className="text-gray-400 font-bold text-sm hover:text-gray-600">✕</button>
                                        </>
                                    ) : (
                                        <>
                                            <input type="checkbox" checked={task.done} onChange={() => toggleTask(task.id)}
                                                className="w-4 h-4 accent-indigo-600 rounded cursor-pointer shrink-0" />
                                            <span className={`flex-1 text-sm ${task.done ? 'line-through text-gray-400' : 'text-gray-700 font-medium'}`}>
                                                {task.title}
                                            </span>
                                            <button onClick={() => setEditingTask(task)}
                                                className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-indigo-600 transition-all p-1">
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                                                </svg>
                                            </button>
                                            <button onClick={() => deleteTask(task.id)}
                                                className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500 transition-all p-1">
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                </svg>
                                            </button>
                                        </>
                                    )}
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* ── NOTAS ──────────────────────────────── */}
                    <section>
                        <h3 className="font-black text-gray-800 text-base mb-3">Notas</h3>

                        {/* Add note */}
                        <div className="flex gap-2 mb-3">
                            <input
                                value={noteText}
                                onChange={e => setNoteText(e.target.value)}
                                onKeyDown={e => e.key === 'Enter' && addNote()}
                                placeholder="Añadir nota..."
                                className="flex-1 border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                            />
                            <button onClick={addNote}
                                className="bg-indigo-600 text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-indigo-700 active:scale-95 transition-all">
                                +
                            </button>
                        </div>

                        <div className="space-y-2">
                            {member.notes.length === 0 && (
                                <p className="text-sm text-gray-400 text-center py-3">Sin notas aún</p>
                            )}
                            {member.notes.map(note => (
                                <div key={note.id} className="flex items-start gap-3 p-3 bg-amber-50 border border-amber-100 rounded-2xl group">
                                    {editingNote?.id === note.id ? (
                                        <>
                                            <textarea
                                                autoFocus
                                                value={editingNote.text}
                                                onChange={e => setEditingNote({ ...editingNote, text: e.target.value })}
                                                rows={2}
                                                className="flex-1 border border-amber-300 rounded-lg px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 resize-none bg-white"
                                            />
                                            <div className="flex flex-col gap-1">
                                                <button onClick={saveNote} className="text-amber-600 font-bold text-sm hover:text-amber-800">✓</button>
                                                <button onClick={() => setEditingNote(null)} className="text-gray-400 font-bold text-sm hover:text-gray-600">✕</button>
                                            </div>
                                        </>
                                    ) : (
                                        <>
                                            <p className="flex-1 text-sm text-gray-700">{note.text}</p>
                                            <button onClick={() => setEditingNote(note)}
                                                className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-amber-600 transition-all p-1 shrink-0">
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                                                </svg>
                                            </button>
                                            <button onClick={() => deleteNote(note.id)}
                                                className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500 transition-all p-1 shrink-0">
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                </svg>
                                            </button>
                                        </>
                                    )}
                                </div>
                            ))}
                        </div>
                    </section>
                </div>
            </div>
        </div>
    );
};

// ─── Modal: Añadir / Editar empleado ─────────────────────────────────────────

const StaffFormModal: React.FC<{
    initial?: StaffMember;
    onClose: () => void;
    onSave: (data: StaffFormData) => void;
}> = ({ initial, onClose, onSave }) => {
    const [form, setForm] = useState<StaffFormData>(
        initial
            ? { name: initial.name, role: initial.role, phone: initial.phone, shift: initial.shift }
            : EMPTY_FORM
    );

    const valid = form.name.trim() && form.phone.trim();

    return (
        <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/40 backdrop-blur-sm p-0 md:p-4"
            onClick={onClose}>
            <div className="bg-white w-full md:max-w-md md:rounded-3xl rounded-t-3xl shadow-2xl"
                onClick={e => e.stopPropagation()}>
                <div className="px-5 pt-5 pb-3 border-b border-gray-100 flex items-center justify-between">
                    <h2 className="font-black text-gray-800 text-lg">{initial ? 'Editar Miembro' : 'Nuevo Miembro'}</h2>
                    <button onClick={onClose}
                        className="w-9 h-9 rounded-xl bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors">
                        <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                <div className="p-5 space-y-4">
                    {/* Nombre */}
                    <div>
                        <label className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-1 block">Nombre completo</label>
                        <input
                            value={form.name}
                            onChange={e => setForm({ ...form, name: e.target.value })}
                            placeholder="Ej. María López"
                            className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                        />
                    </div>

                    {/* Teléfono */}
                    <div>
                        <label className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-1 block">Teléfono</label>
                        <input
                            value={form.phone}
                            onChange={e => setForm({ ...form, phone: e.target.value })}
                            placeholder="+593 99 999 9999"
                            type="tel"
                            className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                        />
                    </div>

                    {/* Rol + Turno */}
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-1 block">Rol</label>
                            <select
                                value={form.role}
                                onChange={e => setForm({ ...form, role: e.target.value as StaffRole })}
                                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-white"
                            >
                                <option value="Empleado">Empleado</option>
                                <option value="Administrador">Administrador</option>
                            </select>
                        </div>
                        <div>
                            <label className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-1 block">Turno</label>
                            <select
                                value={form.shift}
                                onChange={e => setForm({ ...form, shift: e.target.value as StaffShift })}
                                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-white"
                            >
                                <option value="Mañana">Mañana</option>
                                <option value="Tarde">Tarde</option>
                                <option value="Noche">Noche</option>
                            </select>
                        </div>
                    </div>

                    <button
                        disabled={!valid}
                        onClick={() => onSave(form)}
                        className="w-full py-3.5 rounded-2xl font-black text-white bg-indigo-600 hover:bg-indigo-700 active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-lg shadow-indigo-200"
                    >
                        {initial ? 'Guardar Cambios' : '+ Añadir Miembro'}
                    </button>
                </div>
            </div>
        </div>
    );
};

// ─── Tarjeta de empleado ─────────────────────────────────────────────────────

const StaffCard: React.FC<{
    member: StaffMember;
    onEdit: () => void;
    onDelete: () => void;
    onManage: () => void;
}> = ({ member, onEdit, onDelete, onManage }) => {
    const initial = member.name.charAt(0).toUpperCase();
    const doneCount = member.tasks.filter(t => t.done).length;
    const totalTasks = member.tasks.length;
    const waLink = `https://wa.me/${member.phone.replace(/\D/g, '')}`;

    return (
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden relative">
            {/* decorative blob */}
            <div className="absolute -top-6 -right-6 w-28 h-28 bg-indigo-50 rounded-full opacity-60 pointer-events-none" />
            <div className="absolute -bottom-8 -right-8 w-36 h-36 bg-indigo-50/40 rounded-full pointer-events-none" />

            <div className="relative p-5">
                {/* Avatar + name */}
                <div className="flex items-center gap-4 mb-4">
                    <div className="w-16 h-16 rounded-2xl bg-indigo-600 flex items-center justify-center text-white font-black text-2xl shadow-lg shadow-indigo-200 shrink-0">
                        {initial}
                    </div>
                    <div className="min-w-0">
                        <h3 className="font-black text-gray-800 text-lg truncate">{member.name}</h3>
                        <span className={`inline-block text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full mt-0.5 ${ROLE_COLORS[member.role]}`}>
                            {member.role}
                        </span>
                    </div>
                </div>

                {/* Info rows */}
                <div className="space-y-2 mb-4">
                    <div className="flex items-center justify-between text-sm">
                        <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Turno</span>
                        <span className={`font-bold ${SHIFT_COLORS[member.shift]}`}>{member.shift}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                        <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Tareas</span>
                        <span className={`font-bold ${totalTasks > 0 && doneCount === totalTasks ? 'text-green-500' : 'text-indigo-600'}`}>
                            {doneCount}/{totalTasks}
                        </span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                        <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Contacto</span>
                        <div className="flex items-center gap-2">
                            <a href={`tel:${member.phone}`} className="font-semibold text-gray-700 hover:text-indigo-600 transition-colors text-sm">
                                {member.phone}
                            </a>
                            <a href={waLink} target="_blank" rel="noopener noreferrer"
                                className="w-7 h-7 bg-green-500 hover:bg-green-600 rounded-full flex items-center justify-center transition-colors shadow-sm">
                                {/* WhatsApp icon */}
                                <svg className="w-4 h-4 text-white" viewBox="0 0 24 24" fill="currentColor">
                                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                                </svg>
                            </a>
                        </div>
                    </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 pt-3 border-t border-gray-100">
                    <button onClick={onManage}
                        className="flex-1 py-2.5 rounded-2xl text-xs font-black text-indigo-600 bg-indigo-50 hover:bg-indigo-100 active:scale-95 transition-all uppercase tracking-wider">
                        Gestionar Notas/Tareas
                    </button>
                    <button onClick={onEdit}
                        className="w-10 h-10 rounded-2xl bg-gray-100 hover:bg-gray-200 flex items-center justify-center active:scale-95 transition-all">
                        <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                        </svg>
                    </button>
                    <button onClick={onDelete}
                        className="w-10 h-10 rounded-2xl bg-red-50 hover:bg-red-100 flex items-center justify-center active:scale-95 transition-all">
                        <svg className="w-4 h-4 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                    </button>
                </div>
            </div>
        </div>
    );
};

// ─── Main component ───────────────────────────────────────────────────────────

const Staff: React.FC = () => {
    const [staff, setStaff] = useState<StaffMember[]>(INITIAL_STAFF);
    const [search, setSearch] = useState('');
    const [showForm, setShowForm] = useState(false);
    const [editingMember, setEditingMember] = useState<StaffMember | null>(null);
    const [managingMember, setManagingMember] = useState<StaffMember | null>(null);

    const filtered = staff.filter(m =>
        m.name.toLowerCase().includes(search.toLowerCase()) ||
        m.role.toLowerCase().includes(search.toLowerCase())
    );

    const handleSave = (data: StaffFormData) => {
        if (editingMember) {
            setStaff(prev => prev.map(m => m.id === editingMember.id ? { ...editingMember, ...data } : m));
        } else {
            setStaff(prev => [...prev, { id: uid(), ...data, notes: [], tasks: [] }]);
        }
        setShowForm(false);
        setEditingMember(null);
    };

    const handleDelete = (id: string) => {
        if (window.confirm('¿Eliminar este miembro del equipo?')) {
            setStaff(prev => prev.filter(m => m.id !== id));
        }
    };

    const handleUpdate = (updated: StaffMember) => {
        setStaff(prev => prev.map(m => m.id === updated.id ? updated : m));
        setManagingMember(updated);
    };

    return (
        <div className="space-y-5">
            {/* Search + Add */}
            <div className="flex gap-3">
                <div className="relative flex-1">
                    <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                    <input
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        placeholder="Buscar por nombre..."
                        className="w-full pl-9 pr-4 py-3 border border-gray-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-white"
                    />
                </div>
                <button
                    onClick={() => { setEditingMember(null); setShowForm(true); }}
                    className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-black px-5 py-3 rounded-2xl shadow-lg shadow-indigo-200 active:scale-95 transition-all text-sm whitespace-nowrap"
                >
                    <span className="text-lg leading-none">+</span>
                    <span className="hidden sm:inline uppercase tracking-wider">Añadir Empleado</span>
                </button>
            </div>

            {/* Stats bar */}
            <div className="grid grid-cols-3 gap-3">
                {[
                    { label: 'Total', value: staff.length, color: 'text-indigo-600' },
                    { label: 'Administradores', value: staff.filter(m => m.role === 'Administrador').length, color: 'text-gray-800' },
                    { label: 'Empleados', value: staff.filter(m => m.role === 'Empleado').length, color: 'text-indigo-500' },
                ].map(s => (
                    <div key={s.label} className="bg-white rounded-2xl p-3 text-center border border-gray-100 shadow-sm">
                        <p className={`text-2xl font-black ${s.color}`}>{s.value}</p>
                        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest leading-tight mt-0.5">{s.label}</p>
                    </div>
                ))}
            </div>

            {/* Cards grid */}
            {filtered.length === 0 ? (
                <div className="text-center py-16 text-gray-400">
                    <div className="text-5xl mb-3">👥</div>
                    <p className="font-bold">Sin resultados</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                    {filtered.map(member => (
                        <StaffCard
                            key={member.id}
                            member={member}
                            onEdit={() => { setEditingMember(member); setShowForm(true); }}
                            onDelete={() => handleDelete(member.id)}
                            onManage={() => setManagingMember(member)}
                        />
                    ))}
                </div>
            )}

            {/* Modals */}
            {showForm && (
                <StaffFormModal
                    initial={editingMember ?? undefined}
                    onClose={() => { setShowForm(false); setEditingMember(null); }}
                    onSave={handleSave}
                />
            )}
            {managingMember && (
                <NotasModal
                    member={managingMember}
                    onClose={() => setManagingMember(null)}
                    onUpdate={handleUpdate}
                />
            )}
        </div>
    );
};

export default Staff;
