import React, { useState, useRef, useEffect } from 'react';
import { 
  Users, 
  Grid, 
  CheckSquare, 
  Download, 
  Upload, 
  Shuffle, 
  PlusCircle, 
  ArrowRight, 
  ArrowLeft, 
  Calendar, 
  FileText, 
  RotateCcw, 
  UserCheck, 
  UserX, 
  Info,
  Check,
  Trash2,
  Edit3,
  HelpCircle,
  Layout
} from 'lucide-react';

// Default Demo Class for Quick Testing
const DEMO_CLASS = {
  id: 'demo-t6-2026',
  name: 'English Level T6 - Mon/Wed',
  rows: 4,
  cols: 5,
  students: [
    'Ana Silva', 'Bruno Santos', 'Carla Oliveira', 'Daniel Lima',
    'Eduardo Rocha', 'Fernanda Costa', 'Gabriel Alves', 'Helena Martins',
    'Igor Pereira', 'Julia Ferreira', 'Lucas Barbosa', 'Mariana Souza',
    'Nicolas Ribeiro', 'Olivia Gomes', 'Pedro Henrique'
  ],
  // Grid layout mapping index (0 to rows*cols - 1) -> studentName
  seating: {
    0: 'Ana Silva',
    1: 'Bruno Santos',
    2: 'Carla Oliveira',
    3: 'Daniel Lima',
    4: 'Eduardo Rocha',
    5: 'Fernanda Costa',
    6: 'Gabriel Alves',
    7: 'Helena Martins',
    8: 'Igor Pereira',
    9: 'Julia Ferreira',
    10: 'Lucas Barbosa',
    11: 'Mariana Souza',
    12: 'Nicolas Ribeiro',
    13: 'Olivia Gomes',
    14: 'Pedro Henrique'
  }
};

export default function App() {
  // Navigation State: 'dashboard' | 'seating' | 'attendance'
  const [currentScreen, setCurrentScreen] = useState('dashboard');
  
  // Classes Collection State
  const [classes, setClasses] = useState([DEMO_CLASS]);
  const [selectedClassId, setSelectedClassId] = useState(DEMO_CLASS.id);
  
  // Form State for Creating/Editing Class
  const [classNameInput, setClassNameInput] = useState('');
  const [rowsInput, setRowsInput] = useState(4);
  const [colsInput, setColsInput] = useState(5);
  const [studentsInput, setStudentsInput] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Active Class Reference
  const currentClass = classes.find(c => c.id === selectedClassId) || classes[0];

  // Attendance Records State: { studentName: boolean (true = present, false = absent) }
  const [attendance, setAttendance] = useState({});
  const [attendanceDate, setAttendanceDate] = useState(new Date().toISOString().split('T')[0]);

  // Seating drag and click selection state
  const [selectedStudentToPlace, setSelectedStudentToPlace] = useState(null);
  const [draggedStudent, setDraggedStudent] = useState(null);

  // Hidden Canvas Ref for Image Generation
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);

  // Synchronize attendance state when class changes
  useEffect(() => {
    if (currentClass) {
      const initialAttendance = {};
      currentClass.students.forEach(student => {
        initialAttendance[student] = true;
      });
      setAttendance(initialAttendance);
    }
  }, [selectedClassId]);

  // Handle Upload of Class JSON File
  const handleFileUpload = (event) => {
    const fileReader = new FileReader();
    if (event.target.files && event.target.files[0]) {
      fileReader.readAsText(event.target.files[0], "UTF-8");
      fileReader.onload = (e) => {
        try {
          const parsed = JSON.parse(e.target.result);
          if (parsed.name && Array.isArray(parsed.students) && parsed.rows && parsed.cols) {
            const newClass = {
              id: parsed.id || `class-${Date.now()}`,
              name: parsed.name,
              rows: Number(parsed.rows),
              cols: Number(parsed.cols),
              students: parsed.students,
              seating: parsed.seating || {}
            };
            setClasses(prev => [...prev.filter(c => c.id !== newClass.id), newClass]);
            setSelectedClassId(newClass.id);
          } else {
            alert('Formato de arquivo JSON inválido.');
          }
        } catch (err) {
          alert('Erro ao ler o arquivo JSON.');
        }
      };
    }
  };

  // Export Full System / Class Data to JSON
  const handleExportClassJSON = () => {
    if (!currentClass) return;
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(currentClass, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `${currentClass.name.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_config.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Create New Class Handler
  const handleCreateClass = (e) => {
    e.preventDefault();
    if (!classNameInput.trim()) return;

    const studentList = studentsInput
      .split('\n')
      .flatMap(line => line.split(','))
      .map(name => name.trim())
      .filter(name => name.length > 0);

    const newClass = {
      id: `class-${Date.now()}`,
      name: classNameInput.trim(),
      rows: Math.max(1, Math.min(10, Number(rowsInput))),
      cols: Math.max(1, Math.min(10, Number(colsInput))),
      students: studentList,
      seating: {}
    };

    studentList.forEach((student, idx) => {
      if (idx < newClass.rows * newClass.cols) {
        newClass.seating[idx] = student;
      }
    });

    setClasses(prev => [...prev, newClass]);
    setSelectedClassId(newClass.id);
    setShowCreateModal(false);
    
    setClassNameInput('');
    setStudentsInput('');
    setCurrentScreen('seating');
  };

  // Seating Controls: Randomize
  const handleRandomizeSeating = () => {
    if (!currentClass) return;
    const totalDesks = currentClass.rows * currentClass.cols;
    const shuffledStudents = [...currentClass.students].sort(() => Math.random() - 0.5);
    
    const newSeating = {};
    shuffledStudents.forEach((student, index) => {
      if (index < totalDesks) {
        newSeating[index] = student;
      }
    });

    setClasses(prev => prev.map(c => c.id === currentClass.id ? { ...c, seating: newSeating } : c));
  };

  // Assign Student to Desk Slot
  const assignStudentToSlot = (slotIndex, studentName) => {
    if (!currentClass) return;
    const newSeating = { ...currentClass.seating };
    
    Object.keys(newSeating).forEach(key => {
      if (newSeating[key] === studentName) {
        delete newSeating[key];
      }
    });

    if (studentName) {
      newSeating[slotIndex] = studentName;
    } else {
      delete newSeating[slotIndex];
    }

    setClasses(prev => prev.map(c => c.id === currentClass.id ? { ...c, seating: newSeating } : c));
    setSelectedStudentToPlace(null);
  };

  // Clear All Desks
  const handleClearSeating = () => {
    if (!currentClass) return;
    setClasses(prev => prev.map(c => c.id === currentClass.id ? { ...c, seating: {} } : c));
  };

  // Unseated Students List
  const seatedStudentsList = Object.values(currentClass?.seating || {});
  const unseatedStudents = (currentClass?.students || []).filter(s => !seatedStudentsList.includes(s));

  // Export Layout Snapshot as Image
  const downloadLayoutImage = () => {
    const canvas = canvasRef.current;
    if (!canvas || !currentClass) return;
    const ctx = canvas.getContext('2d');

    const cols = currentClass.cols;
    const rows = currentClass.rows;
    
    const cellWidth = 160;
    const cellHeight = 100;
    const padding = 30;
    const headerHeight = 90;
    const boardHeight = 40;

    canvas.width = cols * cellWidth + padding * 2;
    canvas.height = rows * cellHeight + padding * 3 + headerHeight + boardHeight;

    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#1E293B';
    ctx.fillRect(0, 0, canvas.width, headerHeight);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 22px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(currentClass.name, canvas.width / 2, 40);

    ctx.fillStyle = '#94A3B8';
    ctx.font = '14px sans-serif';
    ctx.fillText(`Mapa de Assentos - Gerado em: ${new Date().toLocaleDateString('pt-BR')}`, canvas.width / 2, 68);

    const boardY = headerHeight + 15;
    ctx.fillStyle = '#CBD5E1';
    ctx.fillRect(padding, boardY, canvas.width - padding * 2, boardHeight);
    ctx.fillStyle = '#334155';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText('QUADRO / LOUSA DA SALA', canvas.width / 2, boardY + 25);

    const startY = boardY + boardHeight + 25;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const slotIdx = r * cols + c;
        const x = padding + c * cellWidth + 8;
        const y = startY + r * cellHeight + 8;
        const w = cellWidth - 16;
        const h = cellHeight - 16;
        const studentName = currentClass.seating[slotIdx];

        ctx.fillStyle = studentName ? '#FFFFFF' : '#F1F5F9';
        ctx.shadowColor = 'rgba(0, 0, 0, 0.05)';
        ctx.shadowBlur = 6;
        ctx.shadowOffsetY = 2;
        
        ctx.lineWidth = 2;
        ctx.strokeStyle = studentName ? '#6366F1' : '#CBD5E1';
        
        ctx.beginPath();
        ctx.roundRect(x, y, w, h, 10);
        ctx.fill();
        ctx.stroke();

        ctx.shadowColor = 'transparent';

        ctx.fillStyle = '#94A3B8';
        ctx.font = '10px sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(`Mesa ${slotIdx + 1}`, x + 10, y + 20);

        if (studentName) {
          ctx.fillStyle = '#E0E7FF';
          ctx.beginPath();
          ctx.arc(x + 22, y + 48, 12, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#4338CA';
          ctx.font = 'bold 11px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(studentName.charAt(0).toUpperCase(), x + 22, y + 52);

          ctx.fillStyle = '#1E293B';
          ctx.font = 'bold 13px sans-serif';
          ctx.textAlign = 'left';
          
          let displayName = studentName;
          if (displayName.length > 14) {
            displayName = displayName.substring(0, 12) + '...';
          }
          ctx.fillText(displayName, x + 40, y + 52);
        } else {
          ctx.fillStyle = '#CBD5E1';
          ctx.font = 'italic 12px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('Vazio', x + w / 2, y + h / 2 + 5);
        }
      }
    }

    const imageURI = canvas.toDataURL('image/jpeg', 0.95);
    const link = document.createElement('a');
    link.download = `Mapa_de_Assentos_${currentClass.name.replace(/[^a-z0-9]/gi, '_')}.jpg`;
    link.href = imageURI;
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  // Toggle Attendance Status
  const toggleAttendance = (studentName) => {
    setAttendance(prev => ({
      ...prev,
      [studentName]: !prev[studentName]
    }));
  };

  // Export Attendance File (CSV)
  const handleExportAttendanceCSV = () => {
    if (!currentClass) return;

    let csvContent = `Data: ${attendanceDate}\nTurma: ${currentClass.name}\nTotal de Alunos: ${currentClass.students.length}\n\n`;
    csvContent += `Aluno;Status;Mesa Atribuida\n`;

    const deskMap = {};
    Object.entries(currentClass.seating).forEach(([slotIndex, name]) => {
      deskMap[name] = Number(slotIndex) + 1;
    });

    currentClass.students.forEach(student => {
      const isPresent = attendance[student] !== false;
      const statusText = isPresent ? 'Presente' : 'Ausente';
      const deskNum = deskMap[student] ? `Mesa ${deskMap[student]}` : 'Sem Mesa';
      csvContent += `"${student}";"${statusText}";"${deskNum}"\n`;
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `Chamada_${currentClass.name.replace(/[^a-z0-9]/gi, '_')}_${attendanceDate}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const totalStudentsCount = currentClass?.students.length || 0;
  const presentCount = Object.values(attendance).filter(val => val === true).length;
  const absentCount = totalStudentsCount - presentCount;

  return (
    <div className="h-screen w-screen bg-slate-100 text-slate-800 flex flex-col font-sans overflow-hidden">
      {/* Hidden Canvas & File Input */}
      <canvas ref={canvasRef} className="hidden" />
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileUpload} 
        accept=".json" 
        className="hidden" 
      />

      {/* COMPACT TOP HEADER */}
      <header className="bg-slate-900 text-white shrink-0 shadow-md border-b border-slate-800">
        <div className="px-4 h-14 flex items-center justify-between max-w-full">
          <div className="flex items-center space-x-3">
            <div className="bg-indigo-600 p-1.5 rounded-md text-white">
              <Layout className="w-4 h-4" />
            </div>
            <div>
              <h1 className="font-bold text-sm leading-tight">Teacher.dev Layout &amp; Attendance</h1>
              <p className="text-[10px] text-slate-400">100% Privado • Salve &amp; Carregue Localmente</p>
            </div>
          </div>

          {/* STEP NAVIGATION TABS */}
          <div className="flex space-x-1 text-xs font-semibold">
            <button
              onClick={() => setCurrentScreen('dashboard')}
              className={`px-3 py-1.5 rounded-md flex items-center space-x-1.5 transition ${
                currentScreen === 'dashboard'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>1. Turmas</span>
            </button>

            <button
              onClick={() => setCurrentScreen('seating')}
              className={`px-3 py-1.5 rounded-md flex items-center space-x-1.5 transition ${
                currentScreen === 'seating'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              <Grid className="w-3.5 h-3.5" />
              <span>2. Assentos</span>
            </button>

            <button
              onClick={() => setCurrentScreen('attendance')}
              className={`px-3 py-1.5 rounded-md flex items-center space-x-1.5 transition ${
                currentScreen === 'attendance'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              <CheckSquare className="w-3.5 h-3.5" />
              <span>3. Chamada</span>
            </button>
          </div>

          {/* Global Actions */}
          <div className="flex items-center space-x-2">
            <button
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center px-2.5 py-1 text-xs font-medium rounded bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition"
              title="Importar turma salva em JSON"
            >
              <Upload className="w-3.5 h-3.5 mr-1 text-indigo-400" />
              Importar JSON
            </button>
            <button
              onClick={handleExportClassJSON}
              className="inline-flex items-center px-2.5 py-1 text-xs font-medium rounded bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition"
              title="Exportar turma para arquivo JSON"
            >
              <Download className="w-3.5 h-3.5 mr-1 text-emerald-400" />
              Exportar JSON
            </button>
          </div>
        </div>
      </header>

      {/* MAIN VIEW CONTAINER - SINGLE SCREEN NO-SCROLL */}
      <main className="flex-1 p-3 overflow-hidden flex flex-col">
        
        {/* ================= SCREEN 1: DASHBOARD & TURMAS ================= */}
        {currentScreen === 'dashboard' && (
          <div className="h-full flex flex-col space-y-3">
            
            {/* Top Toolbar */}
            <div className="bg-white p-3 rounded-lg border border-slate-200 shadow-xs flex items-center justify-between shrink-0">
              <div className="flex items-center space-x-3">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Turma Ativa:</span>
                <select
                  value={selectedClassId}
                  onChange={(e) => setSelectedClassId(e.target.value)}
                  className="bg-slate-50 border border-slate-300 text-slate-800 font-bold text-sm rounded-md px-3 py-1.5 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                >
                  {classes.map(c => (
                    <option key={c.id} value={c.id}>{c.name} ({c.students.length} alunos)</option>
                  ))}
                </select>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setShowCreateModal(true)}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-xs px-3.5 py-1.5 rounded-md flex items-center shadow-xs transition"
                >
                  <PlusCircle className="w-3.5 h-3.5 mr-1.5" />
                  Criar Nova Turma
                </button>

                <button
                  onClick={() => setCurrentScreen('seating')}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-xs px-3.5 py-1.5 rounded-md flex items-center shadow-xs transition"
                >
                  Organizar Assentos
                  <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
                </button>
              </div>
            </div>

            {/* Content Area: Class Details & Roster */}
            <div className="flex-1 bg-white rounded-lg border border-slate-200 shadow-xs p-4 flex flex-col overflow-hidden">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 shrink-0">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">{currentClass?.name}</h2>
                  <p className="text-xs text-slate-500">
                    Grade de {currentClass?.rows} linhas × {currentClass?.cols} colunas ({currentClass ? currentClass.rows * currentClass.cols : 0} assentos totais)
                  </p>
                </div>
                <span className="text-xs font-bold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-md">
                  {currentClass?.students.length} Alunos Cadastrados
                </span>
              </div>

              {/* Scrollable Roster Grid (fits inside screen) */}
              <div className="flex-1 overflow-y-auto mt-3 pr-1">
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2">
                  {currentClass?.students.map((student, idx) => (
                    <div 
                      key={idx}
                      className="bg-slate-50 border border-slate-200 rounded-md p-2 flex items-center text-xs font-medium text-slate-700 truncate"
                    >
                      <span className="w-5 h-5 rounded bg-indigo-100 text-indigo-700 font-bold text-[10px] flex items-center justify-center mr-2 shrink-0">
                        {idx + 1}
                      </span>
                      <span className="truncate">{student}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

          </div>
        )}

        {/* ================= SCREEN 2: SEATING CHART & LAYOUT EDITOR ================= */}
        {currentScreen === 'seating' && currentClass && (
          <div className="h-full flex flex-col space-y-2 overflow-hidden">
            
            {/* Compact Header Bar */}
            <div className="bg-white px-3 py-2 rounded-lg border border-slate-200 shadow-xs flex items-center justify-between shrink-0">
              <div className="flex items-center space-x-2">
                <h2 className="text-sm font-bold text-slate-900">{currentClass.name}</h2>
                <span className="text-xs text-slate-400">| Layout da Sala</span>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={handleRandomizeSeating}
                  className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold px-2.5 py-1.5 rounded border border-indigo-200 flex items-center transition"
                >
                  <Shuffle className="w-3.5 h-3.5 mr-1" />
                  Randomizar Lugares
                </button>

                <button
                  onClick={handleClearSeating}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-semibold px-2.5 py-1.5 rounded border border-slate-300 flex items-center transition"
                >
                  <RotateCcw className="w-3.5 h-3.5 mr-1" />
                  Esvaziar
                </button>

                <button
                  onClick={downloadLayoutImage}
                  className="bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold px-2.5 py-1.5 rounded flex items-center transition"
                >
                  <Download className="w-3.5 h-3.5 mr-1 text-emerald-400" />
                  Baixar Imagem (JPEG)
                </button>

                <button
                  onClick={() => setCurrentScreen('attendance')}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-3 py-1.5 rounded flex items-center shadow-xs transition"
                >
                  Fazer Chamada
                  <ArrowRight className="w-3.5 h-3.5 ml-1" />
                </button>
              </div>
            </div>

            {/* Split Grid View (Fits Screen Height) */}
            <div className="flex-1 grid grid-cols-1 lg:grid-cols-4 gap-3 overflow-hidden">
              
              {/* Classroom Layout Grid */}
              <div className="lg:col-span-3 bg-white p-3 rounded-lg border border-slate-200 shadow-xs flex flex-col overflow-hidden">
                <div className="w-full bg-slate-700 text-slate-200 text-[11px] font-bold uppercase tracking-widest text-center py-1.5 rounded mb-3 shrink-0">
                  LOUSA / QUADRO DA SALA
                </div>

                {/* Auto-fitting Desk Grid */}
                <div className="flex-1 overflow-auto p-1">
                  <div 
                    className="grid gap-2 h-full"
                    style={{
                      gridTemplateColumns: `repeat(${currentClass.cols}, minmax(110px, 1fr))`,
                      gridTemplateRows: `repeat(${currentClass.rows}, minmax(70px, 1fr))`
                    }}
                  >
                    {Array.from({ length: currentClass.rows * currentClass.cols }).map((_, slotIdx) => {
                      const studentName = currentClass.seating[slotIdx];
                      const isSelected = selectedStudentToPlace && !studentName;

                      return (
                        <div
                          key={slotIdx}
                          onDragOver={(e) => e.preventDefault()}
                          onDrop={(e) => {
                            e.preventDefault();
                            if (draggedStudent) {
                              assignStudentToSlot(slotIdx, draggedStudent);
                              setDraggedStudent(null);
                            }
                          }}
                          onClick={() => {
                            if (selectedStudentToPlace) {
                              assignStudentToSlot(slotIdx, selectedStudentToPlace);
                            }
                          }}
                          className={`rounded-lg border-2 p-2 flex flex-col justify-between transition cursor-pointer select-none relative ${
                            studentName 
                              ? 'bg-indigo-50/80 border-indigo-400 text-indigo-900 shadow-xs hover:border-indigo-600' 
                              : isSelected
                              ? 'bg-amber-50 border-amber-400 border-dashed animate-pulse'
                              : 'bg-slate-50 border-dashed border-slate-300 hover:border-slate-400 text-slate-400'
                          }`}
                        >
                          <div className="flex items-center justify-between text-[9px] font-bold text-slate-400 uppercase">
                            <span>Mesa {slotIdx + 1}</span>
                            {studentName && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  assignStudentToSlot(slotIdx, null);
                                }}
                                className="hover:text-red-600 transition"
                              >
                                <UserX className="w-3 h-3" />
                              </button>
                            )}
                          </div>

                          {studentName ? (
                            <div 
                              draggable
                              onDragStart={() => setDraggedStudent(studentName)}
                              className="flex items-center space-x-1.5 bg-white p-1 rounded border border-indigo-200 shadow-xs cursor-grab active:cursor-grabbing"
                            >
                              <div className="w-5 h-5 rounded-full bg-indigo-600 text-white font-bold text-[10px] flex items-center justify-center shrink-0">
                                {studentName.charAt(0).toUpperCase()}
                              </div>
                              <span className="text-xs font-bold text-slate-800 truncate">
                                {studentName}
                              </span>
                            </div>
                          ) : (
                            <div className="flex items-center justify-center text-[11px] text-slate-400 italic">
                              {selectedStudentToPlace ? 'Alocar' : 'Vazio'}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Unseated Students Sidebar */}
              <div className="bg-white p-3 rounded-lg border border-slate-200 shadow-xs flex flex-col overflow-hidden">
                <h3 className="font-bold text-slate-800 text-xs mb-1 flex items-center shrink-0">
                  <Users className="w-3.5 h-3.5 text-indigo-600 mr-1.5" />
                  Sem Mesa ({unseatedStudents.length})
                </h3>
                <p className="text-[10px] text-slate-400 mb-2 shrink-0">
                  Arraste ou clique para selecionar.
                </p>

                <div className="flex-1 overflow-y-auto space-y-1.5 pr-1">
                  {unseatedStudents.length === 0 ? (
                    <div className="p-3 text-center text-xs text-slate-400 bg-slate-50 rounded border border-dashed">
                      Todos alocados!
                    </div>
                  ) : (
                    unseatedStudents.map((student, idx) => {
                      const isSelected = selectedStudentToPlace === student;
                      return (
                        <div
                          key={idx}
                          draggable
                          onDragStart={() => setDraggedStudent(student)}
                          onClick={() => setSelectedStudentToPlace(isSelected ? null : student)}
                          className={`p-2 rounded border text-xs font-medium flex items-center justify-between cursor-pointer transition ${
                            isSelected
                              ? 'bg-indigo-600 text-white border-indigo-600'
                              : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-indigo-300'
                          }`}
                        >
                          <span className="truncate">{student}</span>
                          {isSelected && <Check className="w-3.5 h-3.5 shrink-0" />}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

            </div>
          </div>
        )}

        {/* ================= SCREEN 3: INTERACTIVE ATTENDANCE TRACKER ================= */}
        {currentScreen === 'attendance' && currentClass && (
          <div className="h-full flex flex-col space-y-2 overflow-hidden">
            
            {/* Header Controls */}
            <div className="bg-white px-3 py-2 rounded-lg border border-slate-200 shadow-xs flex items-center justify-between shrink-0">
              <div className="flex items-center space-x-3">
                <h2 className="text-sm font-bold text-slate-900">{currentClass.name}</h2>
                <div className="flex items-center space-x-1.5 bg-slate-100 px-2 py-1 rounded border border-slate-200">
                  <Calendar className="w-3.5 h-3.5 text-slate-500" />
                  <input
                    type="date"
                    value={attendanceDate}
                    onChange={(e) => setAttendanceDate(e.target.value)}
                    className="bg-transparent text-xs font-semibold text-slate-700 focus:outline-none"
                  />
                </div>
              </div>

              {/* Counters & Download */}
              <div className="flex items-center space-x-3">
                <div className="flex items-center space-x-2 text-xs font-bold px-2.5 py-1 bg-slate-50 rounded border border-slate-200">
                  <span className="text-emerald-600">Presentes: {presentCount}</span>
                  <span className="text-slate-300">|</span>
                  <span className="text-red-500">Ausentes: {absentCount}</span>
                </div>

                <button
                  onClick={handleExportAttendanceCSV}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-3 py-1.5 rounded flex items-center shadow-xs transition"
                >
                  <Download className="w-3.5 h-3.5 mr-1" />
                  Baixar Relatório (CSV)
                </button>
              </div>
            </div>

            {/* Attendance Interactive Grid */}
            <div className="flex-1 bg-white p-3 rounded-lg border border-slate-200 shadow-xs flex flex-col overflow-hidden">
              <div className="w-full bg-slate-800 text-slate-200 text-[11px] font-bold uppercase tracking-widest text-center py-1.5 rounded mb-3 shrink-0">
                Lousa da Sala (Clique no aluno para alternar Presença)
              </div>

              <div className="flex-1 overflow-auto p-1">
                <div 
                  className="grid gap-2 h-full"
                  style={{
                    gridTemplateColumns: `repeat(${currentClass.cols}, minmax(110px, 1fr))`,
                    gridTemplateRows: `repeat(${currentClass.rows}, minmax(70px, 1fr))`
                  }}
                >
                  {Array.from({ length: currentClass.rows * currentClass.cols }).map((_, slotIdx) => {
                    const studentName = currentClass.seating[slotIdx];
                    const isPresent = studentName ? attendance[studentName] !== false : null;

                    if (!studentName) {
                      return (
                        <div key={slotIdx} className="rounded-lg border border-dashed border-slate-200 bg-slate-50/50 flex items-center justify-center text-[10px] text-slate-300 italic">
                          Mesa Vazia
                        </div>
                      );
                    }

                    return (
                      <div
                        key={slotIdx}
                        onClick={() => toggleAttendance(studentName)}
                        className={`rounded-lg border-2 p-2 flex flex-col justify-between transition cursor-pointer select-none relative ${
                          isPresent
                            ? 'bg-white border-emerald-500 text-slate-900 shadow-xs'
                            : 'bg-slate-100 border-red-300 text-slate-400 opacity-40 border-dashed'
                        }`}
                      >
                        <div className="flex items-center justify-between text-[9px] font-bold text-slate-400">
                          <span>Mesa {slotIdx + 1}</span>
                          <span className={`w-2 h-2 rounded-full ${isPresent ? 'bg-emerald-500' : 'bg-red-500'}`} />
                        </div>

                        <div className="flex items-center space-x-1.5 my-auto">
                          <div className={`w-6 h-6 rounded-full font-bold text-[10px] flex items-center justify-center shrink-0 ${
                            isPresent ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-500'
                          }`}>
                            {studentName.charAt(0).toUpperCase()}
                          </div>
                          <div className="truncate">
                            <span className={`text-xs font-bold block truncate ${isPresent ? 'text-slate-900' : 'text-slate-500 line-through'}`}>
                              {studentName}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

          </div>
        )}

      </main>

      {/* ================= MODAL: CREATE NEW CLASS ================= */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl border border-slate-200 max-w-md w-full p-5 space-y-4">
            <div className="flex items-center justify-between border-b pb-2">
              <h3 className="font-bold text-slate-900 text-sm flex items-center">
                <PlusCircle className="w-4 h-4 text-indigo-600 mr-1.5" />
                Criar Nova Turma
              </h3>
              <button 
                onClick={() => setShowCreateModal(false)}
                className="text-slate-400 hover:text-slate-600 font-bold text-lg leading-none"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleCreateClass} className="space-y-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                  Nome da Turma
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Level T6 - Seg/Qua"
                  value={classNameInput}
                  onChange={(e) => setClassNameInput(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-md p-2 text-xs text-slate-800 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                    Linhas (1-10)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={rowsInput}
                    onChange={(e) => setRowsInput(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-md p-2 text-xs text-slate-800 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                    Colunas (1-10)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={colsInput}
                    onChange={(e) => setColsInput(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-md p-2 text-xs text-slate-800 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                  Lista de Alunos (Um por linha)
                </label>
                <textarea
                  rows="4"
                  placeholder="Ana Silva&#10;Bruno Santos&#10;Carla Oliveira"
                  value={studentsInput}
                  onChange={(e) => setStudentsInput(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-md p-2 text-xs text-slate-800 focus:ring-2 focus:ring-indigo-500 focus:outline-none font-mono"
                />
              </div>

              <div className="flex items-center justify-end space-x-2 pt-2 border-t">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-3 py-1.5 text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded transition"
                >
                  Salvar Turma
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}