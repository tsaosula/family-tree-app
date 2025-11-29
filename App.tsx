
import React, { useState, useCallback, useMemo, useEffect, useRef } from 'react';
import TreeVisualization from './components/TreeVisualization';
import MemberDetailModal from './components/MemberDetailModal';
import FamilyChat from './components/FamilyChat';
import CollaborationModal from './components/CollaborationModal';
import { FamilyMember, Gender } from './types';
import { Users, Search, Plus, BookOpen, Database, Layout, ArrowRightLeft, ArrowUpDown, Download, Upload, FileSpreadsheet, FolderOpen, Save as SaveIcon, Table as TableIcon, Network, Trash2, AlertCircle, Filter, FileJson, RotateCcw } from 'lucide-react';

// Initial Data in CSV Format
// Header: Name,SpouseName,Father,Mother,Generation,CourtesyName,Notes,Photo
const INITIAL_DATA_CSV = `Name,SpouseName,Father,Mother,Generation,CourtesyName,Notes,Photo
曹德秀,,,,11,元,,
曹來秀,,,,11,元,,
曹光秀,魏屘,,,11,元,,
曹接萬,徐燕,曹光秀,魏屘,12,興,,
簡石南,,,,12,興,,
曹技傳,,曹接萬,徐燕,13,天,,
曹田塗,邱双,曹接萬,徐燕,13,天,,
曹送,石阿X,曹接萬,徐燕,13,天,,
曹緞,呂x貴,曹接萬,徐燕,13,天,,
曹春,陳,曹接萬,徐燕,13,天,,
曹惜,魏x山,曹接萬,徐燕,13,天,,
曹丁明,,曹接萬,徐燕,13,天,據曹振芳說出家,
曹丁波,簡阿母/黃笑,曹接萬,徐燕,13,天,,
曹鎮海,東口操,曹丁波,簡阿母,14,賜,,
曹欽源,魏淑昭,曹丁波,簡阿母,14,賜,,
曹坤地,林素娥,曹丁波,簡阿母,14,賜,,
曹培昌,尤梅,曹丁波,簡阿母,14,賜,,
曹成金,陳昭子,曹丁波,簡阿母,14,賜,,
曹澤隆,陳蕙蘭,曹丁波,簡阿母,14,賜,,
曹參,呂其亭,曹丁波,,14,賜,,
曹國棟,,曹丁波,,14,賜,兒時歿,
曹綢,陳秋霖,曹丁波,,14,賜,,
曹有,簡春文,曹丁波,,14,賜,,
曹滿,劉永麟,曹丁波,,14,賜,,
曹甜,黃登土,曹丁波,,14,賜,,
曹振芳,林玉惠,曹田塗,邱双,14,賜,,
曹碧榕,賴麵,曹田塗,邱双,14,賜,,
曹惠美,王坤明,曹田塗,邱双,14,賜,,
曹賜讓,,曹田塗,邱双,14,賜,,
曹賜福,,曹田塗,邱双,14,賜,小時候夭折,
曹耀東,呂左,曹田塗,邱双,14,賜,,
曹素雲,徐明輝,曹田塗,邱双,14,賜,,
簡耀宗,,need to ask,,,,
簡XX,,need to ask,,,,
曹亮吉,蔡惠美,曹欽源,魏淑昭,15,,,
曹郁芬,林榮耀,曹欽源,魏淑昭,15,,,
曹善均,,曹欽源,魏淑昭,15,,,
曹恆平,呂秀美,曹欽源,魏淑昭,15,,,
曹永祥,,曹欽源,魏淑昭,15,,,
曹理英,,曹欽源,魏淑昭,15,,,
曹慧玲,張清溪,曹欽源,魏淑昭,15,,,
東口治洋,,曹鎮海,東口操,15,,,
東口  X,,曹鎮海,東口操,15,,兒歿於滿洲,
曹豐志,邱淑靜,曹培昌,尤梅,15,,,
曹青志,鍾福妹,曹培昌,尤梅,15,,,
李清香,陳丕仁,曹培昌,尤梅,15,,"原姓曹,因故改成李",
曹昭志,,曹培昌,尤梅,15,,,
曹味珍,黃天縉,曹培昌,尤梅,15,,,
曹得志,唐梅子,曹培昌,尤梅,15,,,
曹春絹,林明志,曹培昌,尤梅,15,,,
曹詩寬,郭慧美,曹坤地,林素娥,15,,,
曹東生,李淑真,曹坤地,林素娥,15,,,
曹梨花,,曹坤地,林素娥,15,,,
曹南軒,蔡淑美,曹坤地,林素娥,15,,,
曹青雪,林丕舜,曹坤地,林素娥,15,,,
曹秀鶴,楊時清,曹坤地,林素娥,15,,,
曹曉民,劉芳菁,曹成金,陳昭子,15,,,
曹淑美,翁仁鴻,曹成金,陳昭子,15,,,
曹承義,王瑞佳,曹成金,陳昭子,15,,,
曹美妍,陳鐵宗,曹成金,陳昭子,15,,,
曹英逸,呂彬,曹澤隆,陳蕙蘭,15,,,
曹榮信,,曹澤隆,陳蕙蘭,15,,,
曹嘉峰,王碧雲,曹澤隆,陳蕙蘭,15,,,
曹志芬,顧大緯,曹澤隆,陳蕙蘭,15,,,
曹淑秋,許德明,曹碧榕,賴麵,15,,,
曹永功,謝寶玉,曹碧榕,賴麵,15,,,
曹純香,王錫琪,曹碧榕,賴麵,15,,,
曹純貞,黃玉和,曹碧榕,賴麵,15,,,
曹鳳英,彭瑞勳,曹碧榕,賴麵,15,,,
曹翠峰,張清郎,曹碧榕,賴麵,15,,,
曹鳳珠,,曹碧榕,賴麵,15,,,
曹陸英,,曹碧榕,賴麵,15,,,
曹永煌,楊華菁,曹賜讓,林玉惠,15,,因賜讓歿時膝下無子故曹振芳過繼曹永煌為其弟賜讓之子,
曹永修,陳麗玉,曹振芳,林玉惠,15,,,
曹芬薰,王忠正,曹振芳,林玉惠,15,,,
曹芬卿,邵東燊,曹振芳,林玉惠,15,,,
曹芬峯,謝錦宗,曹振芳,林玉惠,15,,,
曹永和,湯玟嬌,曹耀東,呂左,15,,,
曹永輝,羅桂玉,曹耀東,呂左,15,,,
曹怜芳,邱瑞賢,曹耀東,呂左,15,,,
曹慧淑,陳文慶,曹耀東,呂左,15,,,
簡文憲,,簡耀宗,,15,,,
簡文豐,汪官玫,簡耀宗,,15,,,
陳福全,,,曹綢,15,,,
陳福興,李桂蘭,,曹綢,15,,,
陳美華,,,曹綢,15,,,
曹儷馨,,曹東生,李淑真,16,,,
曹祐嘉,楊曉明,曹東生,李淑真,16,,,
曹家榕,,曹南軒,蔡淑美,16,,,
曹祐誠,,曹南軒,蔡淑美,16,,,
曹芳瑜,,曹詩寬,郭慧美,16,,,
曹家瑜,,曹詩寬,郭慧美,16,,,
曹衡睿,,曹曉民,劉芳菁,16,,,
曹宜婷,岑浩明,曹曉民,劉芳菁,16,,,
曹婉晴,,曹承義,王彩緞,16,,,
曹瑞玉,,曹承義,王彩緞,16,,,
曹玲玉,,曹承義,王彩緞,16,,,
曹昌廉,謝雅婷,曹永功,謝寶玉,16,,,
曹文茹,飯塚智久,曹永功,謝寶玉,16,,,
曹文治,劉邦平,曹永功,謝寶玉,16,,,
曹洛薇,藍品畯,曹永修,陳麗玉,16,,,
曹靄琳,,曹永修,陳麗玉,16,,,
曹蓓怡,,曹永修,陳麗玉,16,,,
曹智維,池宜潔,曹永煌,楊華菁,16,,,
曹智暉,,曹永煌,楊華菁,16,,,
曹心怡,,曹永輝,羅桂玉,16,,,
曹祐郡,鍾研佳,曹永輝,羅桂玉,16,,,
曹靜宜,,曹永和,湯玟嬌,16,,,
曹梓毅,,曹永和,湯玟嬌,16,,,
簡達倫,,簡文憲,,16,,,
曹睿洋,,曹祐郡,鍾研佳,17,,,
曹睿恩,,曹祐郡,鍾研佳,17,,,
曹文遠,,曹智維,池宜潔,17,,,
曹芷晴,,曹智維,池宜潔,17,,,
曹霈霖,,藍品畯,曹洛薇,17,,,
藍霈宸,,藍品畯,曹洛薇,17,,,
曹安禹,,曹昌廉,謝雅婷,17,,,
曹植堯,,曹昌廉,謝雅婷,17,,,
曹可湯,,曹昌廉,謝雅婷,17,,,
岑民正,,岑浩明,曹宜婷,17,,,
岑恩琪,,岑浩明,曹宜婷,17,,,
曹予芮,,曹祐郡,鍾研佳,17,,,
曹予菲,,曹祐郡,鍾研佳,17,,,
`;

const ROOT_ID = 'virtual_root';
const STORAGE_KEY = 'family_tree_local_v1';

/**
 * Robust CSV Parsing Function
 * Handles commas inside quoted strings (e.g. "Smith, John")
 */
const parseCSVLine = (line: string): string[] => {
    const result = [];
    let current = '';
    let inQuotes = false;
    
    for (let i = 0; i < line.length; i++) {
        const char = line[i];
        if (char === '"') {
            if (inQuotes && line[i + 1] === '"') {
                // Double quote inside quotes -> single quote
                current += '"';
                i++; 
            } else {
                inQuotes = !inQuotes;
            }
        } else if (char === ',' && !inQuotes) {
            result.push(current);
            current = '';
        } else {
            current += char;
        }
    }
    result.push(current);
    return result;
};

/**
 * CSV Generation Helper
 * Escapes fields containing commas or quotes
 */
const toCSVField = (field: string | number | undefined): string => {
    if (field === undefined || field === null) return '';
    const stringField = String(field);
    if (stringField.includes(',') || stringField.includes('"') || stringField.includes('\n')) {
        return `"${stringField.replace(/"/g, '""')}"`;
    }
    return stringField;
};

// Parsing Logic (Updated for CSV)
const parseGenealogyData = (csvData: string): FamilyMember[] => {
  if (!csvData || !csvData.trim()) {
      throw new Error("檔案內容為空，請確認檔案是否正確。");
  }

  const lines = csvData.trim().split('\n');
  const tempMap = new Map<string, FamilyMember & { fatherName?: string, motherName?: string }>();
  const members: (FamilyMember & { fatherName?: string, motherName?: string })[] = [];

  // 1. Create a Hidden Root Node to connect top-level siblings
  const virtualRoot: FamilyMember = {
    id: ROOT_ID,
    name: 'ROOT',
    gender: Gender.Other,
    biography: 'Hidden Root',
    generation: 0 // Default generation for root
  };
  members.push(virtualRoot);

  // Skip header row if present
  let startIndex = 0;
  if (lines[0].toLowerCase().startsWith('name')) {
      startIndex = 1;
  }

  let validRowsCount = 0;

  for (let index = startIndex; index < lines.length; index++) {
    const line = lines[index];
    if (!line.trim()) continue;
    
    // Parse CSV line
    const parts = parseCSVLine(line);
    
    // Header: Name, SpouseName, Father, Mother, Generation, CourtesyName, Notes, Photo
    const name = parts[0]?.trim();
    
    // Validation: Name is required
    if (!name) {
        if (line.replace(/,/g, '').trim().length > 0) {
            console.warn(`Row ${index + 1} skipped: Missing essential 'Name' field.`);
        }
        continue;
    }

    const spouseName = parts[1]?.trim() !== 'need to ask' ? parts[1]?.trim() : undefined;
    const fatherName = parts[2]?.trim() !== 'need to ask' ? parts[2]?.trim() : undefined;
    const motherName = parts[3]?.trim() !== 'need to ask' ? parts[3]?.trim() : undefined;
    
    let generation: number | undefined = undefined;
    try {
      const genStr = parts[4]?.trim();
      if (genStr) generation = parseInt(genStr);
    } catch (e) {}

    const courtesyName = parts[5]?.trim();
    const note = parts[6]?.trim() || '';
    const photoUrl = parts[7]?.trim() || undefined;

    // ID is index based for the CSV row (ensures order matters)
    const id = index.toString(); 

    const member: FamilyMember & { fatherName?: string, motherName?: string } = {
      id,
      name,
      gender: Gender.Other, 
      biography: note,
      spouseName: spouseName,
      fatherName: fatherName,
      motherName: motherName,
      generation: generation,
      courtesyName: courtesyName,
      photoUrl: photoUrl
    };

    tempMap.set(name, member);
    members.push(member);
    validRowsCount++;
  }

  if (validRowsCount === 0) {
      throw new Error("無法解析族譜資料：找不到有效的成員資料。");
  }

  // Resolve Parent IDs
  members.forEach(member => {
    if (member.id === ROOT_ID) return;

    if (member.fatherName) {
      const father = tempMap.get(member.fatherName);
      if (father) {
          member.fatherId = father.id;
      }
    } else {
       member.fatherId = ROOT_ID;
    }

    if (member.motherName && !member.motherId) {
        const mother = tempMap.get(member.motherName);
        if (mother) member.motherId = mother.id;
    }
  });

  return members;
};

const App: React.FC = () => {
  const [familyMembers, setFamilyMembers] = useState<FamilyMember[]>([]);
  const [selectedMemberId, setSelectedMemberId] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCollabOpen, setIsCollabOpen] = useState(false); // New Collab Modal State
  const [searchTerm, setSearchTerm] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [layoutDirection, setLayoutDirection] = useState<'horizontal' | 'vertical'>('horizontal');
  const [viewMode, setViewMode] = useState<'chart' | 'grid'>('chart');
  const [isDataLoaded, setIsDataLoaded] = useState(false);
  
  // File System State
  const [fileHandle, setFileHandle] = useState<any>(null); // FileSystemFileHandle
  const [fileName, setFileName] = useState<string | null>(null);
  const [fileType, setFileType] = useState<'json' | 'csv'>('csv');
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Generation Filter State
  const [minGeneration, setMinGeneration] = useState<number>(0);
  const [availableGenerations, setAvailableGenerations] = useState<number[]>([]);

  // Initialize Data (Load from LocalStorage or Fallback)
  useEffect(() => {
    // 1. Try Local Storage
    const localData = localStorage.getItem(STORAGE_KEY);
    if (localData) {
        try {
            const parsed = JSON.parse(localData);
            if (Array.isArray(parsed) && parsed.length > 0) {
                 setFamilyMembers(parsed);
                 setIsDataLoaded(true);
                 console.log("Loaded data from local storage");
                 return;
            }
        } catch(e) {
            console.error("Local storage parse error", e);
        }
    }

    // 2. Fallback to Initial CSV
    try {
        const parsed = parseGenealogyData(INITIAL_DATA_CSV);
        setFamilyMembers(parsed);
        setIsDataLoaded(true);
    } catch (e) {
        console.error("Initial data parse error:", e);
    }
  }, []);

  // Auto-save to LocalStorage
  useEffect(() => {
    if (isDataLoaded && familyMembers.length > 0) {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(familyMembers));
        } catch (e) {
            console.warn("Could not save to local storage (quota likely exceeded):", e);
        }
    }
  }, [familyMembers, isDataLoaded]);

  // Update available generations when members change
  useEffect(() => {
      const generations = familyMembers
          .map(m => m.generation)
          .filter((g): g is number => g !== undefined && g > 0)
          .filter((value, index, self) => self.indexOf(value) === index)
          .sort((a, b) => a - b);
      
      setAvailableGenerations(generations);
      if (generations.length > 0 && minGeneration === 0) {
          setMinGeneration(generations[0]);
      }
  }, [familyMembers]);

  // Derived state
  const selectedMember = useMemo(() => 
    familyMembers.find(m => m.id === selectedMemberId) || null, 
  [familyMembers, selectedMemberId]);

  const filteredMembers = useMemo(() => 
    familyMembers.filter(m => {
        if (m.id === ROOT_ID) return true; // Always include root
        
        if (m.generation !== undefined && m.generation < minGeneration) {
            return false;
        }

        const term = searchTerm.toLowerCase().trim();
        if (!term) return true;

        const normalizedTerm = term.replace(/\s+/g, '');
        const normalize = (str: string | undefined) => (str || '').toLowerCase().replace(/\s+/g, '');

        return (
            normalize(m.name).includes(normalizedTerm) || 
            normalize(m.courtesyName).includes(normalizedTerm) ||
            normalize(m.spouseName).includes(normalizedTerm) ||
            normalize(m.fatherName).includes(normalizedTerm) ||
            normalize(m.motherName).includes(normalizedTerm) ||
            normalize(m.biography).includes(normalizedTerm)
        );
    }),
  [familyMembers, searchTerm, minGeneration]);

  // Handlers
  const handleSelectMember = useCallback((id: string) => {
    if (id === ROOT_ID) return;
    setSelectedMemberId(id);
    setIsModalOpen(true);
  }, []);

  // Update Member with Logic to maintain Name references
  const updateMemberAndCascade = (updatedMember: FamilyMember) => {
      setFamilyMembers(prev => {
          const oldMember = prev.find(m => m.id === updatedMember.id);
          if (!oldMember) return prev;

          const isNameChanged = oldMember.name !== updatedMember.name;
          
          return prev.map(m => {
              if (m.id === updatedMember.id) {
                  return updatedMember;
              }
              if (isNameChanged) {
                  if (m.fatherId === updatedMember.id) {
                      return { ...m, fatherName: updatedMember.name };
                  }
                  if (m.motherId === updatedMember.id) {
                      return { ...m, motherName: updatedMember.name };
                  }
              }
              return m;
          });
      });
  };

  const handleSaveMember = (updatedMember: FamilyMember) => {
    updateMemberAndCascade(updatedMember);
    setIsModalOpen(false);
  };
  
  const handleDeleteMember = (id: string) => {
      setFamilyMembers(prev => prev.filter(m => m.id !== id));
      setIsModalOpen(false);
      setSelectedMemberId(null);
  };

  const handleAddMember = () => {
    const newId = (Math.random() * 10000).toFixed(0);
    const newMember: FamilyMember = {
      id: newId,
      name: '新成員',
      gender: Gender.Male,
      birthDate: '',
      generation: selectedMember?.generation ? selectedMember.generation + 1 : undefined
    };
    
    if (selectedMemberId) {
        newMember.fatherId = selectedMemberId; 
        const father = familyMembers.find(m => m.id === selectedMemberId);
        if (father) newMember.fatherName = father.name;
    } else {
        newMember.fatherId = ROOT_ID;
    }
    
    setFamilyMembers(prev => [...prev, newMember]);
    setSelectedMemberId(newId);
    
    if (viewMode === 'chart') {
        setIsModalOpen(true);
    }
  };

  const handleResetData = () => {
    if (confirm("確定要重置所有資料嗎？您未匯出的變更將會遺失。")) {
        try {
            localStorage.removeItem(STORAGE_KEY);
            const parsed = parseGenealogyData(INITIAL_DATA_CSV);
            setFamilyMembers(parsed);
            setFileName(null);
            setFileHandle(null);
            setFileType('csv');
            alert("資料已重置為預設值。");
        } catch (e) {
            console.error(e);
        }
    }
  };

  const toggleLayout = () => {
      setLayoutDirection(prev => prev === 'horizontal' ? 'vertical' : 'horizontal');
  };

  const toggleViewMode = () => {
      setViewMode(prev => prev === 'chart' ? 'grid' : 'chart');
  };

  // -------------------------------------------------------------------------
  // Grid Editing Handlers
  // -------------------------------------------------------------------------
  const handleGridChange = (id: string, field: keyof FamilyMember | 'fatherName' | 'motherName', value: string) => {
      if (field === 'name') {
           const member = familyMembers.find(m => m.id === id);
           if (member) {
               updateMemberAndCascade({ ...member, name: value });
           }
           return;
      }

      setFamilyMembers(prev => prev.map(m => {
          if (m.id !== id) return m;

          const updated = { ...m, [field]: value };
          
          if (field === 'fatherName') {
              const father = prev.find(p => p.name === value && p.id !== ROOT_ID);
              updated.fatherId = father ? father.id : (value ? undefined : ROOT_ID);
          }
          if (field === 'motherName') {
              const mother = prev.find(p => p.name === value && p.id !== ROOT_ID);
              updated.motherId = mother ? mother.id : undefined;
          }
          
          return updated;
      }));
  };

  // -------------------------------------------------------------------------
  // CSV & File System Operations
  // -------------------------------------------------------------------------

  // Helper to generate the CSV string from current state (Exports Text Data Only)
  const generateCSVContent = (members: FamilyMember[], includePhotos = false): string => {
      const header = ['Name', 'SpouseName', 'Father', 'Mother', 'Generation', 'CourtesyName', 'Notes', 'Photo'].join(',');
      const rows = members
        .filter(m => m.id !== ROOT_ID)
        .map(m => {
            const father = members.find(f => f.id === m.fatherId);
            const mother = members.find(mo => mo.id === m.motherId);
            
            const fatherName = father ? father.name : (m.fatherName || '');
            const motherName = mother ? mother.name : (m.motherName || '');
            
            // Check if Photo URL is too long for CSV (approx > 32k chars)
            // If it is, and we are forcing CSV, we might strip it or let it break (user choice)
            // Default behavior: Include it, but users should prefer JSON
            let photoField = m.photoUrl;
            if (!includePhotos && photoField && photoField.length > 1000) {
                photoField = ''; // Strip photos for lightweight Excel export
            }

            return [
                m.name,
                m.spouseName,
                fatherName,
                motherName,
                m.generation,
                m.courtesyName,
                m.biography,
                photoField
            ].map(toCSVField).join(',');
        });

      return [header, ...rows].join('\n');
  };

  // 1. OPEN FILE (Supports .json and .csv)
  const handleOpenFile = async () => {
    if ('showOpenFilePicker' in window) {
      try {
        // @ts-ignore
        const [handle] = await window.showOpenFilePicker({
          types: [
            { description: 'Family Project (JSON)', accept: { 'application/json': ['.json'] } },
            { description: 'CSV Data (Excel)', accept: { 'text/csv': ['.csv'] } },
          ],
          multiple: false
        });

        const file = await handle.getFile();
        const content = await file.text();
        
        try {
            if (file.name.endsWith('.json')) {
                const json = JSON.parse(content);
                // Validate basic structure
                if (Array.isArray(json)) {
                    setFamilyMembers(json);
                    setFileType('json');
                } else {
                    throw new Error("JSON 格式錯誤：應為陣列格式");
                }
            } else {
                const newMembers = parseGenealogyData(content);
                setFamilyMembers(newMembers);
                setFileType('csv');
            }
            
            setFileHandle(handle);
            setFileName(file.name);
            alert(`已開啟檔案: ${file.name}`);
        } catch (e: any) {
            alert(e.message || '檔案解析失敗');
            console.error(e);
        }
      } catch (err: any) {
        if (err.name === 'AbortError') return;
        fileInputRef.current?.click();
      }
    } else {
      fileInputRef.current?.click();
    }
  };

  // 2. SAVE FILE (Prefer JSON for photo safety)
  const handleSaveFile = async () => {
      // Logic: If current file is CSV, warn about photos. If JSON, save directly.
      const content = fileType === 'json' 
        ? JSON.stringify(familyMembers, null, 2) 
        : generateCSVContent(familyMembers, true); // Try to include photos in CSV
      
      if (fileHandle && 'showSaveFilePicker' in window) {
          try {
              const writable = await fileHandle.createWritable();
              if (fileType === 'csv') {
                  await writable.write("\uFEFF" + content); 
              } else {
                  await writable.write(content);
              }
              await writable.close();
              alert(`已儲存至 ${fileName}`);
          } catch (err) {
              console.error(err);
              alert('儲存失敗，改為下載');
              downloadFile(); 
          }
      } else {
          downloadFile();
      }
  };

  // 3. EXPORT / DOWNLOAD 
  const downloadFile = (format: 'json' | 'csv' = 'json') => {
      let content = '';
      let mimeType = '';
      let extension = '';

      if (format === 'json') {
          content = JSON.stringify(familyMembers, null, 2);
          mimeType = 'application/json';
          extension = 'json';
      } else {
          // Export CSV (Ask user if they want photos? Assume NO for Excel compatibility safety)
          content = "\uFEFF" + generateCSVContent(familyMembers, false); 
          mimeType = 'text/csv;charset=utf-8;';
          extension = 'csv';
      }

      const blob = new Blob([content], { type: mimeType });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', fileName ? fileName.replace(/\.[^/.]+$/, "") + `.${extension}` : `family_tree.${extension}`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
  };

  // Merge Logic
  const handleMergeMembers = (incomingMembers: FamilyMember[]) => {
      setFamilyMembers(current => {
          const currentMap = new Map(current.map(m => [m.id, m]));
          
          incomingMembers.forEach(incoming => {
              if (incoming.id === 'virtual_root') return;
              // Simply overwrite/add based on ID. 
              // In a real app, we might want timestamp checking.
              currentMap.set(incoming.id, incoming);
          });
          
          return Array.from(currentMap.values());
      });
      alert('合併完成！');
  };

  // Consolidated Header Save Button Logic
  const handleHeaderSaveAction = () => {
      if (fileHandle) {
          handleSaveFile();
      } else {
          downloadFile('json');
      }
  };

  // Legacy Input Fallback
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (e) => {
          const content = e.target?.result as string;
          try {
              if (file.name.endsWith('.json')) {
                   const json = JSON.parse(content);
                   setFamilyMembers(json);
                   setFileType('json');
              } else {
                   const newMembers = parseGenealogyData(content);
                   setFamilyMembers(newMembers);
                   setFileType('csv');
              }
              setFileHandle(null);
              setFileName(file.name);
          } catch (error: any) {
              alert('匯入失敗');
          }
      };
      reader.readAsText(file);
      if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const csvContext = useMemo(() => generateCSVContent(familyMembers, false), [familyMembers]);

  return (
    <div className="h-screen flex flex-col md:flex-row bg-heritage-cream font-sans overflow-hidden">
      
      {/* Mobile Header */}
      <div className="md:hidden bg-heritage-green text-white p-3 flex justify-between items-center z-10 shadow-md shrink-0 sticky top-0">
         <div className="flex items-center gap-2 overflow-hidden">
            <BookOpen size={20} className="text-heritage-gold shrink-0" /> 
            <h1 className="font-serif font-bold text-lg truncate">龜山曹家</h1>
         </div>
         <div className="flex items-center gap-2 shrink-0">
             <button 
                onClick={handleHeaderSaveAction}
                className="p-2 rounded-lg hover:bg-white/10 transition text-heritage-gold"
                title="儲存專案"
             >
                <SaveIcon size={20} />
             </button>
             <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2 rounded-lg hover:bg-white/10 transition">
                <Users size={20} />
             </button>
         </div>
      </div>

      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-40 w-80 bg-white border-r border-stone-200 transform transition-transform duration-300 ease-in-out shadow-lg md:relative md:translate-x-0
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="h-full flex flex-col">
            <div className="p-6 border-b border-stone-100 bg-heritage-green text-white">
                <h1 className="text-2xl font-serif font-bold flex items-center gap-3">
                    <BookOpen className="text-heritage-gold" />
                    龜山曹家
                </h1>
                <p className="text-sm text-heritage-cream/70 mt-1">世系傳承 • 家族永續</p>
            </div>

            <div className="p-4">
                <div className="relative mb-3">
                    <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
                    <input 
                        type="text" 
                        placeholder="搜尋姓名、字號、配偶..." 
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 bg-stone-50 border border-stone-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-heritage-gold/50 text-sm"
                    />
                </div>
                
                <div className="flex gap-2 p-1 bg-stone-100 rounded-lg">
                    <button
                        onClick={() => setViewMode('chart')}
                        className={`flex-1 py-1.5 text-xs font-medium rounded-md transition flex items-center justify-center gap-1 ${viewMode === 'chart' ? 'bg-white text-heritage-green shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                    >
                        <Network size={14} /> 圖表
                    </button>
                    <button
                        onClick={() => setViewMode('grid')}
                        className={`flex-1 py-1.5 text-xs font-medium rounded-md transition flex items-center justify-center gap-1 ${viewMode === 'grid' ? 'bg-white text-heritage-green shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                    >
                        <TableIcon size={14} /> 列表
                    </button>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto px-4 pb-4 space-y-2">
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 px-2">
                    成員列表 ({filteredMembers.filter(m => m.id !== ROOT_ID).length})
                </h3>
                {filteredMembers.filter(m => m.id !== ROOT_ID).map(member => (
                    <button 
                        key={member.id}
                        onClick={() => handleSelectMember(member.id)}
                        className={`w-full text-left p-3 rounded-lg flex items-center gap-3 transition hover:bg-stone-50 ${selectedMemberId === member.id ? 'bg-heritage-cream/50 border border-heritage-gold/30' : ''}`}
                    >
                        <div className="relative">
                             <img 
                                src={member.photoUrl || `https://ui-avatars.com/api/?name=${member.name}&background=random&color=fff`} 
                                className="w-10 h-10 rounded-full object-cover border border-stone-200" 
                                alt={member.name} 
                            />
                        </div>
                       
                        <div className="flex-1 min-w-0">
                            <div className="flex justify-between items-baseline">
                                <p className="font-medium text-gray-800 truncate">{member.name}</p>
                                {member.courtesyName && <span className="text-xs text-heritage-gold ml-2">字{member.courtesyName}</span>}
                            </div>
                            <p className="text-xs text-gray-500 truncate">
                                {member.spouseName ? `配: ${member.spouseName}` : (member.biography ? member.biography.slice(0, 15) + '...' : '家族成員')}
                            </p>
                        </div>
                    </button>
                ))}
            </div>

            <div className="p-4 border-t border-stone-200 bg-stone-50 space-y-2">
                <button 
                    onClick={handleAddMember}
                    className="w-full bg-heritage-green text-white py-2 px-4 rounded-lg shadow hover:bg-green-900 transition flex items-center justify-center gap-2 font-medium"
                >
                    <Plus size={18} /> 新增成員
                </button>
                
                <div className="mt-4 pt-4 border-t border-gray-100">
                     <div className="flex justify-between items-center mb-2">
                         <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">檔案專案</h3>
                         <button 
                            onClick={handleResetData}
                            className="text-xs text-red-400 hover:text-red-600 flex items-center gap-1 transition"
                            title="重置為預設資料"
                         >
                             <RotateCcw size={10} /> 重置
                         </button>
                     </div>
                     
                     {fileName && (
                         <div className={`mb-2 px-2 py-1 text-xs rounded border truncate flex items-center gap-2 ${fileType === 'json' ? 'bg-blue-50 text-blue-700 border-blue-100' : 'bg-orange-50 text-orange-700 border-orange-100'}`}>
                             {fileType === 'json' ? <FileJson size={12}/> : <FileSpreadsheet size={12}/>}
                             {fileName}
                         </div>
                     )}

                     <div className="grid grid-cols-2 gap-2">
                         <button 
                            onClick={handleOpenFile}
                            className="flex flex-col items-center justify-center gap-1 px-1 py-2 text-xs font-medium text-gray-600 bg-stone-100 rounded-lg hover:bg-stone-200 transition"
                         >
                            <FolderOpen size={16} className="text-heritage-gold"/> 
                            開啟專案
                         </button>

                         {fileHandle ? (
                             <button 
                                onClick={handleSaveFile}
                                className="flex flex-col items-center justify-center gap-1 px-1 py-2 text-xs font-medium text-white bg-heritage-green rounded-lg hover:bg-green-900 transition"
                             >
                                <SaveIcon size={16} className="text-white"/> 
                                儲存
                             </button>
                         ) : (
                             <button 
                                onClick={() => downloadFile('json')}
                                className="flex flex-col items-center justify-center gap-1 px-1 py-2 text-xs font-medium text-gray-600 bg-stone-100 rounded-lg hover:bg-stone-200 transition"
                             >
                                <FileJson size={16} className="text-blue-500"/> 
                                下載 JSON
                             </button>
                         )}
                     </div>

                     <button 
                         onClick={() => downloadFile('csv')}
                         className="w-full mt-2 flex items-center justify-center gap-2 px-1 py-2 text-xs font-medium text-gray-500 hover:text-gray-700 transition"
                     >
                         <Download size={12}/> 匯出 Excel (CSV)
                     </button>
                     
                     <input 
                        type="file" 
                        accept=".csv,.json" 
                        ref={fileInputRef}
                        onChange={handleFileUpload}
                        className="hidden" 
                     />
                </div>
            </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col relative h-full bg-[url('https://www.transparenttextures.com/patterns/rice-paper-2.png')]">
         {/* Dedicated Top Toolbar Pane (Desktop Only) */}
         <header className="w-full bg-white/90 backdrop-blur-sm border-b border-stone-200 px-4 py-3 hidden md:flex justify-between items-center z-30 shrink-0 shadow-sm">
             <div className="text-sm text-gray-500 font-medium flex items-center gap-4">
                <span className="flex items-center gap-2" title="您的變更已自動儲存至此瀏覽器，但尚未儲存為檔案。">
                    {fileType === 'json' ? <FileJson size={14} className="text-blue-500"/> : <FileSpreadsheet size={14} className="text-orange-500"/>}
                    {fileName || '本機草稿 (已自動儲存)'}
                </span>
                
                {/* Generation Filter */}
                {availableGenerations.length > 0 && (
                    <div className="flex items-center gap-2 text-gray-600 text-xs ml-4 bg-stone-100 px-2 py-1 rounded-md">
                        <Filter size={12} />
                        <span>顯示世代:</span>
                        <select 
                            value={minGeneration} 
                            onChange={(e) => setMinGeneration(Number(e.target.value))}
                            className="bg-transparent border-none text-heritage-green font-bold focus:ring-0 cursor-pointer p-0"
                        >
                            <option value={0}>全部</option>
                            {availableGenerations.map(gen => (
                                <option key={gen} value={gen}>第 {gen} 世後</option>
                            ))}
                        </select>
                    </div>
                )}
             </div>
             <div className="flex gap-2 ml-auto">
                 {/* Collaborate Button */}
                 <button 
                    onClick={() => setIsCollabOpen(true)}
                    className="bg-blue-600 text-white hover:bg-blue-700 px-3 py-2 rounded-lg text-sm font-medium transition flex items-center gap-2 shadow-sm mr-2"
                 >
                    <Users size={16} />
                    協作
                 </button>

                 {/* Prominent Header Save Button */}
                 <button 
                    onClick={handleHeaderSaveAction}
                    className="bg-heritage-gold text-white hover:bg-yellow-600 px-3 py-2 rounded-lg text-sm font-medium transition flex items-center gap-2 shadow-sm mr-2"
                 >
                    <SaveIcon size={16} />
                    {fileHandle ? '儲存變更' : '儲存專案'}
                 </button>

                 <button
                    onClick={toggleViewMode}
                    className="bg-heritage-green/10 text-heritage-green hover:bg-heritage-green hover:text-white px-3 py-2 rounded-lg text-sm font-medium transition flex items-center gap-2"
                 >
                    {viewMode === 'chart' ? <TableIcon size={16}/> : <Network size={16}/>}
                    {viewMode === 'chart' ? '列表編輯' : '族譜圖表'}
                 </button>

                 {viewMode === 'chart' && (
                     <button
                        onClick={toggleLayout}
                        className="bg-stone-100 text-gray-600 hover:bg-stone-200 px-3 py-2 rounded-lg text-sm font-medium transition flex items-center gap-2"
                     >
                        <Layout size={16}/>
                        {layoutDirection === 'horizontal' ? '垂直' : '水平'}
                     </button>
                 )}
             </div>
         </header>

         {/* Content Container */}
         <div className="flex-1 overflow-hidden relative">
             <div className="absolute inset-0 p-4 md:p-8">
                {familyMembers.length > 0 ? (
                    <>
                        {filteredMembers.filter(m => m.id !== ROOT_ID).length > 0 ? (
                            <>
                                {viewMode === 'chart' ? (
                                    <TreeVisualization 
                                        data={filteredMembers} 
                                        onSelectMember={handleSelectMember} 
                                        rootId={ROOT_ID}
                                        direction={layoutDirection}
                                    />
                                ) : (
                                    // Grid View
                                    <div className="h-full w-full overflow-auto bg-white rounded-xl shadow-inner border border-stone-200">
                                         <table className="min-w-full divide-y divide-gray-200 text-sm">
                                            <thead className="bg-heritage-green sticky top-0 z-10">
                                                <tr>
                                                    {['姓名', '配偶', '父親', '母親', '世代', '字號', '備註', '操作'].map(header => (
                                                        <th key={header} className="px-4 py-3 text-left font-medium text-white uppercase tracking-wider whitespace-nowrap">
                                                            {header}
                                                        </th>
                                                    ))}
                                                </tr>
                                            </thead>
                                            <tbody className="bg-white divide-y divide-gray-200">
                                                {filteredMembers.filter(m => m.id !== ROOT_ID).map(member => {
                                                    const father = familyMembers.find(f => f.id === member.fatherId);
                                                    const mother = familyMembers.find(m => m.id === member.motherId);
                                                    const displayFather = father ? father.name : (member.fatherName || '');
                                                    const displayMother = mother ? mother.name : (member.motherName || '');

                                                    return (
                                                        <tr key={member.id} className="hover:bg-stone-50 group">
                                                            <td className="px-4 py-2 whitespace-nowrap">
                                                                <input 
                                                                    type="text" 
                                                                    value={member.name} 
                                                                    onChange={(e) => handleGridChange(member.id, 'name', e.target.value)}
                                                                    className="w-24 border border-transparent hover:border-stone-200 focus:border-heritage-gold focus:ring-1 focus:ring-heritage-gold rounded px-1.5 py-1 bg-transparent transition"
                                                                />
                                                            </td>
                                                            <td className="px-4 py-2 whitespace-nowrap">
                                                                <input 
                                                                    type="text" 
                                                                    value={member.spouseName || ''} 
                                                                    onChange={(e) => handleGridChange(member.id, 'spouseName', e.target.value)}
                                                                    className="w-24 border border-transparent hover:border-stone-200 focus:border-heritage-gold focus:ring-1 focus:ring-heritage-gold rounded px-1.5 py-1 bg-transparent transition"
                                                                />
                                                            </td>
                                                            <td className="px-4 py-2 whitespace-nowrap">
                                                                <input 
                                                                    type="text" 
                                                                    value={displayFather} 
                                                                    onChange={(e) => handleGridChange(member.id, 'fatherName', e.target.value)}
                                                                    className="w-24 border border-transparent hover:border-stone-200 focus:border-heritage-gold focus:ring-1 focus:ring-heritage-gold rounded px-1.5 py-1 bg-transparent transition"
                                                                    placeholder="輸入父名連結"
                                                                />
                                                            </td>
                                                            <td className="px-4 py-2 whitespace-nowrap">
                                                                <input 
                                                                    type="text" 
                                                                    value={displayMother} 
                                                                    onChange={(e) => handleGridChange(member.id, 'motherName', e.target.value)}
                                                                    className="w-24 border border-transparent hover:border-stone-200 focus:border-heritage-gold focus:ring-1 focus:ring-heritage-gold rounded px-1.5 py-1 bg-transparent transition"
                                                                />
                                                            </td>
                                                            <td className="px-4 py-2 whitespace-nowrap">
                                                                <input 
                                                                    type="number" 
                                                                    value={member.generation || ''} 
                                                                    onChange={(e) => handleGridChange(member.id, 'generation', e.target.value)}
                                                                    className="w-16 border border-transparent hover:border-stone-200 focus:border-heritage-gold focus:ring-1 focus:ring-heritage-gold rounded px-1.5 py-1 bg-transparent transition"
                                                                />
                                                            </td>
                                                            <td className="px-4 py-2 whitespace-nowrap">
                                                                <input 
                                                                    type="text" 
                                                                    value={member.courtesyName || ''} 
                                                                    onChange={(e) => handleGridChange(member.id, 'courtesyName', e.target.value)}
                                                                    className="w-16 border border-transparent hover:border-stone-200 focus:border-heritage-gold focus:ring-1 focus:ring-heritage-gold rounded px-1.5 py-1 bg-transparent transition"
                                                                />
                                                            </td>
                                                            <td className="px-4 py-2 relative">
                                                                <input 
                                                                    type="text" 
                                                                    value={member.biography || ''} 
                                                                    onChange={(e) => handleGridChange(member.id, 'biography', e.target.value)}
                                                                    className="w-full min-w-[200px] border border-transparent hover:border-stone-200 focus:border-heritage-gold focus:ring-1 focus:ring-heritage-gold rounded px-1.5 py-1 bg-transparent transition"
                                                                />
                                                            </td>
                                                            <td className="px-4 py-2 whitespace-nowrap text-center">
                                                                <button 
                                                                    onClick={() => handleDeleteMember(member.id)} 
                                                                    className="text-gray-300 hover:text-red-500 transition p-1"
                                                                >
                                                                    <Trash2 size={16} /> 
                                                                </button>
                                                            </td>
                                                        </tr>
                                                    );
                                                })}
                                            </tbody>
                                         </table>
                                         <div className="p-4 border-t border-gray-200 sticky bottom-0 bg-white flex justify-between items-center shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
                                             <button onClick={handleAddMember} className="flex items-center gap-2 text-heritage-green font-medium hover:text-heritage-gold transition">
                                                 <Plus size={18} /> 新增一行
                                             </button>
                                             <button 
                                                onClick={() => setViewMode('chart')}
                                                className="flex items-center gap-2 bg-heritage-green text-white px-4 py-2 rounded-lg hover:bg-green-900 transition text-sm font-medium shadow-sm"
                                             >
                                                 <Network size={16} /> 返回圖表
                                             </button>
                                         </div>
                                    </div>
                                )}
                            </>
                        ) : (
                            <div className="h-full flex flex-col items-center justify-center text-gray-400">
                                <div className="bg-stone-100 p-6 rounded-full mb-4">
                                    <AlertCircle size={48} className="text-stone-300" />
                                </div>
                                <p className="text-lg font-medium text-gray-500">找不到符合條件的成員</p>
                                <button 
                                    onClick={() => {setSearchTerm(''); setMinGeneration(0);}}
                                    className="mt-6 px-4 py-2 bg-white border border-stone-300 rounded-lg text-sm text-gray-600 hover:bg-stone-50 transition shadow-sm"
                                >
                                    清除搜尋與篩選
                                </button>
                            </div>
                        )}
                    </>
                ) : (
                    <div className="h-full flex items-center justify-center text-gray-400 flex-col gap-4">
                        <FileSpreadsheet size={48} className="text-gray-300" />
                        <p>尚無族譜資料，請開啟 CSV 或 JSON 檔案</p>
                        <button onClick={handleOpenFile} className="bg-heritage-gold text-white px-4 py-2 rounded-lg hover:bg-yellow-600 shadow-md">
                            開啟檔案
                        </button>
                    </div>
                )}
             </div>
         </div>
      </main>

      {/* Modal */}
      <MemberDetailModal 
        member={selectedMember}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveMember}
        onDelete={handleDeleteMember}
        allMembers={familyMembers}
      />
      
      {/* Collaboration Modal (New) */}
      <CollaborationModal
        isOpen={isCollabOpen}
        onClose={() => setIsCollabOpen(false)}
        currentMembers={familyMembers}
        onMerge={handleMergeMembers}
      />
      
      {/* AI Chat Interface */}
      <FamilyChat csvData={csvContext} />

    </div>
  );
};

export default App;
